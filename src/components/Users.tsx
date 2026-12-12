import { useEffect, useState } from 'react';
import { getUsers, type User } from '../services/userService';

export function ListUsers() {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    getUsers()
      .then((data) => {
        setUsers(data);
      })
    }, []);

    return (
    <div>
        <h2>Users List</h2>
        <ul>
            {users.slice(0, 15).map((user) => (
            <li key={user.id}>
                <strong>{user.name}</strong> — {user.email}
            </li>
            ))}
        </ul>
    </div>
    );
}

