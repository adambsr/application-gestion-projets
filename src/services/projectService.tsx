interface ProjectResponse {
  id: number;
  title: string;
  body: string;
  userId?: number;
}

interface ProjectChanges {
  title?: string;
  body?: string;
  memberIds?: number[];
}

const BASE_URL = "https://jsonplaceholder.typicode.com";

export const createProject = async (
  name: string,
  description: string,
): Promise<ProjectResponse> => {
  const response = await fetch(`${BASE_URL}/posts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: name,
      body: description,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to create project");
  }

  return response.json();
};

export const getProjects = async () => {
  const response = await fetch(`${BASE_URL}/posts?_limit=3`);

  if (!response.ok) {
    throw new Error("Failed to retrieve projects");
  }

  const data: ProjectResponse[] = await response.json();

  return data.map((post) => ({
    id: post.id,
    name: post.title,
    description: post.body,
    memberIds: post.userId ? [post.userId] : [],
  }));
};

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

export const deleteProject = async (projectId: number): Promise<void> => {
  const response = await fetch(`${BASE_URL}/posts/${projectId}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error("Failed to delete project");
  }
};
