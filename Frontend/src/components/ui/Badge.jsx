import React from 'react';
import { cn } from '../../lib/utils';

const Badge = React.forwardRef(({ className, status, children, ...props }, ref) => {
  const statusStyles = {
    // success = available / paid
    success: "bg-status-success/10 text-status-success border-status-success/20",
    // warning = reserved / pending
    warning: "bg-status-warning/10 text-status-warning border-status-warning/20",
    // danger = occupied / unpaid
    danger: "bg-status-danger/10 text-status-danger border-status-danger/20",
    // neutral = maintenance
    neutral: "bg-status-neutral/10 text-status-neutral border-status-neutral/20",
    // default
    default: "bg-brand-silver/10 text-brand-ink border-brand-silver/20",
  };

  const currentStyle = statusStyles[status] || statusStyles.default;

  return (
    <div
      ref={ref}
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2",
        currentStyle,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
});

Badge.displayName = "Badge";

export { Badge };
export default Badge;
