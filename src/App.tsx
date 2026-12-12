import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { ListUsers } from "./components/Users";
import { ListTodos } from "./components/Todos";
// import { Home } from "./components/Home"; // Uncomment if you have a Home component

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main style={{ padding: "24px" }}>
        <Routes>
          <Route path="/" element={<h2>Welcome to the Project Management Application - Home</h2>} />
          <Route path="/users" element={<ListUsers />} />
          <Route path="/todos" element={<ListTodos />} />
          <Route path="*" element={<h2>404 - Page Not Found</h2>} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
