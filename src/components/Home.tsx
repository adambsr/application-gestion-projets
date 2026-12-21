import { Link } from "react-router-dom";
import { useProjects } from "../contexts/ProjectContext";
import { Badge } from "./ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";

export function Home() {
  // Read shared projects so the Home page reflects membership changes immediately.
  const { projects, projectLoadStatus } = useProjects();
  // The app simulates a connected user with the fixed ID 1.
  const connectedUserId = 1;
  // Show only projects whose memberIds include the connected user.
  const myProjects = projects.filter((project) =>
    project.memberIds.includes(connectedUserId),
  );

  return (
    <section className="home-projects">
      <header className="page-header">
        <h2>My projects</h2>
        <p className="muted-text">Projects assigned to the connected user.</p>
      </header>
      {/* Choose the appropriate view based on loading status and the filtered projects. */}
      {projectLoadStatus === "loading" ? (
        <p className="empty-message">Loading projects...</p>
      ) : projectLoadStatus === "error" ? (
        <p className="empty-message">Could not load projects. Please refresh the page to try again.</p>
      ) : myProjects.length === 0 ? (
        <p className="empty-message">No projects assigned yet.</p>
      ) : (
        <div className="project-grid">
          {/* Each project card links to its details using its numeric ID in the URL. */}
          {myProjects.map((project) => (
            <Card key={project.id}>
              <CardHeader>
                <CardTitle>{project.name}</CardTitle>
                <CardDescription>{project.description}</CardDescription>
              </CardHeader>
              <CardContent className="home-project-meta">
                <Badge variant="secondary">{project.memberIds.length} members</Badge>
                <Link to={`/projects/${project.id}`}>Open project</Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
