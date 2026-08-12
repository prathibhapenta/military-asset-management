import Sidebar from "./Sidebar.jsx";
import Navbar from "./Navbar.jsx";

import "../styles/layout.css"
import "../App.css"


const Layout = ({ children }) => {
  return (
    <div className="app-layout">

      {/* Sidebar */}
      <Sidebar />

      {/* Right side */}
      <div className="app-right">

        {/* Top Navbar */}
        <Navbar />

        {/* Page */}
        <main className="main-content">
          {children}
        </main>

      </div>

    </div>
  );
};

export default Layout;