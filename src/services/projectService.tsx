// JSONPlaceholder has no project resource, so this service uses /posts to represent projects.
// ProjectResponse describes the post fields we use from the API.
interface ProjectResponse {
  id: number;
  title: string;
  body: string;
  userId?: number;
}

// PATCH can send any subset of these fields, including our custom memberIds list.
interface ProjectChanges {
  title?: string;
  body?: string;
  memberIds?: number[];
}

// Common mock API address. Writes are simulated and Context keeps the changes locally.
const BASE_URL = "https://jsonplaceholder.typicode.com";

// POST represents project creation. Send the name and description as a post's title and body.
export const createProject = async (
  name: string,
  description: string,
): Promise<ProjectResponse> => {
  const response = await fetch(`${BASE_URL}/posts`, {
    method: "POST",
    // Content-Type declares the JSON format and JSON.stringify prepares the request body.
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: name,
      body: description,
    }),
  });

  // await waits for the response. Checking response.ok catches unsuccessful HTTP statuses.
  if (!response.ok) {
    throw new Error("Failed to create project");
  }

  return response.json();
};

// GET retrieves three posts to keep the initial project list small.
export const getProjects = async () => {
  const response = await fetch(`${BASE_URL}/posts?_limit=3`);

  if (!response.ok) {
    throw new Error("Failed to retrieve projects");
  }

  const data: ProjectResponse[] = await response.json();

  // Adapt post fields to the project model. The original author becomes its first member.
  return data.map((post) => ({
    id: post.id,
    name: post.title,
    description: post.body,
    memberIds: post.userId ? [post.userId] : [],
  }));
};

// PATCH simulates editing the supplied fields of an existing project.
export const updateProject = async (
  projectId: number,
  changes: ProjectChanges,
): Promise<void> => {
  const response = await fetch(`${BASE_URL}/posts/${projectId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(changes),
  });
  if (!response.ok) {
    throw new Error("Failed to update project");
  }
};

// DELETE simulates removing a post. The Context handles related task cleanup.
export const deleteProject = async (projectId: number): Promise<void> => {
  const response = await fetch(`${BASE_URL}/posts/${projectId}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error("Failed to delete project");
  }
};
