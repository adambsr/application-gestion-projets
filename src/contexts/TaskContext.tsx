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

// Each task belongs to a project. A null userId means it is unassigned.
export interface Task {
  id: number;
  title: string;
  completed: boolean;
  projectId: number;
  userId: number | null;
}

// Describes shared task data, asynchronous actions and global save status.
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

// The Provider supplies the context value for every component that uses tasks.
const TaskContext = createContext<TaskContextType | null>(null);

export function TaskProvider({ children }: { children: ReactNode }) {
  // Tasks depend on both projects and users to keep assignments valid.
  const { projects, projectLoadStatus } = useProjects();
  const { users, userLoadStatus } = useUsers();
  // Shared task state powers both the Tasks and Project Details pages.
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadStatus, setLoadStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");
  // Refs remember original API IDs and the next local ID without extra renders.
  // Original IDs receive PATCH and DELETE. New records are managed in Context.
  const apiTaskIds = useRef<number[]>([]);
  const nextTaskId = useRef(1);

  // isSaving and operationError are state so the UI can respond to an operation.
  // saving.current changes immediately, so runOperation can block a second action
  // before the state update re-renders the UI.
  const [isSaving, setIsSaving] = useState(false);
  const [operationError, setOperationError] = useState("");
  const saving = useRef(false);

  // Loading tasks requires both related lists. Propagate a user or project loading error.
  const taskLoadStatus =
    projectLoadStatus === "error" || userLoadStatus === "error"
      ? "error"
      : loadStatus;

  // Initial API data loading. Wait for users and projects, then preserve local changes
  // after the first successful load.
  useEffect(() => {
    if (
      projectLoadStatus !== "ready" ||
      userLoadStatus !== "ready" ||
      loadStatus !== "loading"
    ) {
      return;
    }
    // Ignore results from a request if React cleans up this effect first.
    let active = true;

    getTasks()
      .then((data) => {
        if (!active) return;

        // The mock API has no projectId, so we map each pair of todos to a project.
        // Todos 1-2 belong to project 1, 3-4 to project 2, and 5-6 to project 3.
        const initialTasks: Task[] = [];
        for (const todo of data) {
          const project = projects.find(
            (project) => project.id === Math.ceil(todo.id / 2),
          );
          if (!project) continue;

          // Keep the original assignee only if that user belongs to the mapped project.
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

    // Cleanup prevents a stale request from replacing the shared task list.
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

    // Return success so forms know when to close. Catch errors for the global
    // message, then use finally to release the saving lock on either outcome.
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

  // Guard task operations until the initial data is ready.
  function checkTaskLoading() {
    if (taskLoadStatus !== "ready") {
      throw new Error("Tasks must finish loading first.");
    }
  }

  // Locate a task by its numeric ID before editing or deleting it.
  function getTask(taskId: number): Task {
    checkTaskLoading();
    const task = tasks.find((task) => task.id === taskId);
    if (!task) throw new Error("Task not found.");
    return task;
  }

  // Task creation. A task must belong to an existing project.
  async function addTask(title: string, projectId: number) {
    checkTaskLoading();
    if (!projects.some((project) => project.id === projectId)) {
      throw new Error("Project not found.");
    }

    const createdTask = await createTask(title, projectId);
    // Repeated POST responses may reuse an ID. Advance the local counter for unique tasks.
    const newId = Math.max(nextTaskId.current, createdTask.id);
    nextTaskId.current = newId + 1;

    // A new task starts pending and unassigned, with the project chosen in the form.
    const newTask: Task = {
      id: newId,
      title: createdTask.title,
      completed: false,
      projectId,
      userId: null,
    };
    setTasks((prevTasks) => [...prevTasks, newTask]);
  }

  // Task editing. PATCH only original API tasks, then update the local list.
  async function updateTask(taskId: number, title: string) {
    getTask(taskId);
    if (apiTaskIds.current.includes(taskId)) {
      await patchTask(taskId, { title });
    }
    // map and spread create a new array and copy the task with its updated title.
    setTasks((prevTasks) =>
      prevTasks.map((task) => (task.id === taskId ? { ...task, title } : task)),
    );
  }

  // Completion status. Reverse the current value to mark the task done or pending.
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

  // Task deletion. Only original API tasks need DELETE; filter removes the task locally.
  async function deleteTask(taskId: number) {
    getTask(taskId);
    if (apiTaskIds.current.includes(taskId)) {
      await deleteApiTask(taskId);
    }
    apiTaskIds.current = apiTaskIds.current.filter((id) => id !== taskId);
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== taskId));
  }

  // Relationship cleanup. Deleting a project also removes every task belonging to it.
  async function deleteProjectTasks(projectId: number) {
    checkTaskLoading();
    const projectTasks = tasks.filter((task) => task.projectId === projectId);
    const apiTasks = projectTasks.filter((task) =>
      apiTaskIds.current.includes(task.id),
    );

    // Wait for the independent simulated deletions before updating the task list.
    await Promise.all(apiTasks.map((task) => deleteApiTask(task.id)));

    apiTaskIds.current = apiTaskIds.current.filter(
      (id) => !projectTasks.some((task) => task.id === id),
    );
    setTasks((prevTasks) =>
      prevTasks.filter((task) => task.projectId !== projectId),
    );
  }

  // Task assignment. Allow an existing member of the task's project or null to unassign it.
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

  // Member removal. Clear only this user's assignments within the selected project.
  async function unassignMemberTasks(projectId: number, userId: number) {
    checkTaskLoading();
    const affectedTasks = tasks.filter(
      (task) => task.projectId === projectId && task.userId === userId,
    );
    // Send the PATCH requests for affected API tasks together before clearing assignments.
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

  // User deletion. Clear this user's assignments across every project.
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

  // Make the shared list, status and actions available to every page.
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

// Custom hook for reading TaskContext and checking that its Provider is present.
export function useTasks() {
  const context = useContext(TaskContext);

  if (!context) {
    throw new Error("useTasks must be used within a TaskProvider");
  }

  return context;
}
