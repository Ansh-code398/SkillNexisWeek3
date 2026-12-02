import { useState, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { apiRequest } from './api';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import TasksPage from './pages/TasksPage';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('todo_token');
    if (!token) {
      setLoading(false);
      return;
    }

    apiRequest('/auth/me')
      .then((res) => setUser(res.data))
      .catch(() => localStorage.removeItem('todo_token'))
      .finally(() => setLoading(false));
  }, []);

  const handleAuth = (userData, token) => {
    localStorage.setItem('todo_token', token);
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('todo_token');
    setUser(null);
  };

  if (loading) return <div className="auth-shell">Loading...</div>;

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={user ? <Navigate to="/tasks" replace /> : <LoginPage onAuth={handleAuth} />}
        />
        <Route
          path="/register"
          element={user ? <Navigate to="/tasks" replace /> : <RegisterPage onAuth={handleAuth} />}
        />
        <Route
          path="/tasks"
          element={user ? <TasksPage user={user} onLogout={handleLogout} /> : <Navigate to="/login" replace />}
        />
        <Route path="*" element={<Navigate to="/tasks" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
