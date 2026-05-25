import React, { useState, useEffect } from "react";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase";

const STATUS_META = {
  available: { label: "Available", className: "badge-available" },
  accepted: { label: "Accepted", className: "badge-accepted" },
  completed: { label: "Completed", className: "badge-completed" },
};

export default function AdminDashboard() {
  const [donations, setDonations] = useState([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const q = query(collection(db, "donations"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setDonations(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  const updateStatus = async (id, status) => {
    await updateDoc(doc(db, "donations", id), { status });
  };

  const formatTime = (ts) => {
    if (!ts) return "Just now";
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleString("en-IN", {
      day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
    });
  };

  const filtered =
    filter === "all" ? donations : donations.filter((d) => d.status === filter);

  const counts = {
    all: donations.length,
    available: donations.filter((d) => d.status === "available").length,
    accepted: donations.filter((d) => d.status === "accepted").length,
    completed: donations.filter((d) => d.status === "completed").length,
  };

  return (
    <div className="page-container">
      <section className="admin-hero">
        <div className="hero-content">
          <span className="hero-badge admin-badge">🛡️ Admin Panel</span>
          <h1>Manage <span className="highlight">Donations</span></h1>
          <p>Review, accept and complete food donations in real time.</p>
        </div>
        <div className="hero-stats">
          <div className="stat"><strong>{counts.all}</strong><span>Total</span></div>
          <div className="stat"><strong>{counts.available}</strong><span>Available</span></div>
          <div className="stat"><strong>{counts.accepted}</strong><span>Accepted</span></div>
          <div className="stat"><strong>{counts.completed}</strong><span>Completed</span></div>
        </div>
      </section>

      <div className="admin-controls">
        <h2 className="section-title">All Donations</h2>
        <div className="filter-tabs">
          {["all", "available", "accepted", "completed"].map((f) => (
            <button
              key={f}
              className={`filter-btn ${filter === f ? "active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)} ({counts[f]})
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <span>📭</span>
          <p>No donations in this category.</p>
        </div>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Food Item</th>
                <th>Quantity</th>
                <th>Location</th>
                <th>Donor</th>
                <th>Time</th>
                <th>Expiry</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((d) => (
                <tr key={d.id}>
                  <td><strong>{d.foodName}</strong></td>
                  <td>{d.quantity}</td>
                  <td>📍 {d.location}</td>
                  <td>{d.donorEmail?.split("@")[0]}</td>
                  <td>{formatTime(d.createdAt)}</td>
                  <td>{formatTime(d.expiryTime)}</td>
                  <td>
                    <span className={`badge ${STATUS_META[d.status]?.className}`}>
                      {STATUS_META[d.status]?.label}
                    </span>
                  </td>
                  <td className="action-cell">
                    {d.status === "available" && (
                      <button
                        className="btn-accept"
                        onClick={() => updateStatus(d.id, "accepted")}
                      >
                        ✅ Accept
                      </button>
                    )}
                    {d.status === "accepted" && (
                      <button
                        className="btn-complete"
                        onClick={() => updateStatus(d.id, "completed")}
                      >
                        🏁 Complete
                      </button>
                    )}
                    {d.status === "completed" && (
                      <span className="done-label">✔ Done</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
