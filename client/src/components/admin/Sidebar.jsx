import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Sidebar.css";

const links = [
  { to: "/admin", label: "Resumen", end: true },
  { to: "/admin/pedidos", label: "Pedidos" },
  { to: "/admin/productos", label: "Productos" },
  { to: "/admin/categorias", label: "Categorías" },
  { to: "/admin/clientes", label: "Clientes" },
  { to: "/admin/estadisticas", label: "Estadísticas" },
];

export default function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar__brand">Sabor Local</div>
      <nav className="admin-sidebar__nav">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              `admin-sidebar__link ${isActive ? "is-active" : ""}`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
      <div className="admin-sidebar__footer">
        {user && <div className="admin-sidebar__user">{user.name || user.email}</div>}
        <button className="admin-sidebar__logout" onClick={logout}>
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
