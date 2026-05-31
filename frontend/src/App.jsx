import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import MapPage from './pages/MapPage'
import LoginPage from './pages/Auth/LoginPage'
import RegisterPage from './pages/Auth/RegisterPage'
import ProfilePage from './pages/Auth/ProfilePage'
import MyReportsPage from './pages/MyReportsPage'
import ForgotPasswordPage from './pages/Auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/Auth/ResetPasswordPage'
import ReportDeepLink from './pages/ReportDeepLink'
import ProtectedRoute from './components/UI/ProtectedRoute'
import { ToastProvider } from './components/UI/Toast/ToastProvider'
import { ConnectionProvider } from './context/ConnectionContext'
import UIPreview from './pages/Dev/UIPreview'
import AppShell from './components/UI/AppShell/AppShell'
import { ThemeProvider } from './context/ThemeContext';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || 'dummy-client-id';

// Componente Wrapper para interceptar eventos de sesión global
const GlobalAuthListener = ({ children }) => {
  const navigate = useNavigate();

  useEffect(() => {
    const handleUnauthorized = () => {
      // 1. Notificar al usuario (vía evento global para desacoplar del servicio)
      window.dispatchEvent(new CustomEvent('toast:show', {
        detail: { 
          variant: 'warning', 
          title: 'Sesión Expirada', 
          message: 'Tu sesión ha caducado por seguridad. Por favor ingresa de nuevo.' 
        }
      }));

      // 2. Redirigir al login
      navigate('/login');
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [navigate]);

  return children;
};

function App() {
  return (
    <ThemeProvider>
      <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
        <BrowserRouter>
          <ToastProvider>
            <ConnectionProvider>
              <GlobalAuthListener>
                <AppShell>
                  <Routes>
                    {/* Rutas Públicas */}
                    <Route path="/" element={<MapPage />} />
                    <Route path="/mapa" element={<MapPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                    <Route path="/reset-password" element={<ResetPasswordPage />} />
                    <Route path="/reporte/:id" element={<ReportDeepLink />} />
                    
                    {/* Rutas de Desarrollo */}
                    {import.meta.env.DEV && (
                      <Route path="/_dev/ui" element={<UIPreview />} />
                    )}
                    
                    {/* Rutas Protegidas */}
                    <Route element={<ProtectedRoute />}>
                      <Route path="/profile" element={<ProfilePage />} />
                      <Route path="/mis-reportes" element={<MyReportsPage />} />
                    </Route>
                  </Routes>
                </AppShell>
              </GlobalAuthListener>
            </ConnectionProvider>
          </ToastProvider>
        </BrowserRouter>
      </GoogleOAuthProvider>
    </ThemeProvider>
  )
}

export default App;
