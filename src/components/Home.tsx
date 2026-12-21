import { useProjects } from "../contexts/ProjectContext";

export function Home() {
  const { projects, projectLoadStatus } = useProjects();

  // Static connected user for this exercise
  const connectedUserId = 1;

  const myProjects = projects.filter((project) =>
    project.memberIds.includes(connectedUserId),
  );

  return (
    <section className="page">
      <header className="page-header">
        <h1>My projects</h1>
        <p className="muted-text">Projects assigned to the connected user.</p>
      </header>

      {projectLoadStatus === "loading" ? (
        <p className="empty-message">Loading projects...</p>
      ) : projectLoadStatus === "error" ? (
        <p className="empty-message">
          Could not load projects. Please refresh the page to try again.
        </p>
      ) : myProjects.length === 0 ? (
        <p>No projects assigned yet.</p>
      ) : (
        <ul>
          {myProjects.map((project) => (
            <li key={project.id}>
              <strong>{project.name}</strong> — {project.description}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
