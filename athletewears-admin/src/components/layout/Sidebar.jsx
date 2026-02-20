import { motion } from "framer-motion";
import { NavLink } from "react-router-dom";
import { FaChartPie, FaBox, FaShoppingCart, FaUsers } from "react-icons/fa";

export default function Sidebar({ open, setOpen }) {
  const navItems = [
    { name: "Dashboard", icon: <FaChartPie />, path: "/admin/dashboard" },
    { name: "Products", icon: <FaBox />, path: "/admin/products" },
    { name: "Orders", icon: <FaShoppingCart />, path: "/admin/orders" },
    { name: "Customers", icon: <FaUsers />, path: "/admin/customers" },
  ];

  return (
    <>
      {/* Overlay for mobile */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm lg:hidden z-40"
        />
      )}

      <motion.aside
        initial={{ x: -250 }}
        animate={{ x: open ? 0 : -250 }}
        transition={{ duration: 0.3 }}
        className="
          fixed lg:relative
          w-64 bg-black border-r border-white/10
          min-h-screen p-5 z-50
        "
      >
        <h2 className="text-xl font-bold mb-8 text-violet-500">
          AthleteWears
        </h2>

        <nav className="space-y-4">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 p-3 rounded-xl transition ${
                  isActive
                    ? "bg-violet-600 text-white"
                    : "text-white/70 hover:bg-white/10"
                }`
              }
            >
              {item.icon}
              {item.name}
            </NavLink>
          ))}
        </nav>
      </motion.aside>
    </>
  );
}
