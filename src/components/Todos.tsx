import { useEffect, useState } from "react";
import { getTodos, type Todo } from "../services/todoService";

export function ListTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);

  useEffect(() => {
    getTodos()
      .then(setTodos)
      .catch((error) => console.error("Error loading todos:", error));
  }, []);

  return (
    <section className="page">
      <header className="page-header">
        <p className="eyebrow">Workspace</p>
        <h1>Todos</h1>
        <p className="muted-text">
          A quick view of the latest tasks and their status.
        </p>
      </header>
      <div className="panel list-panel">
        <div className="panel-heading">
          <h2>Task list</h2>
          <span className="count-badge">{todos.slice(0, 15).length} tasks</span>
        </div>
        {todos.length ? (
          <ul>
            {todos.slice(0, 15).map((todo) => (
              <li key={todo.id} className="list-row task-row">
                <span
                  className={`task-title${todo.completed ? " is-complete" : ""}`}
                >
                  {todo.title}
                </span>
                <span
                  className={`status-badge${todo.completed ? " is-complete" : ""}`}
                >
                  {todo.completed ? "Done" : "Pending"}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-message">Loading tasks…</p>
        )}
      </div>
    </section>
  );
}
