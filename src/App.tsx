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

const overviewLinks = [
  { label: "Team members", detail: "Manage the people in your workspace", href: "/users", action: "View users" },
  { label: "Tasks", detail: "See what is completed and what is next", href: "/tasks", action: "View tasks" },
  { label: "Projects", detail: "Review projects and assign team members", href: "/projects", action: "View projects" },
];

function App() {
  const { isSaving, operationError } = useTasks();

  return (
    <BrowserRouter>
      <Navbar />
      <main className="app-main">
        {isSaving && <p className="muted-text" role="status">Saving changes...</p>}
        {operationError && <p className="field-error" role="alert">{operationError}</p>}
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
          <Route path="/projects/:id" element={<ProjectDetails />} />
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
