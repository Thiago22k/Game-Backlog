import { useState, useCallback } from 'react';
import { Star } from 'lucide-react';

/**
 * Half-star rating component using Lucide's Star icon.
 * Supports values: 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5
 */
const StarRating = ({ rating, onRate, interactive = true, size = 20, gap = 2 }) => {
  const [hoverRating, setHoverRating] = useState(0);

  const displayRating = hoverRating || rating || 0;

  // Color based on the displayed rating value
  const getColor = (value) => {
    if (value <= 2) return '#ef4444';                 // red-500 — 0.5 to 2
    if (value <= 3.5) return '#f97316';              // orange-500 — 2.5 to 3.5
    return 'var(--status-success, #4dd4ac)';         // 4 to 5
  };

  const accentColor =
    displayRating > 0 ? getColor(displayRating) : 'var(--text-muted, #736d6d)';

  const getFill = (star) => {
    if (displayRating >= star) return 'full';
    if (displayRating >= star - 0.5) return 'half';
    return 'empty';
  };

  const handleMouseMove = useCallback(
    (e, star) => {
      if (!interactive) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const isLeftHalf = e.clientX - rect.left < rect.width / 2;
      setHoverRating(isLeftHalf ? star - 0.5 : star);
    },
    [interactive]
  );

  const handleClick = useCallback(
    (e, star) => {
      if (!interactive) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const isLeftHalf = e.clientX - rect.left < rect.width / 2;
      const value = isLeftHalf ? star - 0.5 : star;
      onRate(value);
    },
    [interactive, onRate]
  );

  return (
    <div
      className="flex items-center"
      style={{ gap: `${gap}px` }}
      onMouseLeave={() => interactive && setHoverRating(0)}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const fill = getFill(star);

        return (
          <div
            key={star}
            className={`relative ${interactive ? 'cursor-pointer' : 'cursor-default'}`}
            style={{ width: `${size}px`, height: `${size}px` }}
            onMouseMove={(e) => handleMouseMove(e, star)}
            onClick={(e) => handleClick(e, star)}
          >
            {/* Base star — carbón cálido */}
            <Star
              size={size}
              className="absolute inset-0 transition-transform duration-100"
              style={{
                color: 'var(--bg-hover, #353030)',
                fill: 'var(--bg-hover, #353030)',
              }}
            />

            {/* Filled star — clipped based on fill state */}
            {fill !== 'empty' && (
              <span
                className="absolute inset-0 overflow-hidden transition-all duration-100"
                style={{
                  clipPath: fill === 'half' ? 'inset(0 50% 0 0)' : 'none',
                }}
              >
                <Star
                  size={size}
                  style={{ color: accentColor, fill: accentColor }}
                  className={
                    interactive ? 'transition-transform duration-100 hover:scale-110' : ''
                  }
                />
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default StarRating;