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

// Describes the shared user data and actions available to components.
// Promise<void> means an action finishes asynchronously without returning data.
interface UserContextType {
  users: User[];
  addUser: (user: CreateUserData) => Promise<void>;
  editUser: (userId: number, data: CreateUserData) => Promise<void>;
  removeUser: (userId: number, cleanup: () => Promise<void>) => Promise<void>;
  userLoadStatus: "loading" | "ready" | "error";
}

// The context starts with null until a UserProvider supplies its value.
const UserContext = createContext<UserContextType | null>(null);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  // Shared user state. Changes here refresh every component that reads this context.
  const [users, setUsers] = useState<User[]>([]);
  // Track original API IDs and the next local ID across renders.
  // Refs keep these bookkeeping values without triggering a re-render.
  // The original ID list tells us which users need PATCH or DELETE requests.
  const apiUserIds = useRef<number[]>([]);
  const nextUserId = useRef(1);
  // Loading status lets pages display progress or errors and protect user actions.
  const [userLoadStatus, setUserLoadStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");

  // Initial API data loading. The empty dependency array runs this effect on mount.
  useEffect(() => {
    // Ignore responses from an effect that has already been cleaned up.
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

    // React calls this cleanup on unmount and during StrictMode's extra effect check.
    return () => {
      active = false;
    };
  }, []);

  // User creation. Wait for the simulated POST before adding to shared state.
  async function addUser(user: CreateUserData): Promise<void> {
    if (userLoadStatus !== "ready") {
      throw new Error("Users must finish loading before adding a user.");
    }
    const newUser = await createUser(user);

    // JSONPlaceholder can return the same ID for repeated POST requests.
    // Increasing our local counter keeps each user's ID unique.
    const newId = Math.max(nextUserId.current, newUser.id);
    nextUserId.current = newId + 1;
    setUsers((prevUsers) => [...prevUsers, { ...newUser, id: newId }]);
  }

  // User editing. JSONPlaceholder does not persist new records, so their later
  // edits happen locally. Original API users receive a PATCH before state changes.
  async function editUser(userId: number, data: CreateUserData): Promise<void> {
    if (apiUserIds.current.includes(userId)) {
      await updateUser(userId, data);
    }

    // map creates a new array and spread copies the edited user with its new fields.
    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user.id === userId ? { ...user, ...data } : user,
      ),
    );
  }

  // User deletion. Protect user 1 because this is the default connected user.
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

    // The callback removes project memberships and task assignments first.
    // Waiting prevents a user from disappearing while related records still refer to them.
    await cleanup();
    // filter removes the deleted ID and creates a user list without that user.
    apiUserIds.current = apiUserIds.current.filter((id) => id !== userId);
    setUsers((prevUsers) => prevUsers.filter((user) => user.id !== userId));
  }

  // The Provider exposes shared state and actions to all its descendants.
  return (
    <UserContext.Provider value={{ users, addUser, editUser, removeUser, userLoadStatus }}>
      {children}
    </UserContext.Provider>
  );
};

// Custom hook for accessing user data, with a clear error if the provider is missing.
export const useUsers = () => {
  const context = useContext(UserContext);

  if (!context) {
    throw new Error("useUsers must be used within a UserProvider");
  }

  return context;
};
