import React, { forwardRef } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  fullWidth?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, fullWidth, className = '', ...props }, ref) => {
    const inputClasses = `w-full px-3.5 py-2.5 border rounded-lg transition-all duration-200 
      ${error 
        ? 'border-red-500 focus:ring-2 focus:ring-red-500 focus:border-transparent' 
        : 'border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent'
      }
      disabled:bg-gray-100 disabled:cursor-not-allowed
      ${className}`;

    return (
      <div className={fullWidth ? 'w-full' : ''}>
        {label && (
          <label className="block mb-2 text-sm font-medium text-gray-700">
            {label}
            {props.required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        <input ref={ref} className={inputClasses} {...props} />
        {error && (
          <p className="mt-1 text-sm text-red-600">{error}</p>
        )}
        {!error && helperText && (
          <p className="mt-1 text-sm text-gray-500">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
