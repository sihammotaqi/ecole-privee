import React from 'react';
import { classNames } from '../../utils/classNames';

export const Select = React.forwardRef(({ label, error, className, id, children, ...props }, ref) => {
  const selectId = id || Math.random().toString(36).substr(2, 9);
  
  return (
    <div className={className}>
      {label && (
        <label htmlFor={selectId} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          {label}
        </label>
      )}
      <select
        id={selectId}
        ref={ref}
        className={classNames(
          "block w-full rounded-xl border-0 py-2.5 px-3 text-gray-900 dark:text-white shadow-sm ring-1 ring-inset focus:ring-2 focus:ring-inset sm:text-sm sm:leading-6 transition-all bg-white dark:bg-gray-900 appearance-none",
          error 
            ? "ring-rose-500 focus:ring-rose-500" 
            : "ring-gray-300 dark:ring-gray-700 focus:ring-blue-600 dark:focus:ring-blue-500"
        )}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p className="mt-1.5 text-sm text-rose-600 dark:text-rose-400" id={`${selectId}-error`}>
          {error}
        </p>
      )}
    </div>
  );
});

Select.displayName = 'Select';

export default Select;
