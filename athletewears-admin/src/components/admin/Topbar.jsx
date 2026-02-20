import "../../styles/topbar.css";

export default function Topbar({ setSidebarOpen }) {
  return (
    <header className="topbar">
      <button 
        className="menu-btn"
        onClick={() => setSidebarOpen(true)}
      >
        ☰
      </button>

      <div className="topbar-title">
        Admin Dashboard
      </div>

      <div className="topbar-user">
        <div className="user-avatar">A</div>
      </div>
    </header>
  );
}

