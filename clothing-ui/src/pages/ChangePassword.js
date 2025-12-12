// src/pages/ChangePassword.js
import { useState } from "react";
import { requireUser } from "../auth";
import { useNavigate } from "react-router-dom";

const AUTH_API = "http://localhost:8082/auth/login";

export default function ChangePassword() {
  const user = requireUser();
  const nav = useNavigate();

  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [msg, setMsg] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");

    if (newPwd !== confirmPwd) {
      setMsg("New password and confirm password do not match");
      return;
    }

    try {
      const resp = await fetch(AUTH_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          password: currentPwd,
          newPassword: newPwd
        })
      });

      if (!resp.ok) throw new Error();
      setMsg("Password updated successfully");
      setTimeout(() => nav("/shop"), 1500);
    } catch {
      setMsg("Current password is incorrect");
    }
  };

  return (
    <div style={{ padding: 40, display: "grid", placeItems: "center" }}>
      {/* Card container – same feel as Shop / Cart */}
      <div
        style={{
          width: 380,
          background: "white",
          borderRadius: 16,
          padding: 24,
          boxShadow: "0 10px 30px rgba(0,0,0,0.1)"
        }}
      >
        <h2 style={{ marginTop: 0 }}>
          Change Password for <span style={{ fontWeight: 600 }}>{user.email}</span>
        </h2>

        <form onSubmit={submit}>
          <div style={{ marginBottom: 12 }}>
            <label>Current Password</label>
            <input
              type="password"
              value={currentPwd}
              onChange={(e) => setCurrentPwd(e.target.value)}
              required
              style={{
                width: "100%",
                padding: 8,
                borderRadius: 8,
                border: "1px solid #ddd"
              }}
            />
          </div>

          <div style={{ marginBottom: 12 }}>
            <label>New Password</label>
            <input
              type="password"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              required
              style={{
                width: "100%",
                padding: 8,
                borderRadius: 8,
                border: "1px solid #ddd"
              }}
            />
          </div>

          <div style={{ marginBottom: 12 }}>
            <label>Confirm Password</label>
            <input
              type="password"
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
              required
              style={{
                width: "100%",
                padding: 8,
                borderRadius: 8,
                border: "1px solid #ddd"
              }}
            />
          </div>

          <button
            type="submit"
            style={{
              width: "100%",
              background: "#111827",
              color: "white",
              border: "none",
              padding: 10,
              borderRadius: 8,
              cursor: "pointer"
            }}
          >
            Update Password
          </button>
        </form>

        {msg && (
          <div
            style={{
              marginTop: 12,
              color: msg.includes("success") ? "green" : "crimson"
            }}
          >
            {msg}
          </div>
        )}
      </div>
    </div>
  );
}
