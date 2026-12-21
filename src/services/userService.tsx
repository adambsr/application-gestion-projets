// This service handles user HTTP requests so UI components can work with Context.
// User describes the fields we read from the API and store in the application.
export interface User {
  id: number;
  name: string;
  email: string;
}

// Name and email are the fields sent when creating or updating a user.
export interface CreateUserData {
  name: string;
  email: string;
}

// All user requests use this common mock API address.
// JSONPlaceholder simulates writes without storing the changes permanently.
const BASE_URL = "https://jsonplaceholder.typicode.com";

// GET retrieves the initial user list. async/await lets us wait for the response.
export const getUsers = async (): Promise<User[]> => {
  const response = await fetch(`${BASE_URL}/users`);

  // fetch can resolve even for HTTP errors. Throw an error so Context can handle it.
  if (!response.ok) {
    throw new Error("Failed to retrieve users");
  }

  return response.json();
};

// POST simulates user creation and returns the created user, including an ID.
export const createUser = async (user: CreateUserData): Promise<User> => {
  const response = await fetch(`${BASE_URL}/users`, {
    method: "POST",
    // Content-Type identifies the data format. JSON.stringify converts the object to JSON text.
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(user),
  });

  if (!response.ok) {
    throw new Error("Failed to create user");
  }

  return response.json();
};

// PATCH sends updated user fields to the record identified by userId.
export const updateUser = async (
  userId: number,
  user: CreateUserData,
): Promise<User> => {
  const response = await fetch(`${BASE_URL}/users/${userId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(user),
  });

  if (!response.ok) {
    throw new Error("Failed to update user");
  }

  return response.json();
};

// DELETE targets one user. The caller only needs to know if the request succeeds.
export const deleteUser = async (userId: number): Promise<void> => {
  const response = await fetch(`${BASE_URL}/users/${userId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete user");
  }
};
