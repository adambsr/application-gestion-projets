import { useState } from "react";
import { Button } from "./ui/button";
import { useUsers } from "../contexts/UserContext";

export function ListUsers() {
  const { users, addUser } = useUsers();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [showValidation, setShowValidation] = useState(false);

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

  return (
    <section className="page">
      <header className="page-header page-header-row">
        <div className="page-heading">
          <p className="eyebrow">Workspace</p>
          <h1>Users</h1>
          <p className="muted-text">Manage the people who can work on your projects.</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} variant={showForm ? "outline" : "default"}>
          {showForm ? "Cancel" : "Add user"}
        </Button>
      </header>

      {showForm && (
        <form onSubmit={handleSubmit} className="panel form-panel">
          <div className="page-heading">
            <h2>Add a team member</h2>
            <p className="muted-text">Enter a name and email address to add someone to the workspace.</p>
          </div>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="name">Name</label>
              <input id="name" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={showValidation && name.trim() === ""} />
              {showValidation && name.trim() === "" && <p className="field-error">Name is required.</p>}
            </div>
            <div className="form-field">
              <label htmlFor="email">Email</label>
              <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={showValidation && email.trim() === ""} />
              {showValidation && email.trim() === "" && <p className="field-error">Email is required.</p>}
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
        {users.length ? (
          <ul>
            {users.map((user) => (
              <li key={user.id} className="list-row">
                <span>{user.name}</span>
                <span className="muted-text">{user.email}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-message">No users yet. Add a team member to get started.</p>
        )}
      </div>
    </section>
  );
}
