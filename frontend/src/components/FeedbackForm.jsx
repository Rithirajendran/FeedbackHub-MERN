import { useEffect, useState } from 'react';
import RatingStars from './RatingStars';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const emptyForm = {
  name: '',
  email: '',
  rating: 5,
  message: '',
};

function FeedbackForm({
  initialData = null,
  onSubmit,
  submitLabel = 'Submit Feedback',
  isSubmitting = false,
  onCancel,
}) {
  const [formData, setFormData] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        email: initialData.email || '',
        rating: initialData.rating || 5,
        message: initialData.message || '',
      });
    } else {
      setFormData(emptyForm);
    }
    setErrors({});
  }, [initialData]);

  const validate = () => {
    const nextErrors = {};
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedMessage = formData.message.trim();
    const numericRating = Number(formData.rating);

    if (!trimmedName) {
      nextErrors.name = 'Customer name is required.';
    } else if (trimmedName.length < 2) {
      nextErrors.name = 'Name must be at least 2 characters.';
    } else if (trimmedName.length > 100) {
      nextErrors.name = 'Name cannot exceed 100 characters.';
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.';
    } else if (!emailRegex.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      nextErrors.rating = 'Please select a rating between 1 and 5 stars.';
    }

    if (!trimmedMessage) {
      nextErrors.message = 'Feedback message is required.';
    } else if (trimmedMessage.length < 10) {
      nextErrors.message = 'Feedback message must be at least 10 characters.';
    } else if (trimmedMessage.length > 1000) {
      nextErrors.message = 'Feedback message cannot exceed 1000 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validate()) return;

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      rating: Number(formData.rating),
      message: formData.message.trim(),
    };

    const succeeded = await onSubmit(payload);
    if (succeeded && !initialData) {
      setFormData(emptyForm);
      setErrors({});
    }
  };

  return (
    <form className="feedback-form" onSubmit={handleSubmit} noValidate>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label" htmlFor="feedback-name">
            Customer Name<span className="required-mark">*</span>
          </label>
          <input
            id="feedback-name"
            type="text"
            className={`form-input ${errors.name ? 'has-error' : ''}`}
            placeholder="e.g. Aarav Sharma"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            disabled={isSubmitting}
          />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="feedback-email">
            Email Address<span className="required-mark">*</span>
          </label>
          <input
            id="feedback-email"
            type="email"
            className={`form-input ${errors.email ? 'has-error' : ''}`}
            placeholder="e.g. aarav@example.com"
            value={formData.email}
            onChange={(e) => handleChange('email', e.target.value)}
            disabled={isSubmitting}
          />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">
          Rating (1 to 5 Stars)<span className="required-mark">*</span>
        </label>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <RatingStars
            value={formData.rating}
            onChange={(rating) => handleChange('rating', rating)}
            interactive
            size={24}
          />
          <span className="rating-badge">{formData.rating} / 5</span>
        </div>
        {errors.rating && <span className="field-error">{errors.rating}</span>}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="feedback-message">
          Feedback Message<span className="required-mark">*</span>
        </label>
        <textarea
          id="feedback-message"
          className={`form-textarea ${errors.message ? 'has-error' : ''}`}
          placeholder="Share detailed customer feedback (minimum 10 characters)..."
          value={formData.message}
          onChange={(e) => handleChange('message', e.target.value)}
          disabled={isSubmitting}
          maxLength={1000}
        />
        <div className="field-footer">
          <span className="field-error">{errors.message || ''}</span>
          <span>{formData.message.trim().length} / 1000 characters</span>
        </div>
      </div>

      <div className="form-actions">
        {onCancel && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default FeedbackForm;
