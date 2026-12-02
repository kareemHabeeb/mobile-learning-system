const LoadingSpinner = ({ message = 'Loading...' }) => (
  <div className="loading-wrap">
    <div className="spinner" />
    <p style={{ margin: 0 }}>{message}</p>
  </div>
);

export default LoadingSpinner;
