import type { Task } from "../contexts/TaskContext";

// This service uses /todos because todos already have a title and completion status.
// TodoResponse describes the API fields. TaskContext supplies the missing projectId.
interface TodoResponse {
  id: number;
  title: string;
  completed: boolean;
  userId: number | null;
}

// Common mock API address. POST, PATCH and DELETE simulate writes without persisting them.
const BASE_URL = "https://jsonplaceholder.typicode.com";

// GET loads six initial todos. async/await waits for the response before reading it.
export const getTasks = async (): Promise<TodoResponse[]> => {
  const response = await fetch(`${BASE_URL}/todos?_limit=6`);
  // Check the HTTP status so a failed request is reported to Context.
  if (!response.ok) {
    throw new Error("Failed to retrieve tasks");
  }
  return response.json();
};

// POST simulates creating a pending, unassigned task for the selected project.
export const createTask = async (
  title: string,
  projectId: number,
): Promise<TodoResponse> => {
  const response = await fetch(`${BASE_URL}/todos`, {
    method: "POST",
    // Send the object as JSON text and tell the API its format through Content-Type.
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ title, projectId, completed: false, userId: null }),
  });
  if (!response.ok) {
    throw new Error("Failed to create task");
  }
  return response.json();
};

// PATCH edits selected task fields. Partial<Pick<...>> allows any combination
// of title, completed and userId in the request.
export const updateTask = async (
  taskId: number,
  changes: Partial<Pick<Task, "title" | "completed" | "userId">>,
): Promise<void> => {
  const response = await fetch(`${BASE_URL}/todos/${taskId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(changes),
  });
  if (!response.ok) {
    throw new Error("Failed to update task");
  }
};

// DELETE simulates removing a single todo by ID.
export const deleteTask = async (taskId: number): Promise<void> => {
  const response = await fetch(`${BASE_URL}/todos/${taskId}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error("Failed to delete task");
  }
};
