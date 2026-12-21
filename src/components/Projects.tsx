import { useState } from "react";
import { useUsers } from "../contexts/UserContext";
import { useProjects } from "../contexts/ProjectContext";
import { useTasks } from "../contexts/TaskContext";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Link } from "react-router-dom";

export function ListProjects() {
  // Local controlled form state keeps input values, form visibility and validation together.
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [showValidation, setShowValidation] = useState(false);

  // Separate edit fields hold unsaved values for the project selected by ID.
  const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [showEditValidation, setShowEditValidation] = useState(false);

  // Shared Context data and actions for projects, members and related tasks.
  const {
    projects,
    assignUser,
    removeUser,
    addProject,
    removeProject,
    updateProject,
    projectLoadStatus,
  } = useProjects();

  const { users, userLoadStatus } = useUsers();
  const {
    unassignMemberTasks,
    deleteProjectTasks,
    taskLoadStatus,
    isSaving,
    runOperation,
  } = useTasks();

  // Remember which project's member selection panel is open.
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(
    null,
  );

  // Wait for initial data before rendering project controls. All hooks run before these returns.
  if (projectLoadStatus === "loading") {
    return <p className="empty-message">Loading projects...</p>;
  }
  if (projectLoadStatus === "error") {
    return (
      <p className="empty-message">
        Could not load projects. Please refresh the page to try again.
      </p>
    );
  }

  // Member changes and project deletion need both users and tasks to be available.
  const relationshipsReady =
    taskLoadStatus === "ready" && userLoadStatus === "ready";

  // Project creation. Prevent page reload and reject empty or whitespace-only input.
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (name.trim() === "" || description.trim() === "") {
      setShowValidation(true);
      return;
    }

    // Keep the form values on failure and close it only after the operation succeeds.
    const success = await runOperation(
      () => addProject(name.trim(), description.trim()),
      "Could not create the project. Please try again.",
    );
    if (success) {
      setName("");
      setDescription("");
      setShowValidation(false);
      setShowForm(false);
    }
  }

  // Project editing. Apply validated changes to the project currently being edited.
  async function handleEditSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (editName.trim() === "" || editDescription.trim() === "") {
      setShowEditValidation(true);
      return;
    }

    if (editingProjectId === null) {
      return;
    }

    const success = await runOperation(
      () =>
        updateProject(editingProjectId, editName.trim(), editDescription.trim()),
      "Could not update the project. Please try again.",
    );
    if (success) {
      setEditingProjectId(null);
      setShowEditValidation(false);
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

      <Button
        type="button"
        disabled={isSaving}
        onClick={() => setShowForm(!showForm)}
      >
        {showForm ? "Cancel" : "Add project"}
      </Button>

      {/* The add form is shown only while it is open. */}
      {showForm && (
        <form onSubmit={handleSubmit} className="panel form-panel">
          <h2>Add a project</h2>

          <div className="form-field">
            <Label htmlFor="project-name">Name</Label>
            <Input
              id="project-name"
              type="text"
              value={name}
              disabled={isSaving}
              onChange={(e) => setName(e.target.value)}
            />
            {showValidation && name.trim() === "" && (
              <p className="field-error">Name is required.</p>
            )}
          </div>

          <div className="form-field">
            <Label htmlFor="project-description">Description</Label>
            <Input
              id="project-description"
              type="text"
              value={description}
              disabled={isSaving}
              onChange={(e) => setDescription(e.target.value)}
            />
            {showValidation && description.trim() === "" && (
              <p className="field-error">Description is required.</p>
            )}
          </div>

          <Button type="submit" disabled={isSaving}>
            Create project
          </Button>
        </form>
      )}

      <p className="available-users muted-text">
        {userLoadStatus === "loading"
          ? "Loading users..."
          : userLoadStatus === "error"
            ? "Could not load users."
            : `${users.length} available ${users.length === 1 ? "user" : "users"}`}
      </p>
      {taskLoadStatus === "loading" && (
        <p className="muted-text">
          Loading tasks. Member changes and project deletion will be available shortly.
        </p>
      )}
      {taskLoadStatus === "error" && (
        <p className="field-error">
          Could not load tasks or users. Refresh the page to enable member changes and project deletion.
        </p>
      )}
      {projects.length === 0 && (
        <p className="empty-message">No projects yet.</p>
      )}

      {/* Render each project from shared state using its ID as the React key. */}
      <div className="project-grid">
        {projects.map((project) => (
          <Card key={project.id} className="project-card">
            <CardHeader>
              <CardTitle>{project.name}</CardTitle>
              <CardDescription>{project.description}</CardDescription>
            </CardHeader>
            <CardContent className="project-card-content">
            {/* Link changes the route without reloading the app or its providers. */}
            <Link to={`/projects/${project.id}`}>View details</Link>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSaving}
              onClick={() => {
                // Copy the saved project values into the edit form.
                setEditingProjectId(project.id);
                setEditName(project.name);
                setEditDescription(project.description);
                setShowEditValidation(false);
              }}
            >
              Edit project
            </Button>

            {/* Only the selected project displays its edit form. */}
            {editingProjectId === project.id && (
              <form onSubmit={handleEditSubmit} className="panel form-panel">
                <h3>Edit project</h3>

                <div className="form-field">
                  <Label htmlFor={`edit-name-${project.id}`}>Name</Label>
                  <Input
                    id={`edit-name-${project.id}`}
                    type="text"
                    value={editName}
                    disabled={isSaving}
                    onChange={(e) => setEditName(e.target.value)}
                  />
                  {showEditValidation && editName.trim() === "" && (
                    <p className="field-error">Name is required.</p>
                  )}
                </div>

                <div className="form-field">
                  <Label htmlFor={`edit-description-${project.id}`}>
                    Description
                  </Label>
                  <Input
                    id={`edit-description-${project.id}`}
                    type="text"
                    value={editDescription}
                    disabled={isSaving}
                    onChange={(e) => setEditDescription(e.target.value)}
                  />
                  {showEditValidation && editDescription.trim() === "" && (
                    <p className="field-error">Description is required.</p>
                  )}
                </div>

                <Button type="submit" disabled={isSaving}>
                  Save changes
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  disabled={isSaving}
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
              disabled={isSaving || !relationshipsReady}
              onClick={async () => {
                await runOperation(
                  // The cleanup removes this project's tasks before removing the project from Context.
                  () =>
                    removeProject(project.id, () => deleteProjectTasks(project.id)),
                  "Could not delete the project. Please try again.",
                );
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
                  {/* Resolve member IDs to user records so we can show names and emails. */}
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
                          disabled={isSaving || !relationshipsReady}
                          onClick={async () => {
                            // Removing a member also unassigns their tasks in this project.
                            await runOperation(
                              () =>
                                removeUser(project.id, user.id, () =>
                                  unassignMemberTasks(project.id, user.id),
                                ),
                              "Could not remove the member. Please try again.",
                            );
                          }}
                        >
                          Remove
                        </Button>
                      </li>
                    ))}
                </ul>
              )}
            </div>
            </CardContent>

            <CardFooter className="project-card-footer">
              <Badge variant="secondary">
                {project.memberIds.length} {project.memberIds.length === 1 ? "member" : "members"}
              </Badge>

              {/* This button opens or closes the user selection panel */}
              <Button
                type="button"
                variant={
                  selectedProjectId === project.id ? "outline" : "secondary"
                }
                size="sm"
                disabled={isSaving || !relationshipsReady}
                onClick={() =>
                  setSelectedProjectId(
                    selectedProjectId === project.id ? null : project.id,
                  )
                }
              >
                {selectedProjectId === project.id ? "Close" : "Assign user"}
              </Button>
            </CardFooter>

            {/* Display available users for the selected project */}
            {selectedProjectId === project.id && (
              <CardContent className="project-assignment-content">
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
                          onClick={async () => {
                            // Context prevents duplicate memberships. Close the panel on success.
                            const success = await runOperation(
                              () => assignUser(project.id, user.id),
                              "Could not assign the user. Please try again.",
                            );
                            if (success) setSelectedProjectId(null);
                          }}
                          disabled={
                            isSaving ||
                            !relationshipsReady ||
                            project.memberIds.includes(user.id)
                          }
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
              </CardContent>
            )}
          </Card>
        ))}
      </div>
    </section>
  );
}
