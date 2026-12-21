import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { UserProvider } from "./contexts/UserContext.tsx";
import { ProjectProvider } from "./contexts/ProjectContext";
import { TaskProvider } from "./contexts/TaskContext";

// StrictMode runs extra development checks, including effect setup and cleanup.
// Keep shared state available to every route by wrapping App in all three providers.
// ProjectProvider reads users and TaskProvider reads both projects and users,
// so the provider order matters.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <UserProvider>
      <ProjectProvider>
        <TaskProvider>
          <App />
        </TaskProvider>
      </ProjectProvider>
    </UserProvider>
  </StrictMode>,
);
