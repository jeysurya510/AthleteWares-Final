import { useEffect, useState } from "react";
import { socket } from "../../services/socket";
import "../../styles/orders.css";

const STATUS_OPTIONS = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🔹 Fetch Orders from Backend
  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("admin_token");

      const res = await fetch(
        "http://localhost:5000/api/admin/orders",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();

      if (data.success) {
        setOrders(data.data);
      }

      setLoading(false);
    } catch (error) {
      console.error("Fetch orders error:", error);
      setLoading(false);
    }
  };

  // 🔹 Update Order Status
  const updateStatus = async (orderId, newStatus) => {
    try {
      const token = localStorage.getItem("admin_token");

      const res = await fetch(
        `http://localhost:5000/api/admin/orders/${orderId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await res.json();

      if (data.success) {
        setOrders((prev) =>
          prev.map((o) =>
            o._id === orderId ? { ...o, status: newStatus } : o
          )
        );
      }
    } catch (error) {
      console.error("Status update error:", error);
    }
  };

  // 🔹 Initial Load + Socket Listeners
  useEffect(() => {
    fetchOrders();

    // 🔔 New Order
    socket.on("newOrder", (newOrder) => {
      setOrders((prev) => [newOrder, ...prev]);
    });

    // 🔄 Status Update
    socket.on("orderStatusUpdated", (updated) => {
      setOrders((prev) =>
        prev.map((o) =>
          o._id === updated._id
            ? { ...o, status: updated.status }
            : o
        )
      );
    });

    // ❌ Cancelled
    socket.on("orderCancelled", (data) => {
      setOrders((prev) =>
        prev.map((o) =>
          o._id === data._id
            ? { ...o, status: "cancelled" }
            : o
        )
      );
    });

    return () => {
      socket.off("newOrder");
      socket.off("orderStatusUpdated");
      socket.off("orderCancelled");
    };
  }, []);

  if (loading) return <div className="orders-loading">Loading...</div>;

  return (
    <div className="orders-root">
      <h2 className="orders-title">Orders Management</h2>

      <div className="orders-table-wrapper">
        <table className="orders-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Status</th>
              <th>Update</th>
            </tr>
          </thead>

          <tbody>
            {orders.map((order, index) => (
              <tr
                key={order._id}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <td>{order.orderNumber}</td>
                <td>{order.user?.name}</td>
                <td>₹{order.total}</td>

                <td>
                  <span className={`status-badge ${order.status}`}>
                    {order.status}
                  </span>
                </td>

                <td>
                  <select
                    className="status-select"
                    value={order.status}
                    onChange={(e) =>
                      updateStatus(order._id, e.target.value)
                    }
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}