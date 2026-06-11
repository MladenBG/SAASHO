"use client";
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  className = '',
  disabled,
  style = {},
  ...props
}: ButtonProps) {
  
  const classNames = `btn-custom btn-${variant} btn-${size} ${className}`;

  return (
    <button
      disabled={disabled || isLoading}
      className={classNames}
      style={{
        opacity: disabled || isLoading ? 0.6 : 1,
        pointerEvents: disabled || isLoading ? 'none' : 'auto',
        ...style
      }}
      {...props}
    >
      {/* Glossy overlay effect */}
      <div 
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to bottom, rgba(255,255,255,0.1), transparent)',
          opacity: 0,
          transition: 'opacity 0.3s',
          pointerEvents: 'none'
        }}
        className="btn-glossy-overlay"
      ></div>
      
      {isLoading ? (
        <span style={{ display: 'flex', alignItems: 'center', gap: '10px', position: 'relative', zIndex: 1 }}>
          <svg 
            style={{
              animation: 'spin 1s linear infinite',
              width: '20px',
              height: '20px'
            }} 
            xmlns="http://www.w3.org/2000/svg" 
            fill="none" 
            viewBox="0 0 24 24"
          >
            <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Wait a sec!!!
        </span>
      ) : (
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px', position: 'relative', zIndex: 1 }}>
          {leftIcon}
          {children}
        </span>
      )}
    </button>
  );
}

