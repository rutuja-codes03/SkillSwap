const StarRating = ({ value, onChange, readOnly = false }) => {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readOnly}
          onClick={() => !readOnly && onChange && onChange(star)}
          className={`text-2xl ${star <= value ? 'text-yellow-400' : 'text-gray-300'} ${
            !readOnly ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'
          }`}
        >
          ★
        </button>
      ))}
    </div>
  );
};

export default StarRating;
