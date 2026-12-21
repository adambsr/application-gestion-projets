import { NavLink } from "react-router-dom";

// Central list of the routes and labels used to generate the navigation menu.
const links = [
  { to: "/", label: "Home" },
  { to: "/users", label: "Users" },
  { to: "/tasks", label: "Tasks" },
  { to: "/projects", label: "Projects" },
];

export function Navbar() {
  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Main navigation">
        <NavLink to="/" className="site-brand">
          Project workspace
        </NavLink>
        {/* NavLink navigates without reloading the app. isActive helps highlight the current page.
            The end option makes Home active only for the exact / path. */}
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
