import { useState } from "react";
import { useUsers } from "../contexts/UserContext";
import { Button } from "./ui/button";

interface Project {
  id: number;
  name: string;
  description: string;
  memberIds: number[];
}

const initProjects: Project[] = [
  {
    id: 1,
    name: "E-commerce Website",
    description: "Online shopping platform",
    memberIds: [],
  },
  {
    id: 2,
    name: "Mobile App",
    description: "Cross-platform mobile application",
    memberIds: [],
  },
  {
    id: 3,
    name: "Marketing Campaign",
    description: "Digital marketing campaign for product launch",
    memberIds: [],
  },
];

export function ListProjects() {
  const [projects, setProjects] = useState<Project[]>(initProjects);
  const { users } = useUsers();

  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(
    null,
  );

  // Associate a user with a project
  function assignUser(projectId: number, userId: number) {
    setProjects((prevProjects) =>
      prevProjects.map((project) =>
        project.id === projectId && !project.memberIds.includes(userId)
          ? {
              ...project,
              memberIds: [...project.memberIds, userId],
            }
          : project,
      ),
    );

    // Close the selection panel
    setSelectedProjectId(null);
  }

  return (
    <section className="page">
      <header className="page-header">
        <p className="eyebrow">Workspace</p>
        <h1>Projects</h1>
        <p className="muted-text">
          Organize work and connect the right people to each project.
        </p>
      </header>

      <p className="available-users muted-text">
        {users.length} available {users.length === 1 ? "user" : "users"}
      </p>

      <div className="project-grid">
        {projects.map((project) => (
          <article key={project.id} className="panel project-card">
            <div className="page-heading">
              <h2>{project.name}</h2>
              <p className="muted-text">{project.description}</p>
            </div>

            {/* Display assigned members */}
            <div>
              <h3>Assigned members</h3>

              {project.memberIds.length === 0 ? (
                <p className="muted-text">No members assigned yet.</p>
              ) : (
                <ul className="assign-list">
                  {users
                    .filter((user) => project.memberIds.includes(user.id))
                    .map((user) => (
                      <li key={user.id} className="assign-row">
                        <div className="assign-user">
                          <span>{user.name}</span>
                          <span className="muted-text">{user.email}</span>
                        </div>
                      </li>
                    ))}
                </ul>
              )}
            </div>

            <div className="project-card-footer">
              <span className="muted-text">
                {project.memberIds.length}{" "}
                {project.memberIds.length === 1 ? "member" : "members"}
              </span>

              <Button
                type="button"
                variant={
                  selectedProjectId === project.id ? "outline" : "secondary"
                }
                size="sm"
                onClick={() =>
                  setSelectedProjectId(
                    selectedProjectId === project.id ? null : project.id,
                  )
                }
              >
                {selectedProjectId === project.id ? "Close" : "Assign user"}
              </Button>
            </div>

            {/* Display available users */}
            {selectedProjectId === project.id && (
              <div className="assign-panel">
                <h3>Select a user</h3>

                {users.length ? (
                  <ul className="assign-list">
                    {users.map((user) => (
                      <li key={user.id} className="assign-row">
                        <div className="assign-user">
                          <span>{user.name}</span>
                          <span className="muted-text">{user.email}</span>
                        </div>

                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => assignUser(project.id, user.id)}
                          disabled={project.memberIds.includes(user.id)}
                        >
                          {project.memberIds.includes(user.id)
                            ? "Assigned"
                            : "Assign"}
                        </Button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted-text">No users available to assign.</p>
                )}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
