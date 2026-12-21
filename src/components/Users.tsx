import { useState } from "react";
import { useUsers } from "../contexts/UserContext";
import { useProjects } from "../contexts/ProjectContext";
import { useTasks } from "../contexts/TaskContext";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

export function ListUsers() {
  // Read shared user data and actions from Context. The page needs no direct API calls.
  const { users, addUser, editUser, removeUser, userLoadStatus } = useUsers();

  // Local form state. Inputs use value and onChange to stay in sync with React.
  // Required-field messages are shown after an invalid submission.
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [showValidation, setShowValidation] = useState(false);

  // Separate edit fields preserve unsaved changes. The ID identifies the row being edited.
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [showEditValidation, setShowEditValidation] = useState(false);

  // Related contexts provide cleanup actions and the shared saving status.
  const { removeUserFromAllProjects, projectLoadStatus } = useProjects();
  const { unassignUserTasks, taskLoadStatus, isSaving, runOperation } =
    useTasks();
  // Deletion is available once project and task relationships have loaded.
  const relationshipsReady =
    projectLoadStatus === "ready" && taskLoadStatus === "ready";

  // User creation. Prevent the browser's normal form reload and validate the inputs.
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    // trim prevents whitespace-only values from passing the required-field check.
    if (name.trim() === "" || email.trim() === "") {
      setShowValidation(true);
      return;
    }

    // runOperation manages saving and errors. Clear the form only after success.
    const success = await runOperation(
      () => addUser({ name: name.trim(), email: email.trim() }),
      "Could not create the user. Please try again.",
    );
    if (success) {
      setName("");
      setEmail("");
      setShowValidation(false);
      setShowForm(false);
    }
  }

  // User editing. Validate the form and save changes for the selected user ID.
  async function handleEditSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (editName.trim() === "" || editEmail.trim() === "") {
      setShowEditValidation(true);
      return;
    }

    if (editingUserId === null) {
      return;
    }

    const success = await runOperation(
      () =>
        editUser(editingUserId, {
          name: editName.trim(),
          email: editEmail.trim(),
        }),
      "Could not update the user. Please try again.",
    );
    if (success) {
      setEditingUserId(null);
      setShowEditValidation(false);
    }
  }

  // User deletion. Protect user 1, then let the nested cleanup callbacks remove
  // every project membership and affected task assignment before removing the user.
  async function handleDeleteUser(userId: number) {
    if (userId === 1) {
      return;
    }

    await runOperation(
      () =>
        removeUser(userId, () =>
          removeUserFromAllProjects(userId, () => unassignUserTasks(userId)),
        ),
      "Could not delete the user. Please try again.",
    );
  }

  return (
    <section className="page">
      <header className="page-header page-header-row">
        <div className="page-heading">
          <p className="eyebrow">Workspace</p>
          <h1>Users</h1>
          <p className="muted-text">
            Manage the people who can work on your projects.
          </p>
        </div>

        <Button
          type="button"
          disabled={isSaving || userLoadStatus !== "ready"}
          onClick={() => setShowForm(!showForm)}
          variant={showForm ? "outline" : "default"}
        >
          {showForm ? "Cancel" : "Add user"}
        </Button>
      </header>

      {/* The creation form is rendered only while it is open. */}
      {showForm && (
        <form onSubmit={handleSubmit} className="panel form-panel">
          <div className="page-heading">
            <h2>Add a team member</h2>
            <p className="muted-text">
              Enter a name and email address to add someone to the workspace.
            </p>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                type="text"
                autoComplete="name"
                value={name}
                disabled={isSaving}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={showValidation && name.trim() === ""}
              />
              {showValidation && name.trim() === "" && (
                <p className="field-error">Name is required.</p>
              )}
            </div>

            <div className="form-field">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                disabled={isSaving}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={showValidation && email.trim() === ""}
              />
              {showValidation && email.trim() === "" && (
                <p className="field-error">Email is required.</p>
              )}
            </div>
          </div>

          <div className="form-actions">
            <Button type="submit" disabled={isSaving}>
              Create user
            </Button>
          </div>
        </form>
      )}

      {userLoadStatus === "ready" && !relationshipsReady && (
        <p className="muted-text">
          {taskLoadStatus === "error"
            ? "Could not load projects or tasks. Refresh the page to enable user deletion."
            : "Loading projects and tasks. User deletion will be available shortly."}
        </p>
      )}

      <Card className="list-panel">
        <CardHeader className="panel-heading">
          <CardTitle>Team members</CardTitle>
          <Badge>{users.length} total</Badge>
        </CardHeader>
        <CardContent className="list-content">

        {/* Show loading, error, empty or populated list depending on shared state. */}
        {userLoadStatus === "loading" ? (
          <p className="empty-message">Loading users...</p>
        ) : userLoadStatus === "error" ? (
          <p className="empty-message">
            Could not load users. Please refresh the page to try again.
          </p>
        ) : users.length ? (
          <ul>
            {/* map creates one row per user. The user ID is its stable React key. */}
            {users.map((user) => (
              <li key={user.id} className="list-row">
                {/* Only the selected row becomes an edit form. */}
                {editingUserId === user.id ? (
                  <form onSubmit={handleEditSubmit} className="form-panel">
                    <div className="form-field">
                      <Label htmlFor={`edit-user-name-${user.id}`}>Name</Label>
                      <Input
                        id={`edit-user-name-${user.id}`}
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
                      <Label htmlFor={`edit-user-email-${user.id}`}>
                        Email
                      </Label>
                      <Input
                        id={`edit-user-email-${user.id}`}
                        type="email"
                        value={editEmail}
                        disabled={isSaving}
                        onChange={(e) => setEditEmail(e.target.value)}
                      />
                      {showEditValidation && editEmail.trim() === "" && (
                        <p className="field-error">Email is required.</p>
                      )}
                    </div>

                    <Button type="submit" size="sm" disabled={isSaving}>
                      Save
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={isSaving}
                      onClick={() => setEditingUserId(null)}
                    >
                      Cancel
                    </Button>
                  </form>
                ) : (
                  <>
                    <span>{user.name}</span>
                    <span className="muted-text">{user.email}</span>

                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={isSaving}
                      onClick={() => {
                        // Copy the saved values so the user can edit them before saving.
                        setEditingUserId(user.id);
                        setEditName(user.name);
                        setEditEmail(user.email);
                        setShowEditValidation(false);
                      }}
                    >
                      Edit
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      disabled={isSaving || !relationshipsReady || user.id === 1}
                      onClick={() => handleDeleteUser(user.id)}
                    >
                      Delete
                    </Button>
                  </>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-message">
            No users yet. Add a team member to get started.
          </p>
        )}
        </CardContent>
      </Card>
    </section>
  );
}
