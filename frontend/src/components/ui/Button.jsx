import React from 'react';
import { classNames } from '../../utils/classNames';

export const Button = ({ children, variant = 'primary', className, ...props }) => {
  const baseClasses = "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold shadow-sm transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-500 focus-visible:outline-blue-600 shadow-blue-500/20",
    secondary: "bg-white dark:bg-gray-800 text-gray-900 dark:text-white ring-1 ring-inset ring-gray-300 dark:ring-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50",
    danger: "bg-rose-600 text-white hover:bg-rose-500 focus-visible:outline-rose-600 shadow-rose-500/20",
    success: "bg-green-600 text-white hover:bg-green-500 focus-visible:outline-green-600 shadow-green-500/20",
    ghost: "bg-transparent text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 shadow-none",
  };

  return (
    <button
      className={classNames(baseClasses, variants[variant] || variants.primary, className)}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
