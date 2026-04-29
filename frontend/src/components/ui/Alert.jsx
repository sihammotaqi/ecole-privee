import React from 'react';
import { classNames } from '../../utils/classNames';
import { 
  CheckCircleIcon, 
  ExclamationTriangleIcon, 
  InformationCircleIcon, 
  XCircleIcon 
} from '@heroicons/react/20/solid';

export const Alert = ({ type = 'info', title, children, className }) => {
  const types = {
    success: {
      bg: 'bg-green-50 dark:bg-green-500/10',
      border: 'border-green-200 dark:border-green-500/20',
      iconColor: 'text-green-400 dark:text-green-500',
      textColor: 'text-green-800 dark:text-green-200',
      titleColor: 'text-green-800 dark:text-green-300',
      icon: CheckCircleIcon,
    },
    error: {
      bg: 'bg-rose-50 dark:bg-rose-500/10',
      border: 'border-rose-200 dark:border-rose-500/20',
      iconColor: 'text-rose-400 dark:text-rose-500',
      textColor: 'text-rose-800 dark:text-rose-200',
      titleColor: 'text-rose-800 dark:text-rose-300',
      icon: XCircleIcon,
    },
    warning: {
      bg: 'bg-amber-50 dark:bg-amber-500/10',
      border: 'border-amber-200 dark:border-amber-500/20',
      iconColor: 'text-amber-400 dark:text-amber-500',
      textColor: 'text-amber-800 dark:text-amber-200',
      titleColor: 'text-amber-800 dark:text-amber-300',
      icon: ExclamationTriangleIcon,
    },
    info: {
      bg: 'bg-blue-50 dark:bg-blue-500/10',
      border: 'border-blue-200 dark:border-blue-500/20',
      iconColor: 'text-blue-400 dark:text-blue-500',
      textColor: 'text-blue-800 dark:text-blue-200',
      titleColor: 'text-blue-800 dark:text-blue-300',
      icon: InformationCircleIcon,
    },
  };

  const current = types[type] || types.info;
  const Icon = current.icon;

  return (
    <div className={classNames(`rounded-xl border p-4`, current.bg, current.border, className)}>
      <div className="flex">
        <div className="flex-shrink-0">
          <Icon className={classNames("h-5 w-5", current.iconColor)} aria-hidden="true" />
        </div>
        <div className="ml-3">
          {title && <h3 className={classNames("text-sm font-medium", current.titleColor)}>{title}</h3>}
          <div className={classNames("text-sm", title ? "mt-2" : "", current.textColor)}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Alert;
