import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageSquare,
  Star,
  Award,
  AlertTriangle,
  PlusCircle,
  ArrowRight,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import RatingStars from '../components/RatingStars';
import Loading from '../components/Loading';
import { getFeedbackStats, getErrorMessage } from '../services/api';

const formatDate = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

function Dashboard() {
  const [stats, setStats] = useState({
    totalFeedback: 0,
    averageRating: 0,
    fiveStarCount: 0,
    lowRatingCount: 0,
    recentFeedback: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getFeedbackStats();
      setStats(response.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard statistics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (loading) {
    return <Loading message="Loading dashboard statistics..." />;
  }

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1 className="page-heading">Dashboard Overview</h1>
          <p className="page-description">
            Real-time customer feedback metrics and recent submissions from MongoDB.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Link to="/submit" className="btn btn-primary">
            <PlusCircle size={17} />
            <span>Submit Feedback</span>
          </Link>
          <Link to="/feedback" className="btn btn-secondary">
            <span>View All</span>
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div style={{ flex: 1 }}>{error}</div>
          <button type="button" className="btn btn-secondary" onClick={fetchStats}>
            <RefreshCw size={15} />
            <span>Retry</span>
          </button>
        </div>
      )}

      <div className="stats-grid">
        <StatCard
          label="Total Feedback"
          value={stats.totalFeedback}
          helper="All submitted customer reviews"
          icon={MessageSquare}
          accent="purple"
        />
        <StatCard
          label="Average Rating"
          value={`${Number(stats.averageRating || 0).toFixed(1)} / 5`}
          helper="Overall customer satisfaction"
          icon={Star}
          accent="blue"
        />
        <StatCard
          label="5-Star Reviews"
          value={stats.fiveStarCount}
          helper="Highest rated customer feedback"
          icon={Award}
          accent="green"
        />
        <StatCard
          label="Low-Rating Reviews"
          value={stats.lowRatingCount}
          helper="Reviews with 1 or 2 stars"
          icon={AlertTriangle}
          accent="red"
        />
      </div>

      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Recent Feedback</h2>
          <Link to="/feedback" className="btn btn-secondary">
            Manage All Feedback
          </Link>
        </div>

        {stats.recentFeedback.length === 0 ? (
          <div className="state-box">
            <MessageSquare size={36} color="#6b7280" />
            <p>No customer feedback has been submitted yet.</p>
            <Link to="/submit" className="btn btn-primary">
              Add First Feedback
            </Link>
          </div>
        ) : (
          <div className="recent-list">
            {stats.recentFeedback.map((item) => (
              <div key={item._id} className="recent-item">
                <div>
                  <div className="recent-meta">
                    <span className="customer-name">{item.name}</span>
                    <span className="customer-email">({item.email})</span>
                    <span className="date-cell">• {formatDate(item.createdAt)}</span>
                  </div>
                  <p className="recent-message">{item.message}</p>
                </div>
                <div style={{ flexShrink: 0 }}>
                  <RatingStars value={item.rating} size={16} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
