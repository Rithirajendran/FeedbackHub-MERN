import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  RotateCcw,
  PlusCircle,
  AlertCircle,
  CheckCircle2,
  Inbox,
  X,
  RefreshCw,
} from 'lucide-react';
import FeedbackTable from '../components/FeedbackTable';
import FeedbackForm from '../components/FeedbackForm';
import Loading from '../components/Loading';
import { useAuth } from '../context/AuthContext';
import {
  getAllFeedback,
  updateFeedback,
  deleteFeedback,
  getErrorMessage,
} from '../services/api';

function FeedbackList() {
  const { user } = useAuth();
  const [feedbacks, setFeedbacks] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [ratingFilter, setRatingFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusBanner, setStatusBanner] = useState('');

  // Edit modal state
  const [editingItem, setEditingItem] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editError, setEditError] = useState('');

  // Delete confirmation modal state
  const [deletingItem, setDeletingItem] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Debounce search input so backend API is queried cleanly
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchFeedback = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getAllFeedback({
        search: debouncedSearch,
        rating: ratingFilter,
      });
      setFeedbacks(response.data || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load feedback records.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, ratingFilter]);

  useEffect(() => {
    fetchFeedback();
  }, [fetchFeedback]);

  const handleClearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setRatingFilter('');
  };

  const handleOpenEdit = (item) => {
    setEditError('');
    setEditingItem(item);
  };

  const handleUpdateSubmit = async (payload) => {
    if (!editingItem) return false;
    setIsUpdating(true);
    setEditError('');

    try {
      const response = await updateFeedback(editingItem._id, payload);
      const updated = response.data;
      setFeedbacks((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      setEditingItem(null);
      setStatusBanner('Feedback updated successfully.');
      // Re-fetch so active search/rating filters reflect updated values accurately
      fetchFeedback();
      return true;
    } catch (err) {
      setEditError(getErrorMessage(err, 'Failed to update feedback.'));
      return false;
    } finally {
      setIsUpdating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem || isDeleting) return;
    setIsDeleting(true);
    setError('');

    try {
      await deleteFeedback(deletingItem._id);
      setFeedbacks((prev) => prev.filter((item) => item._id !== deletingItem._id));
      setDeletingItem(null);
      setStatusBanner('Feedback deleted successfully.');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete feedback.'));
      setDeletingItem(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const hasActiveFilters = searchInput.trim() !== '' || ratingFilter !== '';

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1 className="page-heading">All Feedback</h1>
          <p className="page-description">
            Search, filter, update, and manage customer feedback records.
          </p>
        </div>
        <Link to="/submit" className="btn btn-primary">
          <PlusCircle size={17} />
          <span>Add Feedback</span>
        </Link>
      </div>

      {statusBanner && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div style={{ flex: 1 }}>{statusBanner}</div>
          <button
            type="button"
            className="btn-icon"
            onClick={() => setStatusBanner('')}
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div style={{ flex: 1 }}>{error}</div>
          <button type="button" className="btn btn-secondary" onClick={fetchFeedback}>
            <RefreshCw size={15} />
            <span>Retry</span>
          </button>
        </div>
      )}

      <div className="panel">
        <div className="filters-bar">
          <div className="search-input-wrap">
            <Search size={17} className="search-icon" />
            <input
              type="text"
              className="form-input search-input"
              placeholder="Search by customer name or email..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search feedback by customer name or email"
            />
          </div>

          <select
            className="form-select filter-select"
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            aria-label="Filter feedback by star rating"
          >
            <option value="">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleClearFilters}
            disabled={!hasActiveFilters}
          >
            <RotateCcw size={15} />
            <span>Clear Filters</span>
          </button>
        </div>

        {loading ? (
          <Loading message="Loading feedback records..." />
        ) : feedbacks.length === 0 ? (
          <div className="state-box">
            <Inbox size={38} color="#6b7280" />
            {hasActiveFilters ? (
              <>
                <p>No feedback matched your current search or rating filter.</p>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleClearFilters}
                >
                  Clear Filters
                </button>
              </>
            ) : (
              <>
                <p>No feedback records found in the database yet.</p>
                <Link to="/submit" className="btn btn-primary">
                  Submit First Feedback
                </Link>
              </>
            )}
          </div>
        ) : (
          <FeedbackTable
            feedbacks={feedbacks}
            currentUserId={user?._id}
            onEdit={handleOpenEdit}
            onDelete={(item) => setDeletingItem(item)}
          />
        )}
      </div>

      {/* Edit Feedback Modal */}
      {editingItem && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="edit-modal-title">
          <div className="modal-card">
            <div className="modal-header">
              <h2 id="edit-modal-title" className="modal-title">
                Edit Feedback
              </h2>
              <button
                type="button"
                className="btn-icon"
                onClick={() => !isUpdating && setEditingItem(null)}
                aria-label="Close edit modal"
              >
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              {editError && (
                <div className="alert alert-error" role="alert">
                  <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>{editError}</div>
                </div>
              )}
              <FeedbackForm
                initialData={editingItem}
                onSubmit={handleUpdateSubmit}
                submitLabel="Save Changes"
                isSubmitting={isUpdating}
                onCancel={() => setEditingItem(null)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingItem && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
          <div className="modal-card modal-sm">
            <div className="modal-header">
              <h2 id="delete-modal-title" className="modal-title">
                Confirm Deletion
              </h2>
              <button
                type="button"
                className="btn-icon"
                onClick={() => !isDeleting && setDeletingItem(null)}
                aria-label="Close delete confirmation"
              >
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
                Are you sure you want to delete feedback from{' '}
                <strong style={{ color: 'var(--text-primary)' }}>{deletingItem.name}</strong>? This
                action cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setDeletingItem(null)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete Feedback'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default FeedbackList;
