interface LoaderProps {
  message?: string;
}

const Loader = ({ message = "Loading..." }: LoaderProps) => {
  return (
    <div className="se-loader" role="status" aria-live="polite">
      <div className="se-loader__spinner" />
      <span className="se-loader__srOnly">{message}</span>
      <p className="se-loader__message">{message}</p>
    </div>
  );
};

export default Loader;
