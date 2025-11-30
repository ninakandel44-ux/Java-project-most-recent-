import { useEffect, useState, useCallback } from "react";
import { getUser, isAdmin } from "../auth";
import { Navigate } from "react-router-dom";

const PRODUCT_API = "http://localhost:8081/products";

export default function Admin() {
  const u = getUser();
  const [list, setList] = useState([]);
  const [p, setP] = useState({ name: "", price: "", stock: "" });

  // 1. Check permissions
  if (!u) return <Navigate to="/login" replace />;
  if (!isAdmin()) return (
    <div style={{ maxWidth: 600, margin: "20px auto", padding: 20, background: "white", borderRadius: 16 }}>
      Access Denied: Admins only.
    </div>
  );

  // 2. Load Data
  // eslint-disable-next-line
  const load = () => {
    fetch(PRODUCT_API)
      .then(r => r.json())
      .then(setList)
      .catch(err => console.error("Error loading products:", err));
  };

  // eslint-disable-next-line
  useEffect(() => { load(); }, []);

  // 3. Actions
  const add = async (e) => {
    e.preventDefault();
    await fetch(PRODUCT_API, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: p.name, price: Number(p.price), stock: Number(p.stock) })
    });
    setP({ name: "", price: "", stock: "" });
    load();
  };

  const edit = async (it) => {
    const name = prompt("Name:", it.name); if (name == null) return;
    const price = Number(prompt("Price:", it.price)); if (Number.isNaN(price)) return;
    const stock = Number(prompt("Stock:", it.stock)); if (Number.isNaN(stock)) return;
    await fetch(`${PRODUCT_API}/${it.id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, price, stock })
    });
    load();
  };

  const del = async (id) => {
    if(!window.confirm("Are you sure you want to delete this product?")) return;
    await fetch(`${PRODUCT_API}/${id}`, { method: "DELETE" });
    load();
  };

  // 4. Render
  return (
    <div style={{ maxWidth: "700px", margin: "0 auto", padding: "0 20px" }}>

      {/* WHITE CARD START */}
      <div style={{
        background: "white",
        borderRadius: "16px",
        boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
        padding: "32px",
        marginTop: "20px"
      }}>

        <h2 style={{ marginTop: 0, borderBottom: "1px solid #eee", paddingBottom: 16 }}>
          Admin Dashboard
        </h2>

        {/* Product List */}
        <h3 style={{ fontSize: "16px", color: "#666", marginBottom: 12 }}>Current Products</h3>
        <ul style={{ paddingLeft: 0, listStyle: "none", margin: 0 }}>
          {list.map(it => (
            <li key={it.id} style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "12px 0",
              borderBottom: "1px solid #f0f0f0"
            }}>
              <div>
                <span style={{ fontWeight: "bold" }}>{it.name}</span>
                <span style={{ color: "#666", marginLeft: 8 }}>
                  ${it.price} (Stock: {it.stock})
                </span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => edit(it)} style={{
                  padding: "6px 12px", borderRadius: "6px", border: "1px solid #ddd", background: "#f9f9f9", cursor: "pointer"
                }}>Edit</button>
                <button onClick={() => del(it.id)} style={{
                  padding: "6px 12px", borderRadius: "6px", border: "none", background: "#fee2e2", color: "#dc2626", cursor: "pointer"
                }}>Delete</button>
              </div>
            </li>
          ))}
        </ul>

        {/* Add Product Form */}
        <div style={{ background: "#f8f9fa", padding: 20, borderRadius: 12, marginTop: 30 }}>
          <h3 style={{ marginTop: 0, marginBottom: 16 }}>Add New Product</h3>
          <form onSubmit={add} style={{ display: "grid", gap: 12 }}>
            <input
              placeholder="Product Name"
              value={p.name}
              onChange={e => setP({ ...p, name: e.target.value })}
              required
              style={{ padding: 10, borderRadius: 8, border: "1px solid #ddd" }}
            /> {/* I added the closing slash here */}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <input
                placeholder="Price (e.g. 19.99)"
                type="number" step="0.01"
                value={p.price}
                onChange={e => setP({ ...p, price: e.target.value })}
                required
                style={{ padding: 10, borderRadius: 8, border: "1px solid #ddd" }}
              /> {/* And here */}

              <input
                placeholder="Stock Qty"
                type="number"
                value={p.stock}
                onChange={e => setP({ ...p, stock: e.target.value })}
                required
                style={{ padding: 10, borderRadius: 8, border: "1px solid #ddd" }}
              /> {/* And here */}
            </div>

            <button type="submit" style={{
              background: "#111827", color: "white", padding: "12px", border: "none", borderRadius: 8, fontWeight: "bold", cursor: "pointer", marginTop: 8
            }}>
              + Add Product
            </button>
          </form>
        </div>

      </div>
      {/* WHITE CARD END */}

    </div>
  );
}
