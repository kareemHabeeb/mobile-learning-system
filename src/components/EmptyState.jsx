const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="empty-state">
    {Icon && (
      <div style={{ marginBottom: '0.75rem', color: 'var(--secondary)' }}>
        <Icon size={36} />
      </div>
    )}
    <h3 style={{ margin: '0 0 0.35rem', color: 'var(--text)' }}>{title}</h3>
    {description && <p style={{ margin: '0 0 1rem', fontSize: '0.92rem' }}>{description}</p>}
    {action}
  </div>
);

export default EmptyState;
