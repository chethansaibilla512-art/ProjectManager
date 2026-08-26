import { Link, NavLink, Outlet } from "react-router-dom";
import {
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Settings,
  Sparkles,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { btnSecondary } from "./ui";

export default function AppLayout() {
  const { user, logout } = useAuth();

  const navClass = ({ isActive }) =>
  `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive
      ? "!bg-black !text-white [&_svg]:!text-white"
      : "text-gray-600 hover:bg-gray-100 hover:text-black"
  }`;

  return (
    <div className="min-h-screen bg-[#f8f8f7]">
      {/* Top navigation */}

      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}

          <Link to="/dashboard" className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-black text-white">
              <FolderKanban size={18} />
            </div>

            <div>
              <p className="font-display text-2xl leading-none">
                Project Camp
              </p>

              <p className="hidden text-[10px] uppercase tracking-[0.18em] text-gray-400 sm:block">
                Plan · Assign · Ship
              </p>
            </div>
          </Link>

          {/* Desktop navigation */}

          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/dashboard" className={navClass}>
              <LayoutDashboard size={15} />
              Projects
            </NavLink>

            <NavLink to="/settings" className={navClass}>
              <Settings size={15} />
              Settings
            </NavLink>
          </nav>

          {/* User */}

          <div className="flex items-center gap-3">
            <div className="hidden text-right lg:block">
              <p className="text-sm font-semibold">
                {user?.username}
              </p>

              <p className="text-xs text-gray-500">
                {user?.email}
              </p>
            </div>

            <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-purple-600 to-orange-400 text-sm font-bold text-white">
              {user?.username?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <button
              type="button"
              onClick={logout}
              className={`${btnSecondary} !h-9 !px-3`}
              aria-label="Log out"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </header>

      {/* Main */}

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>

      {/* Small footer */}

      <footer className="mx-auto max-w-7xl px-4 pb-8 pt-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between border-t border-gray-200 pt-5 text-xs text-gray-400">
          <span>Project Camp</span>

          <span className="flex items-center gap-1">
            <Sparkles size={12} />
            Built for better teamwork
          </span>
        </div>
      </footer>
    </div>
  );
}