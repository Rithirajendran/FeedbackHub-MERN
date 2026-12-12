import { useEffect, useState } from 'react';
import { Routes, Route, useLocation, useNavigate, Navigate, Outlet } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ProtectedRoute from './components/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import SubmitFeedback from './pages/SubmitFeedback';
import FeedbackList from './pages/FeedbackList';
import Login from './pages/Login';
import Register from './pages/Register';
import { useAuth } from './context/AuthContext';
import { checkHealth } from './services/api';

const pageMeta = {
  '/': {
    title: 'Dashboard',
    subtitle: 'Customer feedback summary and key metrics',
  },
  '/submit': {
    title: 'Submit Feedback',
    subtitle: 'Add a new customer review',
  },
  '/feedback': {
    title: 'All Feedback',
    subtitle: 'Search, filter, edit, and delete reviews',
  },
};

function ProtectedLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [apiOnline, setApiOnline] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const currentMeta = pageMeta[location.pathname] || pageMeta['/'];

  useEffect(() => {
    let isMounted = true;

    const verifyApi = async () => {
      try {
        const res = await checkHealth();
        if (isMounted) {
          setApiOnline(res?.status === 'ok' && res?.database === 'connected');
        }
      } catch {
        if (isMounted) {
          setApiOnline(false);
        }
      }
    };

    verifyApi();
    return () => {
      isMounted = false;
    };
  }, [location.pathname]);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="main-wrapper">
        <Header
          title={currentMeta.title}
          subtitle={currentMeta.subtitle}
          apiOnline={apiOnline}
          user={user}
          onLogout={handleLogout}
          isLoggingOut={isLoggingOut}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<ProtectedLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/submit" element={<SubmitFeedback />} />
          <Route path="/feedback" element={<FeedbackList />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
