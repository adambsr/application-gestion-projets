import { useState } from "react";
import { useUsers } from "../contexts/UserContext";

export function ListUsers() {
  const { users, addUser } = useUsers();

  // Form visibility
  const [showForm, setShowForm] = useState(false);

  // Controlled inputs
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  // Form validation
  const [showValidation, setShowValidation] = useState(false);

  // Handle user creation
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    // Validate form fields
    if (name.trim() === "" || email.trim() === "") {
      setShowValidation(true);
      return;
    }

    try {
      await addUser({
        name: name.trim(),
        email: email.trim(),
      });

      // Reset form fields
      setName("");
      setEmail("");

      // Reset validation
      setShowValidation(false);

      // Hide the form
      setShowForm(false);
    } catch (error) {
      console.error("Error creating user:", error);
    }
  }

  return (
    <div>
      <h2>Users List</h2>

      <button type="button" onClick={() => setShowForm(!showForm)}>
        {showForm ? "Cancel" : "Add User"}
      </button>

      {showForm && (
        <form onSubmit={handleSubmit} style={{ marginTop: "16px" }}>
          <h3>Create a new user</h3>

          <div>
            <label htmlFor="name">Name:</label>

            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            {showValidation && name.trim() === "" && (
              <span style={{ color: "red", marginLeft: "8px" }}>
                Name is required!
              </span>
            )}
          </div>

          <div>
            <label htmlFor="email">Email:</label>

            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            {showValidation && email.trim() === "" && (
              <span style={{ color: "red", marginLeft: "8px" }}>
                Email is required!
              </span>
            )}
          </div>

          <button type="submit">Submit</button>
        </form>
      )}

      <ul>
        {users.map((user) => (
          <li key={user.id}>
            <strong>{user.name}</strong> — {user.email}
          </li>
        ))}
      </ul>
    </div>
  );
}
