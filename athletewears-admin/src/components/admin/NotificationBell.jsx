import { useEffect, useState } from "react";
import { socket } from "../../services/socket";
import "../../styles/notification.css";

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    socket.on("newOrder", (order) => {
      setNotifications((prev) => [
        {
          id: order._id,
          message: `New Order #${order.orderNumber}`,
          time: new Date().toLocaleTimeString(),
        },
        ...prev,
      ]);
    });

    return () => {
      socket.off("newOrder");
    };
  }, []);

  return (
    <div className="notif-wrapper">
      <div
        className="notif-icon"
        onClick={() => setOpen(!open)}
      >
        🔔
        {notifications.length > 0 && (
          <span className="notif-badge">
            {notifications.length}
          </span>
        )}
      </div>

      {open && (
        <div className="notif-dropdown">
          {notifications.length === 0 ? (
            <p className="notif-empty">No notifications</p>
          ) : (
            notifications.map((n) => (
              <div key={n.id} className="notif-item">
                <p>{n.message}</p>
                <span>{n.time}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}