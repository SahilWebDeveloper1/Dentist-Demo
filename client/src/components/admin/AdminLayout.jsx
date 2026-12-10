import React from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const NAV_ITEMS = [
  { label: "Appointments", to: "/admin/appointments" },
  { label: "Reviews", to: "/admin/reviews" },
  { label: "Messages", to: "/admin/messages" },
  { label: "Content", to: "/admin/content", superAdminOnly: true },
  { label: "Clinic Settings", to: "/admin/settings", superAdminOnly: true },
];

export default function AdminLayout() {
  const { user, isSuperAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/admin/login", { replace: true });
  };

  const visibleNav = NAV_ITEMS.filter(
    (item) => !item.superAdminOnly || isSuperAdmin
  );

  return (
    <div className="min-h-screen bg-[#FCFAF6] text-[#1F2624] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-[#B99B72]/30 bg-[#DCEAE5]/40 p-5 flex flex-col justify-between gap-6">
        <div className="space-y-6">
          <div>
            <Link to="/" className="text-lg font-bold tracking-tight block">
              Serene Dental Studio
            </Link>
            <p className="text-xs text-[#1F2624]/70 mt-0.5">
              Staff Portal · {user?.role === "super_admin" ? "Super Admin" : "Reception"}
            </p>
          </div>

          <nav className="flex flex-wrap lg:flex-col gap-1.5" aria-label="Admin navigation">
            {visibleNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#1F2624] text-[#FCFAF6]"
                      : "text-[#1F2624] hover:bg-[#DCEAE5]/70"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="pt-4 border-t border-[#B99B72]/30 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold truncate">{user?.name || user?.email}</p>
            <p className="text-[11px] text-[#1F2624]/70 truncate">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="shrink-0 rounded-full border border-[#B99B72]/50 px-3 py-1.5 text-xs font-semibold hover:bg-[#1F2624] hover:text-[#FCFAF6] transition-colors"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-6xl w-full mx-auto">
        <Outlet />
      </main>
    </div>
  );
}
