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

interface Project {
  id: number;
  name: string;
  description: string;
  memberIds: number[];
}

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

const ProjectContext = createContext<ProjectContextType | null>(null);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const { users, userLoadStatus } = useUsers();
  const apiProjectIds = useRef<number[]>([]);
  const nextProjectId = useRef(1);
  const [projectLoadStatus, setProjectLoadStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");

  useEffect(() => {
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

    return () => {
      active = false;
    };
  }, []);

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

  async function assignUser(projectId: number, userId: number) {
    const project = getProject(projectId);
    if (userLoadStatus !== "ready" || !users.some((user) => user.id === userId)) {
      throw new Error("User not found.");
    }
    if (project.memberIds.includes(userId)) return;

    const memberIds = [...project.memberIds, userId];
    if (apiProjectIds.current.includes(projectId)) {
      await patchProject(projectId, { memberIds });
    }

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

  async function addProject(name: string, description: string) {
    if (projectLoadStatus !== "ready") {
      throw new Error("Projects must finish loading first.");
    }
    const createdProject = await createProject(name, description);

    // JSONPlaceholder returns the same POST id on every creation.
    const newId = Math.max(nextProjectId.current, createdProject.id);
    nextProjectId.current = newId + 1;
    const newProject: Project = {
      id: newId,
      name: createdProject.title,
      description: createdProject.body,
      memberIds: [],
    };
    setProjects((prevProjects) => [...prevProjects, newProject]);
  }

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

export function useProjects() {
  const context = useContext(ProjectContext);

  if (!context) {
    throw new Error("useProjects must be used within a ProjectProvider");
  }

  return context;
}
