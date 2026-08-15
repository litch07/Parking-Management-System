import React from 'react';
import { cn } from '../../lib/utils';

const Select = React.forwardRef(({ className, label, error, children, ...props }, ref) => {
  return (
    <div className="w-full">
      {label && (
        <label className="mb-1 block text-sm font-medium text-brand-ink">
          {label}
        </label>
      )}
      <select
        className={cn(
          "flex h-10 w-full rounded-md border border-brand-silver/50 bg-white px-3 py-2 text-sm text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-blue disabled:cursor-not-allowed disabled:opacity-50",
          error && "border-status-danger focus:ring-status-danger",
          className
        )}
        ref={ref}
        {...props}
      >
        {children}
      </select>
      {error && <p className="mt-1 text-sm text-status-danger">{error}</p>}
    </div>
  );
});

Select.displayName = "Select";

export { Select };
