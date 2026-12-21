import "./App.css";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { ListUsers } from "./components/Users";
import { ListTodos } from "./components/Todos";
import { ListProjects } from "./components/Projects";
import { Home } from "./components/Home";
import { ProjectDetails } from "./components/ProjectDetails";

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route
            path="/"
            element={
              <section className="page">
                <header className="page-header">
                  <p className="eyebrow">Workspace overview</p>
                  <h1>Welcome back</h1>
                  <p className="muted-text page-description">
                    Keep track of your people, tasks, and projects in one place.
                  </p>
                </header>
                <div className="overview-grid">
                  {[
                    {
                      label: "Team members",
                      detail: "Manage the people in your workspace",
                      href: "/users",
                      action: "View users",
                    },
                    {
                      label: "Tasks",
                      detail: "See what is completed and what is next",
                      href: "/todos",
                      action: "View tasks",
                    },
                    {
                      label: "Projects",
                      detail: "Review projects and assign team members",
                      href: "/projects",
                      action: "View projects",
                    },
                  ].map((item) => (
                    <Link
                      key={item.href}
                      to={item.href}
                      className="overview-card"
                    >
                      <div className="overview-card-copy">
                        <h2>{item.label}</h2>
                        <p className="muted-text">{item.detail}</p>
                      </div>
                      <span className="overview-card-action">
                        {item.action} <span aria-hidden="true">→</span>
                      </span>
                    </Link>
                  ))}
                </div>
                <Home />
              </section>
            }
          />
          <Route path="/users" element={<ListUsers />} />
          <Route path="/todos" element={<ListTodos />} />
          <Route path="/projects" element={<ListProjects />} />
          <Route path="/projects/:id" element={<ProjectDetails />} />
          <Route
            path="*"
            element={
              <section className="empty-panel">
                <h1>Page not found</h1>
                <p className="muted-text">
                  The page you requested does not exist.
                </p>
              </section>
            }
          />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
