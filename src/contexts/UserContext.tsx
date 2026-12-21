import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  type ReactNode,
} from "react";

import {
  createUser,
  getUsers,
  updateUser,
  deleteUser,
  type User,
  type CreateUserData,
} from "../services/userService";

interface UserContextType {
  users: User[];
  addUser: (user: CreateUserData) => Promise<void>;
  editUser: (userId: number, data: CreateUserData) => Promise<void>;
  removeUser: (userId: number, cleanup: () => Promise<void>) => Promise<void>;
  userLoadStatus: "loading" | "ready" | "error";
}

const UserContext = createContext<UserContextType | null>(null);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [users, setUsers] = useState<User[]>([]);
  const apiUserIds = useRef<number[]>([]);
  const nextUserId = useRef(1);
  const [userLoadStatus, setUserLoadStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");

  useEffect(() => {
    let active = true;

    getUsers()
      .then((data) => {
        if (!active) return;

        apiUserIds.current = data.map((user) => user.id);
        nextUserId.current = Math.max(0, ...apiUserIds.current) + 1;
        setUsers(data);
        setUserLoadStatus("ready");
      })
      .catch((error) => {
        if (!active) return;

        console.error("Error loading users:", error);
        setUserLoadStatus("error");
      });

    return () => {
      active = false;
    };
  }, []);

  async function addUser(user: CreateUserData): Promise<void> {
    if (userLoadStatus !== "ready") {
      throw new Error("Users must finish loading before adding a user.");
    }
    const newUser = await createUser(user);

    const newId = Math.max(nextUserId.current, newUser.id);
    nextUserId.current = newId + 1;
    setUsers((prevUsers) => [...prevUsers, { ...newUser, id: newId }]);
  }

  async function editUser(userId: number, data: CreateUserData): Promise<void> {
    if (apiUserIds.current.includes(userId)) {
      await updateUser(userId, data);
    }

    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user.id === userId ? { ...user, ...data } : user,
      ),
    );
  }

  async function removeUser(
    userId: number,
    cleanup: () => Promise<void>,
  ): Promise<void> {
    if (userLoadStatus !== "ready" || userId === 1) {
      throw new Error("This user cannot be deleted.");
    }
    if (apiUserIds.current.includes(userId)) {
      await deleteUser(userId);
    }

    await cleanup();
    apiUserIds.current = apiUserIds.current.filter((id) => id !== userId);
    setUsers((prevUsers) => prevUsers.filter((user) => user.id !== userId));
  }

  return (
    <UserContext.Provider value={{ users, addUser, editUser, removeUser, userLoadStatus }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUsers = () => {
  const context = useContext(UserContext);

  if (!context) {
    throw new Error("useUsers must be used within a UserProvider");
  }

  return context;
};
