import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { apiRequest } from './api';
import PlayerLayout from './components/PlayerLayout';
import AuthPage from './pages/auth/AuthPage';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/player/Dashboard';
import GameLobby from './pages/player/GameLobby';
import WagerBiddings from './pages/player/WagerBiddings';
import ActiveMatchRoom from './pages/player/ActiveMatchRoom';
import RankingsPage from './pages/player/RankingsPage';
import WalletPage from './pages/player/WalletPage';
import ProfilePage from './pages/player/ProfilePage';
import AdminConsole from './pages/admin/AdminConsole';

function ProtectedPlayerRoute({ children }) {
  const { user } = useApp();
  if (!user) return <Navigate to="/login" replace />;
  if (['ADMIN', 'REFEREE'].includes(user.role)) {
    return <Navigate to="/admin-ops" replace />;
  }
  return children;
}

function ProtectedAdminRoute({ children }) {
  const { user } = useApp();
  if (!user) return <Navigate to="/admin-login" replace />;
  if (!['ADMIN', 'REFEREE'].includes(user.role)) {
    return <Navigate to="/" replace />;
  }
  return children;
}

function AppRoutes() {
  const [backendOffline, setBackendOffline] = useState(false);

  useEffect(() => {
    let isMounted = true;
    apiRequest('/api/health')
      .then(() => {
        if (isMounted) setBackendOffline(false);
      })
      .catch(() => {
        if (isMounted) setBackendOffline(true);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <>
      {backendOffline && (
        <div className="bg-rose-600 text-white text-xs font-semibold text-center py-2 px-4">
          Cannot reach GamerWager Python API. Ensure <code>python app.py</code> is running and <code>VITE_API_URL</code> is set.
        </div>
      )}
      <Routes>
        <Route path="/login" element={<AuthPage portal="PLAYER" />} />
        <Route path="/admin-login" element={<AuthPage portal="ADMIN" />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route
          path="/admin-ops"
          element={
            <ProtectedAdminRoute>
              <AdminConsole />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/"
          element={
            <ProtectedPlayerRoute>
              <PlayerLayout />
            </ProtectedPlayerRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="lobby" element={<GameLobby />} />
          <Route path="biddings" element={<WagerBiddings />} />
          <Route path="match" element={<ActiveMatchRoom />} />
          <Route path="rankings" element={<RankingsPage />} />
          <Route path="wallet" element={<WalletPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}