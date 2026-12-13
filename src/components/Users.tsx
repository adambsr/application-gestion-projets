import { useEffect, useState } from "react";
import { getUsers, createUser, type User } from "../services/userService";

export function ListUsers() {
  const [users, setUsers] = useState<User[]>([]);

  // Form visibility
  const [showForm, setShowForm] = useState(false);

  // Controlled inputs
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  // Form validation
  const [showValidation, setShowValidation] = useState(false);

  // Retrieve users when the component mounts
  useEffect(() => {
    getUsers()
      .then((data) => {
        setUsers(data);
      })
      .catch((error) => {
        console.error(error);
      });
  }, []);

  // Handle user creation
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    // Validate form fields
    if (name.trim() === "" || email.trim() === "") {
      setShowValidation(true);
      return;
    }

    try {
      // Send POST request to the API
      const createdUser = await createUser({
        name: name.trim(),
        email: email.trim(),
      });

      console.log("Created User:", createdUser);

      // Update the users list
      setUsers((previousUsers) => [
        ...previousUsers,
        createdUser,
      ]);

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

      <button
        type="button"
        onClick={() => setShowForm(!showForm)}
      >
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