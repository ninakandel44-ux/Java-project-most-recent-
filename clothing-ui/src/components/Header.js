// src/components/Header.js
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getUser, isAdmin, logout } from "../auth";

export default function Header() {
  const u = getUser();
  const nav = useNavigate();
  const [count, setCount] = useState(0);

  const onLogout = () => {
    logout();
    nav("/login");
  };

  // Function to fetch current cart count from backend
  const refreshCart = () => {
    if (!u) return;
    fetch(`http://localhost:8081/carts/${u.customerId}`)
      .then((res) => {
        if (res.ok) return res.json();
        return { items: [] }; // If 404 or empty
      })
      .then((data) => {
        // Sum up the quantity of all items
        const total = (data.items || []).reduce((acc, item) => acc + item.quantity, 0);
        setCount(total);
      })
      .catch(() => setCount(0));
  };

  // 1. Load count on startup
  // 2. Listen for "cartUpdated" events from Shop.js or Cart.js
  useEffect(() => {
    refreshCart();

    const handleUpdate = () => refreshCart();

    window.addEventListener("cartUpdated", handleUpdate);
    return () => window.removeEventListener("cartUpdated", handleUpdate);
  }, []);

  const brandStyle = {
    fontWeight: 800,
    fontSize: 20,
    letterSpacing: 0.5,
  };

  // Style for the red number badge
  const badgeStyle = {
    background: "#ef4444", // Red
    color: "white",
    fontSize: "12px",
    fontWeight: "bold",
    borderRadius: "50%",
    padding: "2px 6px",
    marginLeft: "5px",
    verticalAlign: "top",
    display: "inline-block",
    minWidth: "20px",
    textAlign: "center"
  };

  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "12px 16px", background: "#111827", color: "white",
      position: "sticky", top: 0, zIndex: 10
    }}>
      <div style={brandStyle}>
        <Link to="/" style={{ color: "white", textDecoration: "none" }}>
          Warrensburg Clothing Store
        </Link>
      </div>
      <nav style={{ display: "flex", gap: 16, alignItems: "center" }}>
        {u && <Link to="/shop" style={{ color: "white" }}>Shop</Link>}

        {u && (
          <Link to="/cart" style={{ color: "white", position: "relative" }}>
            Cart
            {count > 0 && <span style={badgeStyle}>{count}</span>}
          </Link>
        )}
		
		{u && (
		          <Link to="/change-password" style={{ color: "white" }}>
		            Change Password
		          </Link>
		        )}

        {u && isAdmin() && <Link to="/admin" style={{ color: "white" }}>Admin</Link>}
        {!u && <Link to="/login" style={{ color: "white" }}>Login</Link>}
        {u && <button onClick={onLogout} style={{
          background: "#ef4444", color: "white", border: "none",
          padding: "6px 12px", borderRadius: 4, cursor: "pointer", fontWeight: "bold"
        }}>Logout</button>}
      </nav>
    </div>
  );
}
