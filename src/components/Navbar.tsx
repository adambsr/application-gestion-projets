import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Home" },
  { to: "/users", label: "Users" },
  { to: "/todos", label: "Todos" },
  { to: "/projects", label: "Projects" },
];

export function Navbar() {
  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Main navigation">
        <NavLink to="/" className="site-brand">
          Project workspace
        </NavLink>
        <div>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) =>
                `nav-link${isActive ? " is-active" : ""}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  );
}
