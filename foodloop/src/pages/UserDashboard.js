import React, { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db, auth } from "../firebase";

const STATUS_META = {
  available: { label: "Available", className: "badge-available" },
  accepted: { label: "Accepted", className: "badge-accepted" },
  completed: { label: "Completed", className: "badge-completed" },
};

export default function UserDashboard() {
  const [donations, setDonations] = useState([]);
  const [foodName, setFoodName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [location, setLocation] = useState("");
  const [expiryTime, setExpiryTime] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [successFading, setSuccessFading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const q = query(
      collection(db, "donations"),
      orderBy("createdAt", "desc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setDonations(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  const handleDonate = async (e) => {
    e.preventDefault();
    setError("");
    if (!foodName.trim() || !quantity.trim() || !location.trim() || !expiryTime) {
      setError("All fields are required, including expiry time.");
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(collection(db, "donations"), {
        foodName: foodName.trim(),
        quantity: quantity.trim(),
        location: location.trim(),
        status: "available",
        donorEmail: auth.currentUser?.email,
        expiryTime: new Date(expiryTime),
        createdAt: serverTimestamp(),
      });
      setFoodName("");
      setQuantity("");
      setLocation("");
      setExpiryTime("");
      setSuccess(true);
      setSuccessFading(false);
      setTimeout(() => setSuccessFading(true), 2000);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError("Failed to submit donation. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (ts) => {
    if (!ts) return "Just now";
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleString("en-IN", {
      day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
    });
  };

  const isExpired = (expiryTs) => {
    if (!expiryTs) return false;
    const expiryDate = expiryTs.toDate ? expiryTs.toDate() : new Date(expiryTs);
    return expiryDate < new Date();
  };

  return (
    <div className="page-container">
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-badge">🌍 Community Food Network</span>
          <h1>Share Food, <span className="highlight">Spread Love</span></h1>
          <p>Every meal shared is a step towards a hunger-free world. Donate your surplus food and make someone's day.</p>
        </div>
        <div className="hero-stats">
          <div className="stat"><strong>{donations.length}</strong><span>Total Donations</span></div>
          <div className="stat"><strong>{donations.filter(d => d.status === "completed").length}</strong><span>Completed</span></div>
          <div className="stat"><strong>{donations.filter(d => d.status === "available").length}</strong><span>Available Now</span></div>
        </div>
      </section>

      <div className="dashboard-grid">
        {/* Donate Form */}
        <div className="form-card">
          <div className="card-header">
            <span className="card-icon">🍽️</span>
            <div>
              <h2>Donate Food</h2>
              <p>Fill in the details below to list your surplus food</p>
            </div>
          </div>

          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className={`alert alert-success ${successFading ? "alert-fade-out" : ""}`}>✅ Donation listed successfully!</div>}

          <form onSubmit={handleDonate} className="donate-form">
            <div className="form-group">
              <label>Food Item</label>
              <input
                type="text"
                placeholder="e.g., Rice, Biryani, Bread…"
                value={foodName}
                onChange={(e) => setFoodName(e.target.value)}
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Quantity</label>
                <input
                  type="text"
                  placeholder="e.g., 5 kg / 20 servings"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Location</label>
                <input
                  type="text"
                  placeholder="e.g., Koramangala, Bengaluru"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>
            <div className="form-group">
              <label>Expiry Time</label>
              <input
                type="datetime-local"
                value={expiryTime}
                onChange={(e) => setExpiryTime(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? "Submitting…" : "🚀 Donate Now"}
            </button>
          </form>
        </div>

        {/* Donations Feed */}
        <div className="feed-section">
          <h2 className="section-title">Live Donations Feed</h2>
          {donations.length === 0 ? (
            <div className="empty-state">
              <span>🍱</span>
              <p>No donations yet. Be the first to donate!</p>
            </div>
          ) : (
            <div className="cards-grid">
              {donations.map((d) => (
                <div className="donation-card" key={d.id}>
                  <div className="donation-card-top">
                    <div className="food-icon">🥗</div>
                    <span className={`badge ${STATUS_META[d.status]?.className}`}>
                      {STATUS_META[d.status]?.label}
                    </span>
                  </div>
                  <h3>{d.foodName}</h3>
                  <div className="donation-meta">
                    <span>📦 {d.quantity}</span>
                    <span>📍 {d.location}</span>
                    <span className={`expiry-meta ${isExpired(d.expiryTime) ? "expired" : ""}`}>
                      ⌛ Expires: {formatTime(d.expiryTime)}
                    </span>
                  </div>
                  <div className="donation-footer">
                    <span className="donor">by {d.donorEmail?.split("@")[0]}</span>
                    <span className="time">{formatTime(d.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
