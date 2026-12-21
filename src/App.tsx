import "./App.css";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { Home } from "./components/Home";
import { Navbar } from "./components/Navbar";
import { ProjectDetails } from "./components/ProjectDetails";
import { ListProjects } from "./components/Projects";
import { ListTasks } from "./components/Tasks";
import { ListUsers } from "./components/Users";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./components/ui/card";
import { useTasks } from "./contexts/TaskContext";

// Home overview cards use these route definitions to link to the main pages.
const overviewLinks = [
  { label: "Team members", detail: "Manage the people in your workspace", href: "/users", action: "View users" },
  { label: "Tasks", detail: "See what is completed and what is next", href: "/tasks", action: "View tasks" },
  { label: "Projects", detail: "Review projects and assign team members", href: "/projects", action: "View projects" },
];

function App() {
  // Read global operation status so every route can show saving progress and errors.
  const { isSaving, operationError } = useTasks();

  // BrowserRouter connects the browser URL to React Router without full-page reloads.
  return (
    <BrowserRouter>
      <Navbar />
      <main className="app-main">
        {/* Global status stays visible even if the user changes pages during an operation. */}
        {isSaving && <p className="muted-text" role="status">Saving changes...</p>}
        {operationError && <p className="field-error" role="alert">{operationError}</p>}
        {/* Routes selects the Route element that matches the current URL. */}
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
                  {/* Link keeps navigation inside the application and preserves Context state. */}
                  {overviewLinks.map((item) => (
                    <Link key={item.href} to={item.href} className="overview-link">
                      <Card className="overview-card">
                        <CardHeader>
                          <CardTitle>{item.label}</CardTitle>
                          <CardDescription>{item.detail}</CardDescription>
                        </CardHeader>
                        <CardFooter className="overview-card-footer">
                          {item.action} <span aria-hidden="true">→</span>
                        </CardFooter>
                      </Card>
                    </Link>
                  ))}
                </div>
                <Home />
              </section>
            }
          />
          <Route path="/users" element={<ListUsers />} />
          <Route path="/tasks" element={<ListTasks />} />
          <Route path="/projects" element={<ListProjects />} />
          {/* Dynamic route. ProjectDetails reads the project ID with useParams. */}
          <Route path="/projects/:id" element={<ProjectDetails />} />
          {/* Fallback route for unknown URLs, showing a 404-style page. */}
          <Route
            path="*"
            element={
              <section className="empty-panel">
                <h1>Page not found</h1>
                <p className="muted-text">The page you requested does not exist.</p>
              </section>
            }
          />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
