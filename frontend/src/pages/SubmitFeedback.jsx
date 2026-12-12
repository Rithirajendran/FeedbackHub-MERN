import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import FeedbackForm from '../components/FeedbackForm';
import { createFeedback, getErrorMessage } from '../services/api';

function SubmitFeedback() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (payload) => {
    setIsSubmitting(true);
    setSuccessMessage('');
    setErrorMessage('');

    try {
      await createFeedback(payload);
      setSuccessMessage('Thank you! Customer feedback has been saved successfully.');
      return true;
    } catch (err) {
      setErrorMessage(getErrorMessage(err, 'Failed to submit feedback.'));
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="form-container">
      <div className="page-header-row">
        <div>
          <h1 className="page-heading">Submit Feedback</h1>
          <p className="page-description">
            Collect customer feedback and store it directly in MongoDB.
          </p>
        </div>
        <Link to="/feedback" className="btn btn-secondary">
          View All Feedback
        </Link>
      </div>

      {successMessage && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>{successMessage}</div>
        </div>
      )}

      {errorMessage && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>{errorMessage}</div>
        </div>
      )}

      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Customer Feedback Form</h2>
        </div>
        <div className="panel-body">
          <FeedbackForm
            onSubmit={handleSubmit}
            submitLabel="Submit Feedback"
            isSubmitting={isSubmitting}
          />
        </div>
      </div>
    </div>
  );
}

export default SubmitFeedback;
