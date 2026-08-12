const StatCard = ({
  title,
  value,
  icon: Icon,
  subtitle = "",
  onClick
}) => {
  return (
    <div
      className={`stat-card ${
        onClick ? "stat-card-clickable" : ""
      }`}
      onClick={onClick}
    >
      <div className="stat-card-header">

        <span className="stat-card-title">
          {title}
        </span>

        {Icon && (
          <div className="stat-card-icon">
            <Icon size={31} />
          </div>
        )}

      </div>

      <div className="stat-card-value">
        {value}
      </div>

      {subtitle && (
        <div className="stat-card-subtitle">
          {subtitle}
        </div>
      )}
    </div>
  );
};

export default StatCard;