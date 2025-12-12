// src/App.js
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Header from "./components/Header";
import Login from "./pages/Login";
import ChangePassword from "./pages/ChangePassword";
import Shop from "./pages/Shop";
import Cart from "./pages/Cart";
import Admin from "./pages/Admin";
import { getUser } from "./auth";


function Protected({ children }) {
  const u = getUser();
  if (!u) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Header />
      <div style={{minHeight: "calc(100vh - 56px)", padding: 24 }}>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
		  <Route path="/change-password" element={<ChangePassword />} />
          <Route path="/shop" element={<Protected><Shop /></Protected>} />
          <Route path="/cart" element={<Protected><Cart /></Protected>} />
          <Route path="/admin" element={<Protected><Admin /></Protected>} />
          <Route path="*" element={<div style={{ padding: 20 }}>Not found</div>} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
