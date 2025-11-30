// src/pages/Cart.js


import { useEffect, useState } from "react";
import { requireUser } from "../auth";

const BASE_URL = "http://localhost:8081";

export default function Cart() {
  const user = requireUser(); // redirects to login if not logged in

  const [cart, setCart] = useState(null);      // cart data from backend
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCart = async () => {
    setLoading(true);
    setError("");

    try {
      console.log("Loading cart for customerId =", user.customerId);

      const res = await fetch(`${BASE_URL}/carts/${user.customerId}`);

      console.log("GET /carts status =", res.status);

      if (res.status === 404) {
        // No cart yet -> treat as empty cart instead of hanging
        setCart({
          id: null,
          customerId: user.customerId,
          items: [],
        });
      } else if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Error loading cart (${res.status})`);
      } else {
        const data = await res.json();
        // Make sure items is at least an empty array
        if (!Array.isArray(data.items)) {
          data.items = [];
        }
        setCart(data);
      }
    } catch (e) {
      console.error("Error loading cart:", e);
      setError(e.message);
      // Still show *something* so page isn’t stuck at "Loading"
      setCart({
        id: null,
        customerId: user.customerId,
        items: [],
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
    
  }, []);

  const updateQuantity = async (itemId, quantity) => {
    try {
      const res = await fetch(
        `${BASE_URL}/carts/${user.customerId}/items/${itemId}?quantity=${quantity}`,
        { method: "PUT" }
      );

      if (!res.ok) {
        throw new Error(`Failed to update item (${res.status})`);
      }

      await loadCart();
    } catch (e) {
      console.error(e);
      setError(e.message);
    }
  };

  const removeItem = async (itemId) => {
    try {
      const res = await fetch(
        `${BASE_URL}/carts/${user.customerId}/items/${itemId}`,
        { method: "DELETE" }
      );

      if (!res.ok) {
        throw new Error(`Failed to delete item (${res.status})`);
      }

      await loadCart();
    } catch (e) {
      console.error(e);
      setError(e.message);
    }
  };

  const clearCart = async () => {
    try {
      const res = await fetch(
        `${BASE_URL}/carts/${user.customerId}`,
        { method: "DELETE" }
      );

      if (!res.ok && res.status !== 404) {
        throw new Error(`Failed to clear cart (${res.status})`);
      }

      await loadCart();
    } catch (e) {
      console.error(e);
      setError(e.message);
    }
  };

  // Helper button to test cart adding from this page
  const addSampleItem = async () => {
    try {
      const body = {
        productId: 1,  // assumes product with ID 1 exists
        quantity: 1
      };

      const res = await fetch(
        `${BASE_URL}/carts/${user.customerId}/items`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      );

      if (!res.ok) {
        throw new Error(`Failed to add item (${res.status})`);
      }

      await loadCart();
    } catch (e) {
      console.error(e);
      setError(e.message);
    }
  };

  if (loading) {
    return <div style={{ padding: 20 }}>Loading cart…</div>;
  }

  if (!cart) {
    // Should not happen because we set cart in all paths, but just in case:
    return <div style={{ padding: 20 }}>Could not load cart.</div>;
  }

  const total = cart.items.reduce(
    (sum, it) => sum + (it.price || 0) * (it.quantity || 0),
    0
  );

  return (
    <div style={{ padding: 20 }}>
      <h2>Your Cart</h2>

      {error && (
        <div style={{ color: "crimson", marginBottom: 8 }}>
          Error: {error}
        </div>
      )}

      {cart.items.length === 0 && (
        <div style={{ marginBottom: 10 }}>
          Your cart is empty.
          <div style={{ marginTop: 8 }}>
            {/* Test button so you can demo even if Shop page has issues */}
            <button onClick={addSampleItem}>
              Add sample item to cart
            </button>
          </div>
        </div>
      )}

      <ul style={{ paddingLeft: 16 }}>
        {cart.items.map((it) => (
          <li key={it.id} style={{ marginBottom: 8 }}>
            {it.productName || "Item"} — ${it.price?.toFixed(2) ?? "0.00"} ×{" "}
            <input
              type="number"
              min={1}
              value={it.quantity}
              onChange={(e) =>
                updateQuantity(it.id, Number(e.target.value))
              }
              style={{ width: 60 }}
            />
            <button
              onClick={() => removeItem(it.id)}
              style={{ marginLeft: 8 }}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>

      <div style={{ marginTop: 12, fontWeight: "bold" }}>
        Total: ${total.toFixed(2)}
      </div>

      <button
        onClick={clearCart}
        style={{
          marginTop: 10,
          background: "#ef4444",
          color: "white",
          border: "none",
          padding: "6px 10px",
          borderRadius: 8,
          cursor: "pointer",
        }}
      >
        Clear cart
      </button>
    </div>
  );
}
