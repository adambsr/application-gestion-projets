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
  const { projects, projectLoadStatus } = useProjects();
  const connectedUserId = 1;
  const myProjects = projects.filter((project) =>
    project.memberIds.includes(connectedUserId),
  );

  return (
    <section className="home-projects">
      <header className="page-header">
        <h2>My projects</h2>
        <p className="muted-text">Projects assigned to the connected user.</p>
      </header>
      {projectLoadStatus === "loading" ? (
        <p className="empty-message">Loading projects...</p>
      ) : projectLoadStatus === "error" ? (
        <p className="empty-message">Could not load projects. Please refresh the page to try again.</p>
      ) : myProjects.length === 0 ? (
        <p className="empty-message">No projects assigned yet.</p>
      ) : (
        <div className="project-grid">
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
