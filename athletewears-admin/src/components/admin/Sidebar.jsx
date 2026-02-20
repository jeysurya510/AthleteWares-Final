import { Link, useLocation } from "react-router-dom";
import '../../styles/sidebar.css';

export default function Sidebar({ sidebarOpen, setSidebarOpen }) {
  const location = useLocation();

  return (
    <>
      <div 
        className={`sidebar-overlay ${sidebarOpen ? "active" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-logo">
          Athlete<span>Admin</span>
        </div>

        <nav>
          <Link 
            to="/admin/dashboard" 
            className={location.pathname.includes("dashboard") ? "active" : ""}
            onClick={() => setSidebarOpen(false)}
          >
            Dashboard
          </Link>

          <Link 
            to="/admin/products"
            onClick={() => setSidebarOpen(false)}
          >
            Products
          </Link>

          <Link 
            to="/admin/orders"
            onClick={() => setSidebarOpen(false)}
          >
            Orders
          </Link>

          <Link 
            to="/admin/customers"
            onClick={() => setSidebarOpen(false)}
          >
            Customers
          </Link>
        </nav>
      </aside>
    </>
  );
}
