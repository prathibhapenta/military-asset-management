import {
  LayoutDashboard,
  ShoppingCart,
  ArrowRightLeft,
  ClipboardList,
  LogOut,
  Shield,
  TrendingDown
} from "lucide-react";

import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

import "../styles/sidebar.css"
import "../App.css"

const Sidebar = () => {
  const { user, logout } = useAuth();

  const links = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard
    },
    {
      name: "Purchases",
      path: "/purchases",
      icon: ShoppingCart
    },
    {
      name: "Transfers",
      path: "/transfers",
      icon: ArrowRightLeft
    },
    {
      name: "Assignments",
      path: "/assignments",
      icon: ClipboardList
    },
    {
  name: "Expenditures",
  path: "/expenditures",
  icon: TrendingDown
}
  ];

  return (
    <aside className="sidebar">

      {/* Logo */}
      <div className="sidebar-logo">

        <div className="sidebar-logo-icon">
          <Shield size={25} />
        </div>

        <div className="sidebar-logo-text">
          <h2>Military Asset</h2>
          <p>Management System</p>
        </div>

      </div>

      {/* Navigation */}
      <nav className="sidebar-menu">

        {links.map((link) => {
          const Icon = link.icon;

          return (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={20} />
              <span>{link.name}</span>
            </NavLink>
          );
        })}

      </nav>

      {/* Bottom */}
      <div className="sidebar-bottom">

        <div className="sidebar-user">
          <p className="sidebar-user-title">
            User
          </p>

          <p className="sidebar-user-name">
            {user?.username || "User"}
          </p>
        </div>

        <button
          type="button"
          className="sidebar-logout"
          onClick={logout}
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>

      </div>

    </aside>
  );
};

export default Sidebar;