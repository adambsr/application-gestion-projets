import { NavLink } from 'react-router-dom';

export function Navbar() {
  return (
    <nav style={styles.nav}>
      <span style={styles.brand}>Application de gestion de projets</span>
      <div style={styles.links}>
        <NavLink
          to="/"
          style={({ isActive }) => ({
            ...styles.link,
            ...(isActive ? styles.activeLink : {}),
          })}
        >
          Home
        </NavLink>
        <NavLink
          to="/users"
          style={({ isActive }) => ({
            ...styles.link,
            ...(isActive ? styles.activeLink : {}),
          })}
        >
          Users
        </NavLink>
        <NavLink
          to="/todos"
          style={({ isActive }) => ({
            ...styles.link,
            ...(isActive ? styles.activeLink : {}),
          })}
        >
          Todos
        </NavLink>
      </div>
    </nav>
  );
}

const styles: Record<string, React.CSSProperties> = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 24px',
    backgroundColor: '#1e293b',
    color: '#ffffff',
  },
  brand: {
    fontWeight: 'bold',
    fontSize: '1.1rem',
  },
  links: {
    display: 'flex',
    gap: '12px',
  },
  link: {
    textDecoration: 'none',
    color: '#cbd5e1',
    fontSize: '1rem',
    padding: '6px 12px',
    borderRadius: '4px',
  },
  activeLink: {
    backgroundColor: '#3b82f6',
    color: '#ffffff',
    fontWeight: 'bold',
  },
};
