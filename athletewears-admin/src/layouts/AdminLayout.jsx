import AdminSidebar from "../components/admin/Sidebar";
import Topbar from "../components/admin/Topbar";
import "../styles/adminLayout.css";

export default function AdminLayout({ children }) {
  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-main">
        <Topbar />
        <div className="admin-content">
          {children}
        </div>
      </div>
    </div>
  );
}