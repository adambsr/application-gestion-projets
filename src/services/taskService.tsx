import type { Task } from "../contexts/TaskContext";

interface TodoResponse {
  id: number;
  title: string;
  completed: boolean;
  userId: number | null;
}

const BASE_URL = "https://jsonplaceholder.typicode.com";

export const getTasks = async (): Promise<TodoResponse[]> => {
  const response = await fetch(`${BASE_URL}/todos?_limit=6`);
  if (!response.ok) {
    throw new Error("Failed to retrieve tasks");
  }
  return response.json();
};

export const createTask = async (
  title: string,
  projectId: number,
): Promise<TodoResponse> => {
  const response = await fetch(`${BASE_URL}/todos`, {
    method: "POST",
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

export const deleteTask = async (taskId: number): Promise<void> => {
  const response = await fetch(`${BASE_URL}/todos/${taskId}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error("Failed to delete task");
  }
};
