import React, { useState, useEffect } from "react";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db, auth } from "../firebase";

const STATUS_META = {
  available: { label: "Available", className: "badge-available" },
  accepted:  { label: "Accepted",  className: "badge-accepted"  },
  completed: { label: "Completed", className: "badge-completed" },
};

export default function NGODashboard() {
  const [donations, setDonations] = useState([]);
  const [filter, setFilter] = useState("all");
  const ngoEmail = auth.currentUser?.email;

  useEffect(() => {
    const q = query(collection(db, "donations"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const all = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      // NGO sees: all "available" + donations they personally accepted/completed
      const visible = all.filter(
        (d) =>
          d.status === "available" ||
          d.acceptedBy === ngoEmail
      );
      setDonations(visible);
    });
    return () => unsub();
  }, [ngoEmail]);

  const acceptDonation = async (id) => {
    await updateDoc(doc(db, "donations", id), {
      status: "accepted",
      acceptedBy: ngoEmail,
    });
  };

  const completeDonation = async (id) => {
    await updateDoc(doc(db, "donations", id), {
      status: "completed",
    });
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

  const counts = {
    all:       donations.length,
    available: donations.filter((d) => d.status === "available").length,
    accepted:  donations.filter((d) => d.status === "accepted" && d.acceptedBy === ngoEmail).length,
    completed: donations.filter((d) => d.status === "completed" && d.acceptedBy === ngoEmail).length,
  };

  const filtered =
    filter === "all"
      ? donations
      : filter === "accepted"
      ? donations.filter((d) => d.status === "accepted" && d.acceptedBy === ngoEmail)
      : filter === "completed"
      ? donations.filter((d) => d.status === "completed" && d.acceptedBy === ngoEmail)
      : donations.filter((d) => d.status === filter);

  return (
    <div className="page-container">
      {/* Hero */}
      <section className="ngo-hero">
        <div className="hero-content">
          <span className="hero-badge ngo-badge">🤝 NGO Portal</span>
          <h1>Accept & <span className="highlight-ngo">Deliver Food</span></h1>
          <p>Browse available donations, accept them for pickup, and mark them complete once delivered to those in need.</p>
        </div>
        <div className="hero-stats">
          <div className="stat"><strong>{counts.all}</strong><span>Visible</span></div>
          <div className="stat"><strong>{counts.available}</strong><span>Available</span></div>
          <div className="stat"><strong>{counts.accepted}</strong><span>Accepted by You</span></div>
          <div className="stat"><strong>{counts.completed}</strong><span>Delivered</span></div>
        </div>
      </section>

      {/* Controls */}
      <div className="admin-controls">
        <h2 className="section-title">Food Donations</h2>
        <div className="filter-tabs">
          {[
            { key: "all",       label: `All (${counts.all})` },
            { key: "available", label: `Available (${counts.available})` },
            { key: "accepted",  label: `Accepted (${counts.accepted})` },
            { key: "completed", label: `Delivered (${counts.completed})` },
          ].map(({ key, label }) => (
            <button
              key={key}
              className={`filter-btn ${filter === key ? "active ngo-active" : ""}`}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <span>📭</span>
          <p>No donations in this category right now.</p>
        </div>
      ) : (
        <div className="ngo-cards-grid">
          {filtered.map((d) => {
            const isAcceptedByMe = d.acceptedBy === ngoEmail;
            const isAcceptedByOther = d.status === "accepted" && !isAcceptedByMe;

            return (
              <div
                className={`ngo-donation-card ${d.status === "completed" ? "card-completed" : ""}`}
                key={d.id}
              >
                {/* Card Header */}
                <div className="ngo-card-top">
                  <div className="ngo-food-icon">
                    {d.status === "completed" ? "✅" : d.status === "accepted" ? "🚚" : "🥗"}
                  </div>
                  <span className={`badge ${STATUS_META[d.status]?.className}`}>
                    {STATUS_META[d.status]?.label}
                  </span>
                </div>

                {/* Info */}
                <h3 className="ngo-food-name">{d.foodName}</h3>
                <div className="ngo-card-meta">
                  <div className="meta-row"><span className="meta-icon">📦</span><span>{d.quantity}</span></div>
                  <div className="meta-row"><span className="meta-icon">📍</span><span>{d.location}</span></div>
                  <div className="meta-row"><span className="meta-icon">👤</span><span>{d.donorEmail?.split("@")[0]}</span></div>
                  <div className="meta-row"><span className="meta-icon">🕐</span><span>{formatTime(d.createdAt)}</span></div>
                  <div className={`meta-row expiry-row ${isExpired(d.expiryTime) ? "expired" : ""}`}>
                    <span className="meta-icon">⌛</span>
                    <span>Expires: {formatTime(d.expiryTime)}</span>
                  </div>
                  {d.acceptedBy && (
                    <div className="meta-row accepted-by-row">
                      <span className="meta-icon">🤝</span>
                      <span>
                        {isAcceptedByMe ? <strong>Accepted by you</strong> : `Accepted by ${d.acceptedBy.split("@")[0]}`}
                      </span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="ngo-card-actions">
                  {d.status === "available" && (
                    <button
                      className="btn-ngo-accept"
                      onClick={() => acceptDonation(d.id)}
                    >
                      🤝 Accept Donation
                    </button>
                  )}
                  {d.status === "accepted" && isAcceptedByMe && (
                    <button
                      className="btn-ngo-complete"
                      onClick={() => completeDonation(d.id)}
                    >
                      🏁 Mark as Delivered
                    </button>
                  )}
                  {d.status === "accepted" && isAcceptedByOther && (
                    <span className="taken-label">Taken by another NGO</span>
                  )}
                  {d.status === "completed" && (
                    <span className="delivered-label">✔ Delivered</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
