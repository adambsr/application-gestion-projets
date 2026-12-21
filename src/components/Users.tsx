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
  const { users, addUser, editUser, removeUser, userLoadStatus } = useUsers();

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [showValidation, setShowValidation] = useState(false);

  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [showEditValidation, setShowEditValidation] = useState(false);

  const { removeUserFromAllProjects, projectLoadStatus } = useProjects();
  const { unassignUserTasks, taskLoadStatus, isSaving, runOperation } =
    useTasks();
  const relationshipsReady =
    projectLoadStatus === "ready" && taskLoadStatus === "ready";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (name.trim() === "" || email.trim() === "") {
      setShowValidation(true);
      return;
    }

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

        {userLoadStatus === "loading" ? (
          <p className="empty-message">Loading users...</p>
        ) : userLoadStatus === "error" ? (
          <p className="empty-message">
            Could not load users. Please refresh the page to try again.
          </p>
        ) : users.length ? (
          <ul>
            {users.map((user) => (
              <li key={user.id} className="list-row">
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
