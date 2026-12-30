import { useState } from "react";

function ProfilePage({
  user,
  savedTripsCount,
  onUpdateName,
  onSignOut,
  onNavigate,
  onOpenPlanner,
}) {
  const [nameInput, setNameInput] = useState(user?.name || "");
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  if (!user) return null;

  const initials = (user.name || "U")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Today";

  const handleSaveName = (event) => {
    event.preventDefault();
    setStatusMsg("");
    setErrorMsg("");
    try {
      onUpdateName(nameInput);
      setStatusMsg("Profile name updated ✓");
    } catch (err) {
      setErrorMsg(err.message || "Unable to update name.");
    }
  };

  return (
    <section className="booking-page profile-page">
      <div className="booking-hero">
        <p className="booking-eyebrow">YOUR ACCOUNT</p>
        <h1>My Profile</h1>
        <p>Manage your LOKHVIHAR account details and saved travel workspace.</p>
      </div>

      <div className="booking-content">
        <div className="profile-card">
          <div className="profile-header">
            <div className="profile-avatar" aria-hidden="true">
              {initials}
            </div>
            <div>
              <h2>{user.name}</h2>
              <p>{user.email}</p>
              <span className="profile-badge">Member since {memberSince}</span>
            </div>
          </div>

          <div className="profile-stats-grid">
            <div>
              <span>Saved Trips</span>
              <strong>{savedTripsCount}</strong>
            </div>
            <div>
              <span>Account Mode</span>
              <strong>Local Preview</strong>
            </div>
            <div>
              <span>Booking Portals</span>
              <strong>78+ Ready</strong>
            </div>
          </div>

          <form className="profile-form" onSubmit={handleSaveName}>
            <div className="auth-field">
              <label htmlFor="profile-name">Display Name</label>
              <input
                id="profile-name"
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                required
              />
            </div>

            {errorMsg && (
              <div className="auth-alert error" role="alert">
                {errorMsg}
              </div>
            )}
            {statusMsg && (
              <div className="auth-alert info" role="status">
                {statusMsg}
              </div>
            )}

            <button type="submit" className="booking-search-button" style={{ marginTop: 0 }}>
              Save Changes
            </button>
          </form>

          <div className="profile-quick-links">
            <button type="button" onClick={onOpenPlanner}>
              Plan a New Trip →
            </button>
            <button type="button" onClick={() => onNavigate("mytrips")}>
              View My Trips ({savedTripsCount})
            </button>
            <button type="button" onClick={() => onNavigate("bookings")}>
              Explore Bookings
            </button>
          </div>

          <button type="button" className="profile-signout-btn" onClick={onSignOut}>
            Sign Out
          </button>
        </div>
      </div>
    </section>
  );
}

export default ProfilePage;
