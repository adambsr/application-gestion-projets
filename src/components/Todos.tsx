import { useEffect, useState } from 'react';
import { getTodos, type Todo } from '../services/todoService';

export function ListTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);

  useEffect(() => {
    getTodos()
      .then((data) => {
        setTodos(data);
      })
  }, []);

  return (
  <div>
      <h2>Todos List</h2>
      <ul>
        {todos.slice(0, 15).map((todo) => (
          <li key={todo.id}>
            <strong>{todo.title}</strong> — {todo.completed ? 'Done' : 'Pending'}
          </li>
        ))}
      </ul>
  </div>
  );
}
