interface StatusMessageProps {
  kind: 'loading' | 'error' | 'empty';
  message: string;
  onRetry?: () => void;
}

const StatusMessage = ({ kind, message, onRetry }: StatusMessageProps) => (
  <div
    className={`status status-${kind}`}
    role={kind === 'error' ? 'alert' : kind === 'loading' ? 'status' : undefined}
  >
    <p>{message}</p>
    {onRetry && (
      <button type="button" onClick={onRetry}>
        Try again
      </button>
    )}
  </div>
);

export default StatusMessage;
