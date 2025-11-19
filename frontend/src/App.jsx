import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import EditorPage from './pages/EditorPage';
import BooksHistory from './pages/BooksHistory';
import { getToken } from './services/auth';

function PrivateRoute({ children }) {
  const token = getToken();
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/editor" element={<PrivateRoute><EditorPage /></PrivateRoute>} />
      <Route path="/books" element={<PrivateRoute><BooksHistory /></PrivateRoute>} />
      <Route path="/" element={<Navigate to="/editor" replace />} />
    </Routes>
  );
}
