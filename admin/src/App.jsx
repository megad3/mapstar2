import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import AdminLayout from "./components/AdminLayout.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Users from "./pages/Users.jsx";
import Places from "./pages/Places.jsx";
import Announcements from "./pages/Announcements.jsx";

export default function App() {
  const [admin, setAdmin] = useState(null);

  if (!admin) {
    return (
      <Routes>
        <Route path="*" element={<Login onLogin={setAdmin} />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route element={<AdminLayout admin={admin} onLogout={() => setAdmin(null)} />}>
        <Route index element={<Dashboard />} />
        <Route path="users" element={<Users />} />
        <Route path="places" element={<Places />} />
        <Route path="announcements" element={<Announcements />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Route>
    </Routes>
  );
}
