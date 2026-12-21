import { useState } from "react";
import { useParams } from "react-router-dom";
import { useProjects } from "../contexts/ProjectContext";
import { useUsers } from "../contexts/UserContext";
import { useTasks } from "../contexts/TaskContext";
import { Button } from "./ui/button";

export function ProjectDetails() {
  const { id } = useParams();
  const { projects } = useProjects();
  const { users } = useUsers();

  const { tasks, addTask, updateTask, toggleTask, deleteTask, assignTask } =
    useTasks();
  const [taskTitle, setTaskTitle] = useState("");
  const [showTaskValidation, setShowTaskValidation] = useState(false);

  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [editTaskTitle, setEditTaskTitle] = useState("");
  const [showEditValidation, setShowEditValidation] = useState(false);

  const project = projects.find((project) => project.id === Number(id));
  if (!project) {
    return <p>Project not found.</p>;
  }

  async function handleAddTask(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (taskTitle.trim() === "") {
      setShowTaskValidation(true);
      return;
    }

    if (!project) return;

    try {
      addTask(taskTitle.trim(), project.id);

      setTaskTitle("");
      setShowTaskValidation(false);
    } catch (error) {
      console.error("Error adding task:", error);
    }
  }

  const members = users.filter((user) => project.memberIds.includes(user.id));

  return (
    <section className="page">
      <header className="page-header">
        <h1>{project.name}</h1>
        <p className="muted-text">{project.description}</p>
      </header>

      <div className="panel form-panel">
        <h2>Members</h2>

        {members.length === 0 ? (
          <p>No members assigned yet.</p>
        ) : (
          <ul>
            {members.map((user) => (
              <li key={user.id}>
                {user.name} — {user.email}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="panel form-panel">
        <h2>Tasks</h2>

        <form onSubmit={handleAddTask}>
          <div className="form-field">
            <label htmlFor="task-title">New task</label>
            <input
              id="task-title"
              type="text"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
            />

            {showTaskValidation && taskTitle.trim() === "" && (
              <p className="field-error">Task title is required.</p>
            )}
          </div>

          <Button type="submit">Add task</Button>
        </form>

        <ul>
          {tasks
            .filter((task) => task.projectId === project.id)
            .map((task) => (
              <li key={task.id}>
                {task.title} — {task.completed ? "Done" : "Pending"}
                <label htmlFor={`task-assignee-${task.id}`}>Assign to:</label>
                <select
                  id={`task-assignee-${task.id}`}
                  value={task.userId ?? ""}
                  onChange={(e) =>
                    assignTask(
                      task.id,
                      e.target.value === "" ? null : Number(e.target.value),
                    )
                  }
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
                  onClick={() => {
                    setEditingTaskId(task.id);
                    setEditTaskTitle(task.title);
                    setShowEditValidation(false);
                  }}
                >
                  Edit
                </Button>
                {editingTaskId === task.id && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();

                      if (editTaskTitle.trim() === "") {
                        setShowEditValidation(true);
                        return;
                      }

                      updateTask(task.id, editTaskTitle.trim());
                      setEditingTaskId(null);
                      setShowEditValidation(false);
                    }}
                  >
                    <label htmlFor={`edit-task-${task.id}`}>Task title</label>
                    <input
                      id={`edit-task-${task.id}`}
                      type="text"
                      value={editTaskTitle}
                      onChange={(e) => setEditTaskTitle(e.target.value)}
                    />

                    {showEditValidation && editTaskTitle.trim() === "" && (
                      <p className="field-error">Task title is required.</p>
                    )}

                    <Button type="submit">Save</Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setEditingTaskId(null)}
                    >
                      Cancel
                    </Button>
                  </form>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => toggleTask(task.id)}
                >
                  {task.completed ? "Mark as pending" : "Mark as done"}
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteTask(task.id)}
                >
                  Delete
                </Button>
              </li>
            ))}
        </ul>
      </div>
    </section>
  );
}
