import {
  Menu,
  Bell,
  CircleUser,
  ChevronDown
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";

import "../styles/navbar.css"
import "../App.css"

const Navbar = () => {
  const { user } = useAuth();

  return (
    <header className="top-navbar">

      {/* Left */}
      <div className="navbar-left">

        <button className="navbar-menu-btn">
          <Menu size={30} />
        </button>

        <div className="navbar-title">
          <h1>Military Asset Management</h1>
          <p>Inventory Management System</p>
        </div>

      </div>

      {/* Right */}
      <div className="navbar-right">

        <button className="navbar-notification">
          <Bell size={27} />

          <span className="notification-badge">
            3
          </span>
        </button>

        <div className="navbar-user">

          <div className="navbar-user-icon">
            <CircleUser size={42} />
          </div>

          <div className="navbar-user-info">
            <strong>
              {user?.username || "admin"}
            </strong>

            <span>
              {user?.role || "ADMIN"}
            </span>
          </div>

          <ChevronDown size={20} />

        </div>

      </div>

    </header>
  );
};

export default Navbar;