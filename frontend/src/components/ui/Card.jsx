import React from 'react';
import { classNames } from '../../utils/classNames';

export const Card = ({ children, className, padding = 'p-6' }) => {
  return (
    <div className={classNames(
      "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden",
      className
    )}>
      <div className={padding}>
        {children}
      </div>
    </div>
  );
};

export default Card;
