import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import { logout } from "./auth";
import AuthPage from "./pages/AuthPage";
import UserDashboard from "./pages/UserDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import NGODashboard from "./pages/NGODashboard";
import "./App.css";

const ADMIN_EMAIL = "admin@gmail.com";

function Navbar({ userData }) {
  const isAdmin = userData?.role === "admin";
  const isNGO = userData?.role === "ngo";
  const location = useLocation();
  const active = (path) => location.pathname === path ? "nav-link active" : "nav-link";

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="brand-logo">🍱</span>
        <span className="brand-name">FoodLoop</span>
      </Link>

      <div className="navbar-links">
        {!isAdmin && !isNGO && (
          <Link to="/" className={active("/")}>Dashboard</Link>
        )}
        {isAdmin && (
          <Link to="/admin" className={active("/admin")}>Admin Panel</Link>
        )}
        {isNGO && (
          <Link to="/ngo" className={`${active("/ngo")} ngo-nav-link`}>NGO Portal</Link>
        )}
      </div>

      {userData && (
        <div className="navbar-right">
          <span className={`user-chip ${isAdmin ? "chip-admin" : isNGO ? "chip-ngo" : ""}`}>
            {isAdmin ? "🛡️" : isNGO ? "🤝" : "👤"} {userData.email.split("@")[0]}
          </span>
          <button className="btn-logout" onClick={logout}>Logout</button>
        </div>
      )}
    </nav>
  );
}

function AppRoutes({ userData, loading }) {
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading FoodLoop…</p>
      </div>
    );
  }

  if (!userData) {
    return (
      <Routes>
        <Route path="*" element={<AuthPage />} />
      </Routes>
    );
  }

  const isAdmin = userData.role === "admin";
  const isNGO = userData.role === "ngo";
  const defaultRedirect = isAdmin ? "/admin" : isNGO ? "/ngo" : "/";

  return (
    <>
      <Navbar userData={userData} />
      <main className="main-content">
        <Routes>
          <Route
            path="/"
            element={
              isAdmin ? <Navigate to="/admin" replace /> :
              isNGO   ? <Navigate to="/ngo"   replace /> :
                        <UserDashboard />
            }
          />
          <Route
            path="/admin"
            element={isAdmin ? <AdminDashboard /> : <Navigate to={defaultRedirect} replace />}
          />
          <Route
            path="/ngo"
            element={isNGO ? <NGODashboard /> : <Navigate to={defaultRedirect} replace />}
          />
          <Route path="*" element={<Navigate to={defaultRedirect} replace />} />
        </Routes>
      </main>
    </>
  );
}

export default function App() {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (u) {
        try {
          const userDoc = await getDoc(doc(db, "users", u.uid));
          if (userDoc.exists()) {
            setUserData({ ...u, role: userDoc.data().role, email: u.email });
          } else {
            // Fallback for existing users without a Firestore doc, and the hardcoded admin
            const isHardcodedAdmin = u.email === ADMIN_EMAIL;
            const fallbackRole = isHardcodedAdmin ? "admin" : (u.email.toLowerCase().includes("ngo") ? "ngo" : "user");
            setUserData({ ...u, role: fallbackRole, email: u.email });
          }
        } catch (err) {
          console.error("Error fetching user role:", err);
          // Fallback if network fails
          setUserData({ ...u, role: "user", email: u.email });
        }
      } else {
        setUserData(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  return (
    <BrowserRouter>
      <AppRoutes userData={userData} loading={loading} />
    </BrowserRouter>
  );
}
