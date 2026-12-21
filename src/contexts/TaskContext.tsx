import { createContext, useContext, useState, type ReactNode } from "react";

export interface Task {
  id: number;
  title: string;
  completed: boolean;
  projectId: number;
  userId: number | null;
}

interface TaskContextType {
  tasks: Task[];
  addTask: (title: string, projectId: number) => void;
  toggleTask: (taskId: number) => void;
  updateTask: (taskId: number, title: string) => void;
  deleteTask: (taskId: number) => void;
  deleteProjectTasks: (projectId: number) => void;
  assignTask: (taskId: number, userId: number | null) => void;
  unassignMemberTasks: (projectId: number, userId: number) => void;
  unassignUserTasks: (userId: number) => void;
}

const TaskContext = createContext<TaskContextType | null>(null);

export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);

  function addTask(title: string, projectId: number) {
    setTasks((prevTasks) => {
      const newId = Math.max(0, ...prevTasks.map((task) => task.id)) + 1;

      const newTask: Task = {
        id: newId,
        title,
        completed: false,
        projectId,
        userId: null,
      };

      return [...prevTasks, newTask];
    });
  }

  function updateTask(taskId: number, title: string) {
    setTasks((prevTasks) =>
      prevTasks.map((task) => (task.id === taskId ? { ...task, title } : task)),
    );
  }

  function toggleTask(taskId: number) {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task,
      ),
    );
  }

  function deleteTask(taskId: number) {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== taskId));
  }

  function deleteProjectTasks(projectId: number) {
    setTasks((prevTasks) =>
      prevTasks.filter((task) => task.projectId !== projectId),
    );
  }

  function assignTask(taskId: number, userId: number | null) {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === taskId ? { ...task, userId } : task,
      ),
    );
  }

  function unassignMemberTasks(projectId: number, userId: number) {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.projectId === projectId && task.userId === userId
          ? { ...task, userId: null }
          : task,
      ),
    );
  }

  function unassignUserTasks(userId: number) {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.userId === userId ? { ...task, userId: null } : task,
      ),
    );
  }

  return (
    <TaskContext.Provider
      value={{
        tasks,
        addTask,
        updateTask,
        toggleTask,
        deleteTask,
        deleteProjectTasks,
        assignTask,
        unassignMemberTasks,
        unassignUserTasks,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TaskContext);

  if (!context) {
    throw new Error("useTasks must be used within a TaskProvider");
  }

  return context;
}
