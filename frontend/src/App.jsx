import { useEffect, useState } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import SubmitFeedback from './pages/SubmitFeedback';
import FeedbackList from './pages/FeedbackList';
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

function App() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [apiOnline, setApiOnline] = useState(false);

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

  return (
    <div className="app-layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="main-wrapper">
        <Header
          title={currentMeta.title}
          subtitle={currentMeta.subtitle}
          apiOnline={apiOnline}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/submit" element={<SubmitFeedback />} />
            <Route path="/feedback" element={<FeedbackList />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
