import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../features/auth/authSlice";
import { MessageSquare, Rss, CircleDot, LogOut } from "lucide-react";

export default function Navbar({ activeTab, setActiveTab }) {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  if (!user) return null;

  return (
    <header className="bg-bwira-surface border-b border-bwira-border sticky top-0 z-50 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* App Branding */}
        <div className="flex items-center space-x-2">
          <div className="w-9 h-9 bg-bwira-primary rounded-lg flex items-center justify-center text-white font-bold text-lg">
            B
          </div>
          <span className="text-xl font-bold text-bwira-textMain tracking-tight">
            Bwira
          </span>
        </div>

        {/* Navigation Tabs (Responsive) */}
        <nav className="flex space-x-1 sm:space-x-4 bg-bwira-bg p-1 rounded-xl border border-bwira-border">
          <button
            onClick={() => setActiveTab("chats")}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "chats"
                ? "bg-bwira-surface text-bwira-primary shadow-sm"
                : "text-bwira-textMuted hover:text-bwira-textMain"
            }`}
          >
            <MessageSquare size={18} />
            <span className="hidden sm:inline">Chats</span>
          </button>

          <button
            onClick={() => setActiveTab("feed")}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "feed"
                ? "bg-bwira-surface text-bwira-primary shadow-sm"
                : "text-bwira-textMuted hover:text-bwira-textMain"
            }`}
          >
            <Rss size={18} />
            <span className="hidden sm:inline">Feed</span>
          </button>

          <button
            onClick={() => setActiveTab("statuses")}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "statuses"
                ? "bg-bwira-surface text-bwira-primary shadow-sm"
                : "text-bwira-textMuted hover:text-bwira-textMain"
            }`}
          >
            <CircleDot size={18} />
            <span className="hidden sm:inline">Status</span>
          </button>
        </nav>

        {/* User Profile & Logout */}
        <div className="flex items-center space-x-3">
          <div className="hidden md:flex flex-col text-right">
            <span className="text-sm font-semibold text-bwira-textMain">
              {user.username}
            </span>
            <span className="text-xs text-bwira-textMuted">Online</span>
          </div>
          <button
            onClick={() => dispatch(logout())}
            className="p-2 text-bwira-textMuted hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Logout"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}
