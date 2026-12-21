import { Link } from "react-router-dom";
import { useProjects } from "../contexts/ProjectContext";
import { useUsers } from "../contexts/UserContext";
import { useTasks } from "../contexts/TaskContext";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export function ListTasks() {
  // Read the same shared tasks used in Project Details, with projects and users for display.
  const { tasks, taskLoadStatus } = useTasks();
  const { projects } = useProjects();
  const { users } = useUsers();

  return (
    <section className="page">
      <header className="page-header">
        <p className="eyebrow">Workspace</p>
        <h1>Tasks</h1>
        <p className="muted-text">
          A quick view of all project tasks and their status.
        </p>
      </header>
      <Card className="list-panel">
        <CardHeader className="panel-heading">
          <CardTitle>Task list</CardTitle>
          <Badge>{tasks.length} tasks</Badge>
        </CardHeader>
        <CardContent className="list-content">
        {/* Choose the loading, error, populated or empty list view from Context state. */}
        {taskLoadStatus === "loading" ? (
          <p className="empty-message">Loading tasks...</p>
        ) : taskLoadStatus === "error" ? (
          <p className="empty-message">
            Could not load tasks. Please refresh the page to try again.
          </p>
        ) : tasks.length ? (
          <ul>
            {/* Render one row for each task and resolve related names using their IDs. */}
            {tasks.map((task) => {
              const project = projects.find(
                (project) => project.id === task.projectId,
              );
              const user = users.find((user) => user.id === task.userId);

              // Each row uses the task ID as a stable key and links to its project's dynamic route.
              return (
                <li key={task.id} className="list-row task-row">
                  <div className="page-heading">
                    <span
                      className={`task-title${task.completed ? " is-complete" : ""}`}
                    >
                      {task.title}
                    </span>
                    <p className="muted-text">
                      Project:{" "}
                      <Link to={`/projects/${task.projectId}`}>{project?.name}</Link>
                    </p>
                    {/* A task with no matching assignee displays the Unassigned label. */}
                    <p className="muted-text">
                      Assigned to: {user?.name ?? "Unassigned"}
                    </p>
                  </div>
                  <Badge variant={task.completed ? "secondary" : "outline"}>
                    {task.completed ? "Done" : "Pending"}
                  </Badge>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="empty-message">No tasks yet.</p>
        )}
        </CardContent>
      </Card>
    </section>
  );
}
