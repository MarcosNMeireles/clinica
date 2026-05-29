import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout';
import { Toaster } from './components/ui/sonner';
import Login from './pages/Login';
import Register from './pages/Register';
import Agendamento from './pages/Agendamento';
import Cliente from './pages/Cliente';
import Ficha from './pages/Ficha';
import Usuario from './pages/Usuario';
import Produto from './pages/Produto';
import Agendas from './pages/Agendas';
import Analise from './pages/Analise';
import Configuracao from './pages/Configuracao';
import WhatsAppConfig from './pages/WhatsAppConfig';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/agendamento" replace />} />
            <Route path="agendamento" element={<Agendamento />} />
            <Route path="cliente" element={<Cliente />} />
            <Route path="ficha" element={<Ficha />} />
            <Route path="usuario" element={<Usuario />} />
            <Route path="produto" element={<Produto />} />
            <Route path="agendas" element={<Agendas />} />
            <Route path="analise" element={<Analise />} />
            <Route path="configuracao" element={<Configuracao />} />
            <Route path="whatsapp_config" element={<WhatsAppConfig />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </AuthProvider>
  );
}

export default App;