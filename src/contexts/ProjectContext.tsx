import { createContext, useContext, useState, type ReactNode } from "react";

interface Project {
  id: number;
  name: string;
  description: string;
  memberIds: number[];
}

const initProjects: Project[] = [
  {
    id: 1,
    name: "E-commerce Website",
    description: "Online shopping platform",
    memberIds: [],
  },
  {
    id: 2,
    name: "Mobile App",
    description: "Cross-platform mobile application",
    memberIds: [],
  },
  {
    id: 3,
    name: "Marketing Campaign",
    description: "Digital marketing campaign for product launch",
    memberIds: [],
  },
];

interface ProjectContextType {
  projects: Project[];
  assignUser: (projectId: number, userId: number) => void;
  removeUser: (projectId: number, userId: number) => void;
  removeUserFromAllProjects: (userId: number) => void;
  addProject: (name: string, description: string) => void;
  removeProject: (projectId: number) => void;
  updateProject: (projectId: number, name: string, description: string) => void;
}

const ProjectContext = createContext<ProjectContextType | null>(null);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>(initProjects);

  function assignUser(projectId: number, userId: number) {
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

  function removeUser(projectId: number, userId: number) {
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

  function removeUserFromAllProjects(userId: number) {
    setProjects((prevProjects) =>
      prevProjects.map((project) => ({
        ...project,
        memberIds: project.memberIds.filter((id) => id !== userId),
      })),
    );
  }

  function addProject(name: string, description: string) {
    setProjects((prevProjects) => {
      const newId =
        Math.max(0, ...prevProjects.map((project) => project.id)) + 1;

      const newProject: Project = {
        id: newId,
        name,
        description,
        memberIds: [],
      };

      return [...prevProjects, newProject];
    });
  }

  function removeProject(projectId: number) {
    setProjects((prevProjects) =>
      prevProjects.filter((project) => project.id !== projectId),
    );
  }

  function updateProject(projectId: number, name: string, description: string) {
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
