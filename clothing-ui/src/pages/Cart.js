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
      window.dispatchEvent(new Event("cartUpdated"));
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
      window.dispatchEvent(new Event("cartUpdated"));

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
      window.dispatchEvent(new Event("cartUpdated"));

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
  // NEW: We added a maxWidth and centered margin to frame it nicely
  <div style={{
    maxWidth: "600px",
    margin: "0 auto",
    padding: "0 20px"
  }}>

    {/* NEW: This div creates the "Card" look (White background + Shadow) */}
    <div style={{
      background: "white",
      borderRadius: "16px",
      boxShadow: "0 10px 30px rgba(0,0,0,0.15)", // Nice drop shadow
      padding: "32px",
      marginTop: "20px"
    }}>

      <h2 style={{ marginTop: 0, borderBottom: "1px solid #eee", paddingBottom: 16 }}>
        Your Cart
      </h2>

      {error && <div style={{ color: "crimson", marginBottom: 16 }}>{error}</div>}

      {loading && <div>Loading cart...</div>}

      {!loading && !error && (!cart || cart.items.length === 0) && (
        <div style={{ color: "#666", padding: "20px 0", textAlign: "center" }}>
          Your cart is currently empty.
          <div style={{ marginTop: 16 }}>
             {/* Keep your test button if you want it */}
             <button onClick={addSampleItem} style={{ padding: "8px 16px" }}>
               Add sample item
             </button>
          </div>
        </div>
      )}

      {!loading && cart && cart.items.length > 0 && (
        <>
          <ul style={{ paddingLeft: 0, listStyle: "none" }}>
            {cart.items.map((it) => (
              <li key={it.id} style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "12px 0",
                borderBottom: "1px solid #f0f0f0"
              }}>
                <div>
                  <div style={{ fontWeight: "bold", fontSize: "16px" }}>
                    {it.productName || "Item"}
                  </div>
                  <div style={{ color: "#666", fontSize: "14px", marginTop: 4 }}>
                    ${it.price?.toFixed(2) ?? "0.00"}
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 12, color: "#888" }}>Qty:</span>
                    <input
                      type="number"
                      min={1}
                      value={it.quantity}
                      onChange={(e) => updateQuantity(it.id, Number(e.target.value))}
                      style={{ width: 50, padding: "4px", borderRadius: 6, border: "1px solid #ddd" }}
                    />
                  </div>

                  <button
                    onClick={() => removeItem(it.id)}
                    style={{
                      background: "#fee2e2",
                      color: "#dc2626",
                      border: "none",
                      padding: "6px 12px",
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontWeight: "600"
                    }}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div style={{
            marginTop: 24,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "20px",
            fontWeight: "bold"
          }}>
            <span>Total:</span>
            <span>${total.toFixed(2)}</span>
          </div>

          <button
            onClick={clearCart}
            style={{
              marginTop: 24,
              width: "100%",
              background: "#111827",
              color: "white",
              border: "none",
              padding: "12px",
              borderRadius: "10px",
              fontSize: "16px",
              cursor: "pointer"
            }}
          >
            Checkout / Clear Cart
          </button>
        </>
      )}
    </div>
  </div>
);
}
