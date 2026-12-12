import { Pencil, Trash2 } from 'lucide-react';
import RatingStars from './RatingStars';

const formatDate = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

function FeedbackTable({ feedbacks, currentUserId, onEdit, onDelete }) {
  return (
    <div className="table-responsive">
      <table className="feedback-table">
        <thead>
          <tr>
            <th>Customer</th>
            <th>Rating</th>
            <th>Feedback Message</th>
            <th>Submitted</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {feedbacks.map((item) => {
            const isOwner = Boolean(
              item.userId && currentUserId && String(item.userId) === String(currentUserId)
            );

            return (
              <tr key={item._id}>
                <td>
                  <div className="customer-name">{item.name}</div>
                  <div className="customer-email">{item.email}</div>
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <RatingStars value={item.rating} size={16} />
                    <span className="customer-email">{item.rating}/5</span>
                  </div>
                </td>
                <td className="message-cell">{item.message}</td>
                <td className="date-cell">{formatDate(item.createdAt)}</td>
                <td>
                  {isOwner ? (
                    <div className="actions-cell">
                      <button
                        type="button"
                        className="btn-icon"
                        title="Edit feedback"
                        aria-label={`Edit feedback from ${item.name}`}
                        onClick={() => onEdit(item)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon delete"
                        title="Delete feedback"
                        aria-label={`Delete feedback from ${item.name}`}
                        onClick={() => onDelete(item)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ) : (
                    <span className="readonly-badge">View only</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default FeedbackTable;
