import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useProjects } from "./ProjectContext";
import { useUsers } from "./UserContext";
import {
  getTasks,
  createTask,
  updateTask as patchTask,
  deleteTask as deleteApiTask,
} from "../services/taskService";

export interface Task {
  id: number;
  title: string;
  completed: boolean;
  projectId: number;
  userId: number | null;
}

interface TaskContextType {
  tasks: Task[];
  taskLoadStatus: "loading" | "ready" | "error";
  addTask: (title: string, projectId: number) => Promise<void>;
  toggleTask: (taskId: number) => Promise<void>;
  updateTask: (taskId: number, title: string) => Promise<void>;
  deleteTask: (taskId: number) => Promise<void>;
  deleteProjectTasks: (projectId: number) => Promise<void>;
  assignTask: (taskId: number, userId: number | null) => Promise<void>;
  unassignMemberTasks: (projectId: number, userId: number) => Promise<void>;
  unassignUserTasks: (userId: number) => Promise<void>;
  isSaving: boolean;
  operationError: string;
  runOperation: (
    operation: () => Promise<void>,
    errorMessage: string,
  ) => Promise<boolean>;
}

const TaskContext = createContext<TaskContextType | null>(null);

export function TaskProvider({ children }: { children: ReactNode }) {
  const { projects, projectLoadStatus } = useProjects();
  const { users, userLoadStatus } = useUsers();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadStatus, setLoadStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");
  const apiTaskIds = useRef<number[]>([]);
  const nextTaskId = useRef(1);

  const [isSaving, setIsSaving] = useState(false);
  const [operationError, setOperationError] = useState("");
  const saving = useRef(false);

  const taskLoadStatus =
    projectLoadStatus === "error" || userLoadStatus === "error"
      ? "error"
      : loadStatus;

  useEffect(() => {
    if (
      projectLoadStatus !== "ready" ||
      userLoadStatus !== "ready" ||
      loadStatus !== "loading"
    ) {
      return;
    }
    let active = true;

    getTasks()
      .then((data) => {
        if (!active) return;

        // Todos 1-2 belong to project 1, 3-4 to project 2, and 5-6 to project 3.
        const initialTasks: Task[] = [];
        for (const todo of data) {
          const project = projects.find(
            (project) => project.id === Math.ceil(todo.id / 2),
          );
          if (!project) continue;

          const userId = todo.userId;
          const isMember =
            userId !== null &&
            project.memberIds.includes(userId) &&
            users.some((user) => user.id === userId);

          initialTasks.push({
            id: todo.id,
            title: todo.title,
            completed: todo.completed,
            projectId: project.id,
            userId: isMember ? userId : null,
          });
        }

        apiTaskIds.current = initialTasks.map((task) => task.id);
        nextTaskId.current = Math.max(0, ...apiTaskIds.current) + 1;
        setTasks(initialTasks);
        setLoadStatus("ready");
      })
      .catch((error) => {
        if (!active) return;
        console.error("Error loading tasks:", error);
        setLoadStatus("error");
      });

    return () => {
      active = false;
    };
  }, [projects, users, projectLoadStatus, userLoadStatus, loadStatus]);

  // A relationship operation can affect all three contexts. Keep controls
  // disabled until it finishes, even if the user navigates to another page.
  async function runOperation(
    operation: () => Promise<void>,
    errorMessage: string,
  ) {
    if (saving.current) return false;
    saving.current = true;
    setIsSaving(true);
    setOperationError("");

    try {
      await operation();
      return true;
    } catch (error) {
      console.error(errorMessage, error);
      setOperationError(errorMessage);
      return false;
    } finally {
      saving.current = false;
      setIsSaving(false);
    }
  }

  function checkTaskLoading() {
    if (taskLoadStatus !== "ready") {
      throw new Error("Tasks must finish loading first.");
    }
  }

  function getTask(taskId: number): Task {
    checkTaskLoading();
    const task = tasks.find((task) => task.id === taskId);
    if (!task) throw new Error("Task not found.");
    return task;
  }

  async function addTask(title: string, projectId: number) {
    checkTaskLoading();
    if (!projects.some((project) => project.id === projectId)) {
      throw new Error("Project not found.");
    }

    const createdTask = await createTask(title, projectId);
    const newId = Math.max(nextTaskId.current, createdTask.id);
    nextTaskId.current = newId + 1;

    const newTask: Task = {
      id: newId,
      title: createdTask.title,
      completed: false,
      projectId,
      userId: null,
    };
    setTasks((prevTasks) => [...prevTasks, newTask]);
  }

  async function updateTask(taskId: number, title: string) {
    getTask(taskId);
    if (apiTaskIds.current.includes(taskId)) {
      await patchTask(taskId, { title });
    }
    setTasks((prevTasks) =>
      prevTasks.map((task) => (task.id === taskId ? { ...task, title } : task)),
    );
  }

  async function toggleTask(taskId: number) {
    const task = getTask(taskId);
    const completed = !task.completed;
    if (apiTaskIds.current.includes(taskId)) {
      await patchTask(taskId, { completed });
    }
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === taskId ? { ...task, completed } : task,
      ),
    );
  }

  async function deleteTask(taskId: number) {
    getTask(taskId);
    if (apiTaskIds.current.includes(taskId)) {
      await deleteApiTask(taskId);
    }
    apiTaskIds.current = apiTaskIds.current.filter((id) => id !== taskId);
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== taskId));
  }

  async function deleteProjectTasks(projectId: number) {
    checkTaskLoading();
    const projectTasks = tasks.filter((task) => task.projectId === projectId);
    const apiTasks = projectTasks.filter((task) =>
      apiTaskIds.current.includes(task.id),
    );

    await Promise.all(apiTasks.map((task) => deleteApiTask(task.id)));

    apiTaskIds.current = apiTaskIds.current.filter(
      (id) => !projectTasks.some((task) => task.id === id),
    );
    setTasks((prevTasks) =>
      prevTasks.filter((task) => task.projectId !== projectId),
    );
  }

  async function assignTask(taskId: number, userId: number | null) {
    const task = getTask(taskId);
    const project = projects.find((project) => project.id === task.projectId);
    if (
      userId !== null &&
      (!project?.memberIds.includes(userId) ||
        !users.some((user) => user.id === userId))
    ) {
      throw new Error("Tasks can only be assigned to project members.");
    }
    if (apiTaskIds.current.includes(taskId)) {
      await patchTask(taskId, { userId });
    }
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === taskId ? { ...task, userId } : task,
      ),
    );
  }

  async function unassignMemberTasks(projectId: number, userId: number) {
    checkTaskLoading();
    const affectedTasks = tasks.filter(
      (task) => task.projectId === projectId && task.userId === userId,
    );
    await Promise.all(
      affectedTasks
        .filter((task) => apiTaskIds.current.includes(task.id))
        .map((task) => patchTask(task.id, { userId: null })),
    );
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.projectId === projectId && task.userId === userId
          ? { ...task, userId: null }
          : task,
      ),
    );
  }

  async function unassignUserTasks(userId: number) {
    checkTaskLoading();
    const affectedTasks = tasks.filter((task) => task.userId === userId);
    await Promise.all(
      affectedTasks
        .filter((task) => apiTaskIds.current.includes(task.id))
        .map((task) => patchTask(task.id, { userId: null })),
    );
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
        taskLoadStatus,
        addTask,
        updateTask,
        toggleTask,
        deleteTask,
        deleteProjectTasks,
        assignTask,
        unassignMemberTasks,
        unassignUserTasks,
        isSaving,
        operationError,
        runOperation,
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
