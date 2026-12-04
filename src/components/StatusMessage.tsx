import type { ReactNode } from 'react';
import { Link } from 'react-router';

interface StatusMessageProps {
  kind: 'error' | 'empty';
  title: string;
  message?: string;
  icon?: ReactNode;
  onRetry?: () => void;
  action?: { to: string; label: string };
}

const buttonClass =
  'mt-2 inline-flex min-h-11 cursor-pointer items-center rounded-full bg-accent px-5.5 text-[15px] font-semibold text-on-accent';

const StatusMessage = ({ kind, title, message, icon, onRetry, action }: StatusMessageProps) => (
  <div
    role={kind === 'error' ? 'alert' : undefined}
    className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line-strong px-6 py-14 text-center sm:py-18"
  >
    {icon && (
      <div className="flex size-16 items-center justify-center rounded-full bg-raised text-accent sm:size-18">
        {icon}
      </div>
    )}
    <h2 className="font-display text-xl font-semibold sm:text-2xl">{title}</h2>
    {message && <p className="max-w-md text-ink-soft">{message}</p>}
    {onRetry && (
      <button type="button" onClick={onRetry} className={buttonClass}>
        Try again
      </button>
    )}
    {action && (
      <Link to={action.to} className={buttonClass}>
        {action.label}
      </Link>
    )}
  </div>
);

export default StatusMessage;
