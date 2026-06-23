import React, { useState, useMemo } from "react";
import {
  adminLogin,
  getAdminStats,
  getUsers,
  deleteUser,
  updateUserStatus,
} from "../api/adminApi";

function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminToken, setAdminToken] = useState(null);
  const [activePage, setActivePage] = useState("dashboard");
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [stats, setStats] = useState({
    total_users: 0,
    active_users: 0,
    inactive_users: 0,
  });
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  /* ================= FUNCTIONS ================= */

  const loadDashboard = async (token = adminToken) => {
    setLoading(true);
    try {
      const [statsData, usersData] = await Promise.all([
        getAdminStats(token),
        getUsers(token),
      ]);

      setStats(statsData);

      const usersList = Array.isArray(usersData)
        ? usersData
        : usersData.users || [];
      usersList.sort((a, b) => a.id - b.id);

      setUsers(usersList);
    } catch (err) {
      console.error("Failed to fetch data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await adminLogin(loginForm);
      setAdminToken(data.access_token);
      setIsAuthenticated(true);
      await loadDashboard(data.access_token);
    } catch (err) {
      alert("Login failed! Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (user) => {
    const newStatus = !user.is_active;

    console.log("toggle user:", user.id, newStatus);

    const confirmChange = window.confirm(`Change status of ${user.username}?`);

    if (!confirmChange) return;

    await updateUserStatus(adminToken, user.id, newStatus);

    await loadDashboard();
  };

  const handleDeleteUser = async (user) => {
    const confirmDelete = window.confirm(
      `❌ WARNING: Are you sure you want to PERMANENTLY delete user "${user.username}"? This action cannot be undone.`,
    );

    if (confirmDelete) {
      setLoading(true);
      try {
        await deleteUser(adminToken, user.id);
        alert("User deleted successfully.");
        await loadDashboard();
      } catch (err) {
        alert("Error deleting user.");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleLogout = () => {
    if (window.confirm("Do you want to logout?")) {
      setIsAuthenticated(false);
      setAdminToken(null);
    }
  };

  const filteredUsers = useMemo(() => {
    const text = search.trim().toLowerCase();
    if (!text) return users;
    return /^\d+$/.test(text)
      ? users.filter((u) => String(u.id).includes(text))
      : users.filter((u) => u.username?.toLowerCase().includes(text));
  }, [users, search]);

  /* ================= RENDER LOGIN ================= */
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f172a] p-4">
        <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md border-t-4 border-blue-600">
          <h1 className="text-2xl font-bold text-center mb-6 text-slate-800 tracking-tight">
            Admin Access
          </h1>
          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">
                Username
              </label>
              <input
                type="text"
                placeholder=""
                className="w-full border p-3 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                onChange={(e) =>
                  setLoginForm({ ...loginForm, username: e.target.value })
                }
                required
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">
                Password
              </label>
              <input
                type="password"
                placeholder=""
                className="w-full border p-3 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                onChange={(e) =>
                  setLoginForm({ ...loginForm, password: e.target.value })
                }
                required
              />
            </div>
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-lg font-bold transition-all shadow-lg">
              {loading ? "Authenticating..." : "Login"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  /* ================= MAIN PANEL ================= */
  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* SIDEBAR */}
      <aside className="w-64 bg-[#05051e] text-white flex flex-col fixed h-full z-20">
        <div className="p-6 border-b border-white/10 flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center font-black">
            F
          </div>
          <h2 className="text-lg font-bold">Finance Admin</h2>
        </div>

        <nav className="flex-1 p-4 space-y-1 mt-4">
          <NavItem
            active={activePage === "dashboard"}
            label="Dashboard"
            icon="📊"
            onClick={() => setActivePage("dashboard")}
          />
          <NavItem
            active={activePage === "users"}
            label="Users Management"
            icon="👥"
            onClick={() => setActivePage("users")}
          />
          <NavItem
            active={activePage === "profile"}
            label="Admin Profile"
            icon="👤"
            onClick={() => setActivePage("profile")}
          />
          <NavItem
            active={activePage === "settings"}
            label="Settings"
            icon="⚙️"
            onClick={() => setActivePage("settings")}
          />
        </nav>

        <div className="p-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full text-left px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-all font-medium flex items-center gap-3"
          >
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>

      {/* CONTENT AREA */}
      <main className="flex-1 ml-64 flex flex-col">
        {/* HEADER */}
        <header className="bg-white/80 backdrop-blur-md border-b px-8 py-4 flex justify-between items-center sticky top-0 z-10">
          <h3 className="font-bold text-slate-800 text-lg capitalize">
            {activePage.replace("-", " ")}
          </h3>
          <div className="flex items-center gap-4">
            <button
              onClick={() => loadDashboard()}
              className={`bg-white border hover:shadow-md px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${loading ? "opacity-50" : ""}`}
            >
              {loading ? "..." : "Refresh"} 🔄
            </button>
            <div className="h-8 w-[1px] bg-gray-200"></div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-700">Admin</span>
              <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold shadow-inner">
                A
              </div>
            </div>
          </div>
        </header>

        <div className="p-8">
          {/* DASHBOARD PAGE */}
          {activePage === "dashboard" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <StatCard
                label="Total Users"
                value={stats.total_users}
                color="blue"
              />
              <StatCard
                label="Active"
                value={stats.active_users}
                color="green"
              />
              <StatCard
                label="Inactive"
                value={stats.inactive_users}
                color="red"
              />
            </div>
          )}

          {/* USERS LIST PAGE */}
          {activePage === "users" && (
            <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
              <div className="p-4 border-b bg-gray-50 flex justify-between">
                <input
                  type="text"
                  placeholder="Search by username or ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="border p-2.5 rounded-xl w-full max-w-sm focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
                />
                <span className="text-sm text-gray-500">
                  {filteredUsers.length} users
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                    <tr>
                      <th className="p-3">ID</th>
                      <th className="p-3">First Name</th>
                      <th className="p-3">Last Name</th>
                      <th className="p-3">Username</th>
                      <th className="p-3">Phone</th>
                      <th className="p-3">Email</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Verified</th>
                      <th className="p-3">Created</th>
                      <th className="p-3">Updated</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50">
                        <td className="p-3 font-mono">#{u.id}</td>

                        <td className="p-3">{u.first_name}</td>
                        <td className="p-3">{u.last_name}</td>

                        <td className="p-3 font-medium">{u.username}</td>

                        <td className="p-3">{u.phone_number}</td>

                        <td className="p-3">{u.email}</td>

                        {/* ACTIVE STATUS */}
                        <td className="p-3">
                          <button
                            onClick={() => handleToggleStatus(u)}
                            className={`px-3 py-1 rounded text-xs font-bold ${
                              u.is_active
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {u.is_active ? "Active" : "Inactive"}
                          </button>
                        </td>

                        {/* VERIFIED */}
                        <td className="p-3">
                          {u.is_verified ? (
                            <span className="text-green-600 font-semibold">
                              ✔ Verified
                            </span>
                          ) : (
                            <span className="text-gray-400">Not verified</span>
                          )}
                        </td>

                        {/* CREATED */}
                        <td className="p-3 text-xs text-gray-500">
                          {new Date(u.created_at).toLocaleDateString()}
                        </td>

                        {/* UPDATED */}
                        <td className="p-3 text-xs text-gray-500">
                          {new Date(u.updated_at).toLocaleDateString()}
                        </td>

                        {/* DELETE */}
                        <td className="p-3 text-right">
                          <button
                            onClick={() => {
                              const confirmDelete = window.confirm(
                                `Are you sure you want to delete user "${u.username}" ?`,
                              );

                              if (confirmDelete) {
                                deleteUser(adminToken, u.id).then(() =>
                                  loadDashboard(),
                                );
                              }
                            }}
                            className="bg-red-100 text-red-600 px-3 py-1 rounded hover:bg-red-600 hover:text-white"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PLACEHOLDERS */}
          {activePage === "profile" && (
            <div className="bg-white p-12 rounded-2xl border text-center">
              <h3 className="text-xl font-bold">Profile Management</h3>
              <p>Coming Soon...</p>
            </div>
          )}
          {activePage === "settings" && (
            <div className="bg-white p-12 rounded-2xl border text-center">
              <h3 className="text-xl font-bold">System Settings</h3>
              <p>Coming Soon...</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

/* HELPER COMPONENTS */
const NavItem = ({ active, label, icon, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full text-left px-4 py-3 rounded-xl transition-all flex items-center gap-3 font-medium ${active ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20" : "text-slate-400 hover:bg-white/5"}`}
  >
    <span className="text-lg">{icon}</span> {label}
  </button>
);

const StatCard = ({ label, value, color }) => {
  const colors = {
    blue: "border-blue-500 text-blue-600",
    green: "border-green-500 text-green-600",
    red: "border-red-500 text-red-600",
  };
  return (
    <div
      className={`bg-white p-6 rounded-2xl shadow-sm border-b-4 ${colors[color]}`}
    >
      <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">
        {label}
      </p>
      <h2 className="text-4xl font-black mt-2 text-slate-800">{value}</h2>
    </div>
  );
};

export default Admin;
