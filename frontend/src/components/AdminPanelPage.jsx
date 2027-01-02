import { useMemo, useState } from "react";
import { isOwnerEmail } from "../data/plans";
import {
  clearLocalPreviewData,
  fetchCloudAdminDashboard,
  getAnalyticsConfigStatus,
  getLocalPreviewData,
} from "../utils/cloudAdmin";

function formatTime(iso = "") {
  if (!iso) return "-";
  try {
    return new Date(iso).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function summarizeMeta(meta = {}) {
  if (!meta || typeof meta !== "object") return "-";
  const pairs = Object.entries(meta).filter(([, v]) => v !== "" && v !== null && v !== undefined);
  if (pairs.length === 0) return "-";
  return pairs.map(([k, v]) => `${k}: ${String(v)}`).join(" · ");
}

function AdminPanelPage({ userEmail = "", onNavigate, onToast }) {
  const isOwner = isOwnerEmail(userEmail);
  const config = getAnalyticsConfigStatus();

  const [activeTab, setActiveTab] = useState("activity");
  const [searchQuery, setSearchQuery] = useState("");
  const [passcode, setPasscode] = useState("");
  const [cloudData, setCloudData] = useState(null);
  const [loadingCloud, setLoadingCloud] = useState(false);
  const [cloudError, setCloudError] = useState("");
  const [localRefreshTick, setLocalRefreshTick] = useState(0);

  const localData = useMemo(() => {
    void localRefreshTick;
    return getLocalPreviewData();
  }, [localRefreshTick]);

  const activeData = cloudData || localData;
  const isShowingCloud = Boolean(cloudData);

  const metrics = useMemo(() => {
    const events = activeData.events || [];
    return {
      totalUsers: activeData.total_users || 0,
      totalEvents: activeData.total_events || events.length,
      chillPlans: events.filter((e) => e.event_name === "hangout_plan_generated").length,
      quickClicks: events.filter((e) =>
        ["quick_app_clicked", "weekend_app_clicked", "weekend_ride_clicked"].includes(e.event_name)
      ).length,
      bookingClicks: events.filter((e) =>
        ["booking_portal_clicked", "affiliate_click"].includes(e.event_name)
      ).length,
      planClicks: events.filter((e) => e.event_name === "plan_selected").length,
    };
  }, [activeData]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = activeData.events || [];
    if (!q) return list;
    return list.filter(
      (e) =>
        String(e.event_name || "").toLowerCase().includes(q) ||
        String(e.user_email || "").toLowerCase().includes(q) ||
        String(e.page || "").toLowerCase().includes(q) ||
        summarizeMeta(e.meta).toLowerCase().includes(q)
    );
  }, [activeData.events, searchQuery]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = activeData.users || [];
    if (!q) return list;
    return list.filter(
      (u) =>
        String(u.email || "").toLowerCase().includes(q) ||
        String(u.name || "").toLowerCase().includes(q) ||
        String(u.provider || "").toLowerCase().includes(q)
    );
  }, [activeData.users, searchQuery]);

  const handleLoadCloud = async (e) => {
    e.preventDefault();
    setLoadingCloud(true);
    setCloudError("");
    try {
      const data = await fetchCloudAdminDashboard(passcode, 200);
      setCloudData(data);
      onToast?.("Loaded live cloud users & events!", "success");
    } catch (err) {
      setCloudError(err?.message || "Unable to load Supabase dashboard.");
    } finally {
      setLoadingCloud(false);
    }
  };

  if (!isOwner) {
    return (
      <section className="booking-page admin-page">
        <div className="booking-hero">
          <p className="booking-eyebrow">RESTRICTED ACCESS</p>
          <h1>Owner Admin Panel</h1>
          <p>
            Please sign in with an authorized LOKHVIHAR owner account to view analytics
            and user activity.
          </p>
          <div style={{ marginTop: 20 }}>
            <button
              type="button"
              className="smart-cta-btn"
              onClick={() => onNavigate?.("auth")}
            >
              Sign In as Owner →
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="booking-page admin-page">
      <div className="booking-hero">
        <p className="booking-eyebrow">OWNER DASHBOARD · {userEmail.toUpperCase()}</p>
        <h1>LOKHVIHAR Admin Panel</h1>
        <p>
          Track users, page views, Weekend Chill plans, Quick Apps, Quick Rides, Booking
          Portal clicks &amp; Razorpay selections across your entire platform.
        </p>
      </div>

      <div className="booking-content tools-hub-content">
        {/* LIVE CONNECTION STATUS STRIP */}
        <div className="admin-status-strip">
          <a
            href="https://analytics.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className={`admin-status-card ${config.ga4 ? "live" : ""}`}
          >
            <div>
              <strong>Google Analytics 4</strong>
              <small>{config.ga4 ? "Live · VITE_GA_ID connected" : "Add VITE_GA_ID in Vercel"}</small>
            </div>
            <span className="admin-status-pill">{config.ga4 ? "LIVE ↗" : "SETUP ↗"}</span>
          </a>

          <a
            href="https://clarity.microsoft.com/"
            target="_blank"
            rel="noopener noreferrer"
            className={`admin-status-card ${config.clarity ? "live" : ""}`}
          >
            <div>
              <strong>Microsoft Clarity</strong>
              <small>{config.clarity ? "Live · Video replays active" : "Add VITE_CLARITY_ID in Vercel"}</small>
            </div>
            <span className="admin-status-pill">{config.clarity ? "LIVE ↗" : "SETUP ↗"}</span>
          </a>

          <a
            href="https://supabase.com/dashboard"
            target="_blank"
            rel="noopener noreferrer"
            className={`admin-status-card ${config.supabase ? "live" : ""}`}
          >
            <div>
              <strong>Supabase Cloud DB</strong>
              <small>
                {config.supabase
                  ? "Connected · All-device user log"
                  : "Add Supabase keys for all phones"}
              </small>
            </div>
            <span className="admin-status-pill">{config.supabase ? "LIVE ↗" : "SETUP ↗"}</span>
          </a>
        </div>

        {/* DATA SOURCE BANNER */}
        <div className="tools-panel">
          {config.supabase ? (
            <form className="admin-cloud-bar" onSubmit={handleLoadCloud}>
              <div>
                <strong>{isShowingCloud ? "Showing Live Cloud Data (All Devices)" : "Unlock Live Cloud Data"}</strong>
                <small>Enter your Supabase `admin_config` passcode to load all users &amp; events.</small>
              </div>
              <div className="admin-cloud-inputs">
                <input
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Admin passcode"
                  aria-label="Supabase admin passcode"
                />
                <button type="submit" className="tools-small-btn gold" disabled={loadingCloud}>
                  {loadingCloud ? "Loading..." : isShowingCloud ? "Refresh Cloud" : "Load Live Data"}
                </button>
              </div>
              {cloudError && <p className="admin-error">{cloudError}</p>}
            </form>
          ) : (
            <div className="smart-tip-callout">
              <span aria-hidden="true">ℹ️</span>
              <div>
                <strong>Preview Mode (This Browser Only):</strong> Right now you are seeing events
                recorded in <em>this</em> browser. Connect <strong>Supabase</strong> (free — see{" "}
                <strong>Setup Guide</strong> tab) to see <em>all users from every phone &amp; country</em> inside this panel!
              </div>
            </div>
          )}

          {/* KPI METRICS GRID */}
          <div className="admin-kpi-grid" style={{ marginTop: 18 }}>
            <div className="admin-kpi-card">
              <span>Users Seen</span>
              <strong>{metrics.totalUsers}</strong>
            </div>
            <div className="admin-kpi-card">
              <span>Total Events</span>
              <strong>{metrics.totalEvents}</strong>
            </div>
            <div className="admin-kpi-card gold">
              <span>Weekend Chill Plans</span>
              <strong>{metrics.chillPlans}</strong>
            </div>
            <div className="admin-kpi-card">
              <span>Quick App &amp; Ride Clicks</span>
              <strong>{metrics.quickClicks}</strong>
            </div>
            <div className="admin-kpi-card">
              <span>Booking Portal Clicks</span>
              <strong>{metrics.bookingClicks}</strong>
            </div>
            <div className="admin-kpi-card">
              <span>Pricing Plan Clicks</span>
              <strong>{metrics.planClicks}</strong>
            </div>
          </div>

          {/* TABS & SEARCH */}
          <div className="admin-toolbar">
            <div className="smart-filters" role="tablist">
              {[
                { id: "activity", label: `Activity Feed (${filteredEvents.length})` },
                { id: "users", label: `Users (${filteredUsers.length})` },
                { id: "setup", label: "Setup Guide" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  className={`smart-filter-btn ${activeTab === tab.id ? "active" : ""}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab !== "setup" && (
              <div className="admin-search-wrap">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by email, event, city..."
                />
                {!isShowingCloud && (
                  <button
                    type="button"
                    className="tools-small-btn"
                    onClick={() => {
                      clearLocalPreviewData();
                      setLocalRefreshTick((n) => n + 1);
                      onToast?.("Cleared local preview log.", "info");
                    }}
                  >
                    Clear Local
                  </button>
                )}
              </div>
            )}
          </div>

          {/* TAB 1: ACTIVITY FEED */}
          {activeTab === "activity" && (
            <div className="admin-table-wrap">
              {filteredEvents.length === 0 ? (
                <p className="tools-empty">
                  No events logged yet. Open Weekend Chill, Quick Apps, or Planner to see live events appear here!
                </p>
              ) : (
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>User</th>
                      <th>Event</th>
                      <th>Page</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEvents.map((ev) => (
                      <tr key={ev.id}>
                        <td className="nowrap">{formatTime(ev.created_at)}</td>
                        <td>{ev.user_email || <span className="muted">Guest</span>}</td>
                        <td>
                          <span className="tools-badge">{ev.event_name}</span>
                        </td>
                        <td>#{ev.page || "-"}</td>
                        <td className="details">{summarizeMeta(ev.meta)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* TAB 2: USERS */}
          {activeTab === "users" && (
            <div className="admin-table-wrap">
              {filteredUsers.length === 0 ? (
                <p className="tools-empty">
                  No signed-in users recorded yet.
                </p>
              ) : (
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Email</th>
                      <th>Name</th>
                      <th>Method</th>
                      <th>Logins</th>
                      <th>Last Active</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr key={u.email}>
                        <td><strong>{u.email}</strong></td>
                        <td>{u.name || "-"}</td>
                        <td><span className="tools-badge">{u.provider || "email"}</span></td>
                        <td>{u.login_count || 1}</td>
                        <td className="nowrap">{formatTime(u.last_active)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* TAB 3: SETUP GUIDE */}
          {activeTab === "setup" && (
            <div className="admin-setup-grid">
              <div className="tools-subcard">
                <h3>1. Google Analytics 4 (Live Users &amp; Cities)</h3>
                <p className="tools-ideas">
                  Create a free property on <strong>analytics.google.com</strong> for{" "}
                  <code>https://prayaan-chi.vercel.app</code>, copy your Measurement ID, and add it to Vercel Environment Variables:
                </p>
                <pre className="admin-code">VITE_GA_ID=G-XXXXXXXXXX</pre>
              </div>

              <div className="tools-subcard">
                <h3>2. Microsoft Clarity (Live Video Replays)</h3>
                <p className="tools-ideas">
                  Create a free project on <strong>clarity.microsoft.com</strong>, copy your Project ID, and add it to Vercel Environment Variables:
                </p>
                <pre className="admin-code">VITE_CLARITY_ID=your_project_id</pre>
              </div>

              <div className="tools-subcard">
                <h3>3. Supabase Cloud DB (All-Device Admin Log)</h3>
                <p className="tools-ideas">
                  1) Create a free project on <strong>supabase.com</strong>.<br />
                  2) Run <code>supabase/admin_setup.sql</code> in SQL Editor (change the passcode!).<br />
                  3) Add these 2 keys in Vercel Environment Variables &amp; Redeploy:
                </p>
                <pre className="admin-code">
{`VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...`}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="booking-footer">
        <p>LOKHVIHAR</p>
        <span>Owner Analytics &amp; Insights Command Center</span>
      </div>
    </section>
  );
}

export default AdminPanelPage;
