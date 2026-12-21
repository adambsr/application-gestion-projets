import { useState } from "react";
import { useParams } from "react-router-dom";
import { useProjects } from "../contexts/ProjectContext";
import { useUsers } from "../contexts/UserContext";
import { useTasks } from "../contexts/TaskContext";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

export function ProjectDetails() {
  // Read the id from the dynamic /projects/:id route.
  const { id } = useParams();
  // Read the shared projects, users and tasks so updates are visible on other pages.
  const { projects, projectLoadStatus } = useProjects();
  const { users, userLoadStatus } = useUsers();

  const {
    tasks,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
    assignTask,
    taskLoadStatus,
    isSaving,
    runOperation,
  } = useTasks();
  // Local controlled inputs and validation for new tasks and the selected task's edit form.
  const [taskTitle, setTaskTitle] = useState("");
  const [showTaskValidation, setShowTaskValidation] = useState(false);

  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [editTaskTitle, setEditTaskTitle] = useState("");
  const [showEditValidation, setShowEditValidation] = useState(false);

  // Wait for the project list before deciding whether the requested project exists.
  if (projectLoadStatus === "loading") {
    return <p className="empty-message">Loading projects...</p>;
  }
  if (projectLoadStatus === "error") {
    return (
      <p className="empty-message">
        Could not load projects. Please refresh the page to try again.
      </p>
    );
  }

  // Route parameters are strings. Convert id to match the numeric project IDs.
  const project = projects.find((project) => project.id === Number(id));
  if (!project) {
    return <p>Project not found.</p>;
  }

  // Task creation. Prevent page reload and reject a blank title before saving.
  async function handleAddTask(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (taskTitle.trim() === "") {
      setShowTaskValidation(true);
      return;
    }

    if (!project) return;

    // The selected project's ID links the new task to this project.
    // Clear the controlled input only after a successful save.
    const success = await runOperation(
      () => addTask(taskTitle.trim(), project.id),
      "Could not add the task. Please try again.",
    );
    if (success) {
      setTaskTitle("");
      setShowTaskValidation(false);
    }
  }

  // Resolve project member IDs into the users eligible for task assignment.
  const members = users.filter((user) => project.memberIds.includes(user.id));

  return (
    <section className="page">
      <header className="page-header">
        <h1>{project.name}</h1>
        <p className="muted-text">{project.description}</p>
      </header>

      <Card>
        <CardHeader><CardTitle>Members</CardTitle></CardHeader>
        <CardContent>

        {/* The member list depends on the users having loaded successfully. */}
        {userLoadStatus === "loading" ? (
          <p>Loading members...</p>
        ) : userLoadStatus === "error" ? (
          <p>Could not load members.</p>
        ) : members.length === 0 ? (
          <p>No members assigned yet.</p>
        ) : (
          <ul>
            {members.map((user) => (
              <li key={user.id} className="project-member-row">
                {user.name} — {user.email}
              </li>
            ))}
          </ul>
        )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Tasks</CardTitle></CardHeader>
        <CardContent className="project-task-content">

        {/* Show loading or errors before rendering the task form and list. */}
        {taskLoadStatus === "loading" ? (
          <p className="muted-text">Loading tasks...</p>
        ) : taskLoadStatus === "error" ? (
          <p className="field-error">
            Could not load tasks. Please refresh the page to try again.
          </p>
        ) : (
          <>
            <form onSubmit={handleAddTask}>
              <div className="form-field">
                <Label htmlFor="task-title">New task</Label>
                <Input
                  id="task-title"
                  type="text"
                  value={taskTitle}
                  disabled={isSaving}
                  onChange={(e) => setTaskTitle(e.target.value)}
                />

                {showTaskValidation && taskTitle.trim() === "" && (
                  <p className="field-error">Task title is required.</p>
                )}
              </div>

              <Button type="submit" disabled={isSaving}>
                Add task
              </Button>
            </form>

            {!tasks.some((task) => task.projectId === project.id) && (
              <p className="muted-text">No tasks yet.</p>
            )}
            <ul>
              {/* Display only tasks belonging to the project in the current URL. */}
              {tasks
                .filter((task) => task.projectId === project.id)
                .map((task) => (
                  <li key={task.id}>
                    {task.title} — {task.completed ? "Done" : "Pending"}
                    <label htmlFor={`task-assignee-${task.id}`}>Assign to:</label>
                    <select
                      id={`task-assignee-${task.id}`}
                      value={task.userId ?? ""}
                      disabled={isSaving}
                      onChange={async (e) => {
                        // The select stores string values. An empty selection means unassigned.
                        const userId =
                          e.target.value === "" ? null : Number(e.target.value);
                        await runOperation(
                          () => assignTask(task.id, userId),
                          "Could not assign the task. Please try again.",
                        );
                      }}
                    >
                      <option value="">Unassigned</option>

                      {members.map((member) => (
                        <option key={member.id} value={member.id}>
                          {member.name}
                        </option>
                      ))}
                    </select>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isSaving}
                      onClick={() => {
                        setEditingTaskId(task.id);
                        setEditTaskTitle(task.title);
                        setShowEditValidation(false);
                      }}
                    >
                      Edit
                    </Button>
                    {/* Render the edit form for just the selected task. */}
                    {editingTaskId === task.id && (
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();

                          // Validate the new title before requesting the update.
                          if (editTaskTitle.trim() === "") {
                            setShowEditValidation(true);
                            return;
                          }

                          // Keep the edit form open if saving fails.
                          const success = await runOperation(
                            () => updateTask(task.id, editTaskTitle.trim()),
                            "Could not update the task. Please try again.",
                          );
                          if (success) {
                            setEditingTaskId(null);
                            setShowEditValidation(false);
                          }
                        }}
                      >
                    <Label htmlFor={`edit-task-${task.id}`}>Task title</Label>
                        <Input
                          id={`edit-task-${task.id}`}
                          type="text"
                          value={editTaskTitle}
                          disabled={isSaving}
                          onChange={(e) => setEditTaskTitle(e.target.value)}
                        />

                        {showEditValidation && editTaskTitle.trim() === "" && (
                          <p className="field-error">Task title is required.</p>
                        )}

                        <Button type="submit" disabled={isSaving}>
                          Save
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          disabled={isSaving}
                          onClick={() => setEditingTaskId(null)}
                        >
                          Cancel
                        </Button>
                      </form>
                    )}
                    {/* Completion and deletion actions also update the shared task list. */}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isSaving}
                      onClick={async () => {
                        await runOperation(
                          () => toggleTask(task.id),
                          "Could not change the task status. Please try again.",
                        );
                      }}
                    >
                      {task.completed ? "Mark as pending" : "Mark as done"}
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={isSaving}
                      onClick={async () => {
                        await runOperation(
                          () => deleteTask(task.id),
                          "Could not delete the task. Please try again.",
                        );
                      }}
                    >
                      Delete
                    </Button>
                  </li>
                ))}
            </ul>
          </>
        )}
        </CardContent>
      </Card>
    </section>
  );
}
