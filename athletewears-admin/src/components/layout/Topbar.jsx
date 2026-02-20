import { FaBars, FaBell, FaUserCircle } from "react-icons/fa";

export default function Topbar({ setOpen }) {
  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-black/60 backdrop-blur-xl">
      
      {/* Menu Button (Mobile) */}
      <button
        onClick={() => setOpen(true)}
        className="lg:hidden text-white text-xl"
      >
        <FaBars />
      </button>

      {/* Search */}
      <input
        type="text"
        placeholder="Search..."
        className="
          hidden md:block
          bg-white/5 border border-white/10
          rounded-xl px-4 py-2
          focus:outline-none focus:border-violet-500
        "
      />

      {/* Right Section */}
      <div className="flex items-center gap-6 text-white/80">
        <FaBell className="cursor-pointer hover:text-white transition" />
        <FaUserCircle className="text-2xl cursor-pointer hover:text-white transition" />
      </div>

    </header>
  );
}
