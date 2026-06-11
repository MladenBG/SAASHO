"use client";
import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
  label?: string;
  error?: string;
}

export default function Input({
  icon,
  label,
  error,
  className = '',
  ...props
}: InputProps) {
  return (
    <div className="input-group">
      {label && (
        <label className="input-label">
          {label}
        </label>
      )}
      
      <div className="input-container">
        <div className="input-glow-wrapper">
          <input
            className={`input-custom ${icon ? 'input-custom-with-icon' : ''} ${className}`}
            {...props}
          />
          {icon && (
            <div className="input-icon-prefix">
              {icon}
            </div>
          )}
        </div>
      </div>

      {error && (
        <p className="input-error-text">{error}</p>
      )}
    </div>
  );
}

