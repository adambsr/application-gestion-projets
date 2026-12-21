import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import {
  createProject,
  getProjects,
  updateProject as patchProject,
  deleteProject,
} from "../services/projectService";
import { useUsers } from "./UserContext";

// A project stores member IDs so user names and emails can stay in UserContext.
interface Project {
  id: number;
  name: string;
  description: string;
  memberIds: number[];
}

// Describes the project data and asynchronous actions shared with components.
interface ProjectContextType {
  projects: Project[];
  assignUser: (projectId: number, userId: number) => Promise<void>;
  removeUser: (
    projectId: number,
    userId: number,
    cleanup: () => Promise<void>,
  ) => Promise<void>;
  removeUserFromAllProjects: (
    userId: number,
    cleanup: () => Promise<void>,
  ) => Promise<void>;
  addProject: (name: string, description: string) => Promise<void>;
  removeProject: (
    projectId: number,
    cleanup: () => Promise<void>,
  ) => Promise<void>;
  updateProject: (
    projectId: number,
    name: string,
    description: string,
  ) => Promise<void>;
  projectLoadStatus: "loading" | "ready" | "error";
}

// The Provider supplies the value. null helps detect a missing Provider.
const ProjectContext = createContext<ProjectContextType | null>(null);

export function ProjectProvider({ children }: { children: ReactNode }) {
  // Shared project list and user data used to validate membership.
  const [projects, setProjects] = useState<Project[]>([]);
  const { users, userLoadStatus } = useUsers();
  // Refs remember the original API IDs and next local ID without extra renders.
  // Only original records receive PATCH and DELETE because mock POSTs are not persisted.
  const apiProjectIds = useRef<number[]>([]);
  const nextProjectId = useRef(1);
  // The loading state distinguishes pending, successful and failed initial requests.
  const [projectLoadStatus, setProjectLoadStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");

  // Load projects from the API when the Provider mounts.
  useEffect(() => {
    // A late response from a cleaned-up effect must be ignored.
    let active = true;

    getProjects()
      .then((data) => {
        if (!active) return;

        apiProjectIds.current = data.map((project) => project.id);
        nextProjectId.current = Math.max(0, ...apiProjectIds.current) + 1;
        setProjects(data);
        setProjectLoadStatus("ready");
      })
      .catch((error) => {
        if (!active) return;

        console.error("Error loading projects:", error);
        setProjectLoadStatus("error");
      });

    // Cleanup marks this request inactive when React removes or restarts the effect.
    return () => {
      active = false;
    };
  }, []);

  // Find and validate a project before changing it.
  function getProject(projectId: number): Project {
    if (projectLoadStatus !== "ready") {
      throw new Error("Projects must finish loading first.");
    }
    const project = projects.find((project) => project.id === projectId);
    if (!project) {
      throw new Error("Project not found.");
    }
    return project;
  }

  // Project membership management. Verify the user exists before adding their ID.
  async function assignUser(projectId: number, userId: number) {
    const project = getProject(projectId);
    if (userLoadStatus !== "ready" || !users.some((user) => user.id === userId)) {
      throw new Error("User not found.");
    }
    // Skip users who already belong to the project to prevent duplicate memberships.
    if (project.memberIds.includes(userId)) return;

    const memberIds = [...project.memberIds, userId];
    if (apiProjectIds.current.includes(projectId)) {
      await patchProject(projectId, { memberIds });
    }

    // map and spread create an updated project and member list without mutating state.
    setProjects((prevProjects) =>
      prevProjects.map((project) =>
        project.id === projectId && !project.memberIds.includes(userId)
          ? {
              ...project,
              memberIds: [...project.memberIds, userId],
            }
          : project,
      ),
    );
  }

  // Remove one member. The cleanup callback unassigns that member's affected tasks.
  async function removeUser(
    projectId: number,
    userId: number,
    cleanup: () => Promise<void>,
  ) {
    const project = getProject(projectId);
    if (!project.memberIds.includes(userId)) return;
    const memberIds = project.memberIds.filter((id) => id !== userId);
    if (apiProjectIds.current.includes(projectId)) {
      await patchProject(projectId, { memberIds });
    }

    // Finish task cleanup before removing the membership from Context.
    await cleanup();
    setProjects((prevProjects) =>
      prevProjects.map((project) =>
        project.id === projectId
          ? {
              ...project,
              memberIds: project.memberIds.filter((id) => id !== userId),
            }
          : project,
      ),
    );
  }

  // When a user is deleted, remove their ID from every project's member list.
  async function removeUserFromAllProjects(
    userId: number,
    cleanup: () => Promise<void>,
  ) {
    if (projectLoadStatus !== "ready") {
      throw new Error("Projects must finish loading first.");
    }
    const affectedProjects = projects.filter(
      (project) =>
        project.memberIds.includes(userId) &&
        apiProjectIds.current.includes(project.id),
    );
    // Send independent simulated PATCH requests together and wait for all of them.
    // The Context changes only after these requests and the task cleanup succeed.
    await Promise.all(
      affectedProjects.map((project) =>
        patchProject(project.id, {
          memberIds: project.memberIds.filter((id) => id !== userId),
        }),
      ),
    );
    await cleanup();
    setProjects((prevProjects) =>
      prevProjects.map((project) => ({
        ...project,
        memberIds: project.memberIds.filter((id) => id !== userId),
      })),
    );
  }

  // Project creation. Add the new project after the API confirms the POST.
  async function addProject(name: string, description: string) {
    if (projectLoadStatus !== "ready") {
      throw new Error("Projects must finish loading first.");
    }
    const createdProject = await createProject(name, description);

    // JSONPlaceholder returns the same POST id on every creation.
    // The local counter gives each new project a unique ID.
    const newId = Math.max(nextProjectId.current, createdProject.id);
    nextProjectId.current = newId + 1;
    // Convert the API title and body to our project fields and start with no members.
    const newProject: Project = {
      id: newId,
      name: createdProject.title,
      description: createdProject.body,
      memberIds: [],
    };
    setProjects((prevProjects) => [...prevProjects, newProject]);
  }

  // Project deletion. The supplied cleanup removes its tasks before the project
  // is taken out of shared state, so tasks cannot reference a removed project.
  async function removeProject(projectId: number, cleanup: () => Promise<void>) {
    getProject(projectId);
    if (apiProjectIds.current.includes(projectId)) {
      await deleteProject(projectId);
    }
    await cleanup();
    apiProjectIds.current = apiProjectIds.current.filter((id) => id !== projectId);
    setProjects((prevProjects) =>
      prevProjects.filter((project) => project.id !== projectId),
    );
  }

  // Project editing. Convert our name and description to the API's title and body.
  async function updateProject(
    projectId: number,
    name: string,
    description: string,
  ) {
    getProject(projectId);
    if (apiProjectIds.current.includes(projectId)) {
      await patchProject(projectId, { title: name, body: description });
    }
    setProjects((prevProjects) =>
      prevProjects.map((project) =>
        project.id === projectId ? { ...project, name, description } : project,
      ),
    );
  }

  // Expose the project list, loading state and actions to the application.
  return (
    <ProjectContext.Provider
      value={{
        projects,
        assignUser,
        removeUser,
        removeUserFromAllProjects,
        addProject,
        removeProject,
        updateProject,
        projectLoadStatus,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

// Custom hook that reads ProjectContext and checks that the Provider exists.
export function useProjects() {
  const context = useContext(ProjectContext);

  if (!context) {
    throw new Error("useProjects must be used within a ProjectProvider");
  }

  return context;
}
