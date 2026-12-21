import { useState } from "react";
import { useUsers } from "../contexts/UserContext";
import { useProjects } from "../contexts/ProjectContext";
import { useTasks } from "../contexts/TaskContext";
import { Button } from "./ui/button";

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
  const [editError, setEditError] = useState("");

  const { removeUserFromAllProjects } = useProjects();
  const { unassignUserTasks } = useTasks();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (name.trim() === "" || email.trim() === "") {
      setShowValidation(true);
      return;
    }

    try {
      await addUser({ name: name.trim(), email: email.trim() });
      setName("");
      setEmail("");
      setShowValidation(false);
      setShowForm(false);
    } catch (error) {
      console.error("Error creating user:", error);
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

    try {
      setEditError("");

      await editUser(editingUserId, {
        name: editName.trim(),
        email: editEmail.trim(),
      });

      setEditingUserId(null);
      setShowEditValidation(false);
    } catch (error) {
      console.error("Error updating user:", error);
      setEditError("Could not update the user. Please try again.");
    }
  }

  async function handleDeleteUser(userId: number) {
    if (userId === 1) {
      return;
    }

    try {
      await removeUser(userId);

      removeUserFromAllProjects(userId);
      unassignUserTasks(userId);
    } catch (error) {
      console.error("Error deleting user:", error);
    }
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
          disabled={userLoadStatus !== "ready"}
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
              <label htmlFor="name">Name</label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={showValidation && name.trim() === ""}
              />
              {showValidation && name.trim() === "" && (
                <p className="field-error">Name is required.</p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={showValidation && email.trim() === ""}
              />
              {showValidation && email.trim() === "" && (
                <p className="field-error">Email is required.</p>
              )}
            </div>
          </div>

          <div className="form-actions">
            <Button type="submit">Create user</Button>
          </div>
        </form>
      )}

      <div className="panel list-panel">
        <div className="panel-heading">
          <h2>Team members</h2>
          <span className="count-badge">{users.length} total</span>
        </div>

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
                      <label htmlFor={`edit-user-name-${user.id}`}>Name</label>
                      <input
                        id={`edit-user-name-${user.id}`}
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                      />
                      {showEditValidation && editName.trim() === "" && (
                        <p className="field-error">Name is required.</p>
                      )}
                    </div>

                    <div className="form-field">
                      <label htmlFor={`edit-user-email-${user.id}`}>
                        Email
                      </label>
                      <input
                        id={`edit-user-email-${user.id}`}
                        type="email"
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                      />
                      {showEditValidation && editEmail.trim() === "" && (
                        <p className="field-error">Email is required.</p>
                      )}
                    </div>

                    {editError && <p className="field-error">{editError}</p>}

                    <Button type="submit" size="sm">
                      Save
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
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
                      onClick={() => {
                        setEditingUserId(user.id);
                        setEditName(user.name);
                        setEditEmail(user.email);
                        setShowEditValidation(false);
                        setEditError("");
                      }}
                    >
                      Edit
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      disabled={user.id === 1}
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
      </div>
    </section>
  );
}
