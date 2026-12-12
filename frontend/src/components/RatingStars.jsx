import { Star } from 'lucide-react';

function RatingStars({ value = 0, onChange, interactive = false, size = 18 }) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div
      className="rating-stars"
      role={interactive ? 'radiogroup' : 'img'}
      aria-label={`Rating: ${value} out of 5 stars`}
    >
      {stars.map((star) => {
        const filled = star <= value;

        if (!interactive) {
          return (
            <Star
              key={star}
              size={size}
              fill={filled ? '#fbbf24' : 'none'}
              color={filled ? '#fbbf24' : '#4b5563'}
              aria-hidden="true"
            />
          );
        }

        return (
          <button
            key={star}
            type="button"
            className="star-btn"
            onClick={() => onChange && onChange(star)}
            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
            aria-checked={value === star}
            role="radio"
          >
            <Star
              size={size}
              fill={filled ? '#fbbf24' : 'none'}
              color={filled ? '#fbbf24' : '#6b7280'}
            />
          </button>
        );
      })}
    </div>
  );
}

export default RatingStars;
