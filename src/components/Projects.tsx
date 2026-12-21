import { useState } from "react";
import { useUsers } from "../contexts/UserContext";
import { useProjects } from "../contexts/ProjectContext";
import { useTasks } from "../contexts/TaskContext";
import { Button } from "./ui/button";
import { Link } from "react-router-dom";

export function ListProjects() {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [showValidation, setShowValidation] = useState(false);

  const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [showEditValidation, setShowEditValidation] = useState(false);

  const {
    projects,
    assignUser,
    removeUser,
    addProject,
    removeProject,
    updateProject,
  } = useProjects();

  const { users } = useUsers();
  const { unassignMemberTasks, deleteProjectTasks } = useTasks();

  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(
    null,
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (name.trim() === "" || description.trim() === "") {
      setShowValidation(true);
      return;
    }

    try {
      await addProject(name.trim(), description.trim());
      setName("");
      setDescription("");
      setShowValidation(false);
      setShowForm(false);
    } catch (error) {
      console.error("Error creating project:", error);
    }
  }

  function handleEditSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (editName.trim() === "" || editDescription.trim() === "") {
      setShowEditValidation(true);
      return;
    }

    if (editingProjectId === null) {
      return;
    }

    try {
      updateProject(editingProjectId, editName.trim(), editDescription.trim());

      setEditingProjectId(null);
      setShowEditValidation(false);
    } catch (error) {
      console.error("Error updating project:", error);
    }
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

      <Button type="button" onClick={() => setShowForm(!showForm)}>
        {showForm ? "Cancel" : "Add project"}
      </Button>

      {showForm && (
        <form onSubmit={handleSubmit} className="panel form-panel">
          <h2>Add a project</h2>

          <div className="form-field">
            <label htmlFor="project-name">Name</label>
            <input
              id="project-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {showValidation && name.trim() === "" && (
              <p className="field-error">Name is required.</p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="project-description">Description</label>
            <input
              id="project-description"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            {showValidation && description.trim() === "" && (
              <p className="field-error">Description is required.</p>
            )}
          </div>

          <Button type="submit">Create project</Button>
        </form>
      )}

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
            <Link to={`/projects/${project.id}`}>View details</Link>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setEditingProjectId(project.id);
                setEditName(project.name);
                setEditDescription(project.description);
                setShowEditValidation(false);
              }}
            >
              Edit project
            </Button>

            {editingProjectId === project.id && (
              <form onSubmit={handleEditSubmit} className="panel form-panel">
                <h3>Edit project</h3>

                <div className="form-field">
                  <label htmlFor={`edit-name-${project.id}`}>Name</label>
                  <input
                    id={`edit-name-${project.id}`}
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                  />
                  {showEditValidation && editName.trim() === "" && (
                    <p className="field-error">Name is required.</p>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor={`edit-description-${project.id}`}>
                    Description
                  </label>
                  <input
                    id={`edit-description-${project.id}`}
                    type="text"
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                  />
                  {showEditValidation && editDescription.trim() === "" && (
                    <p className="field-error">Description is required.</p>
                  )}
                </div>

                <Button type="submit">Save changes</Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditingProjectId(null);
                    setShowEditValidation(false);
                  }}
                >
                  Cancel
                </Button>
              </form>
            )}

            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => {
                deleteProjectTasks(project.id);
                removeProject(project.id);
              }}
            >
              Delete project
            </Button>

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

                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            removeUser(project.id, user.id);
                            unassignMemberTasks(project.id, user.id);
                          }}
                        >
                          Remove
                        </Button>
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

              {/* This button opens or closes the user selection panel */}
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

            {/* Display available users for the selected project */}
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

                        {/* This button assigns the selected user */}
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            assignUser(project.id, user.id);
                            setSelectedProjectId(null);
                          }}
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
