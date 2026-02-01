import { NavLink } from "react-router-dom";

export default function SidebarItem({ to, label, icon }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `
        flex items-center gap-3 px-4 py-3 p-20 rounded-xl text-sm font-medium transition-all duration-200
        ${isActive
          ? "bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-900/30"
          : "text-slate-300 hover:bg-slate-800 hover:text-white"}
        `
      }
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {label}
    </NavLink>
  );
}
