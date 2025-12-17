import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  isLoading?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  isLoading, 
  className = '', 
  disabled, 
  size = 'md',
  ...props 
}) => {
  const sizeStyles = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-5 py-2.5 text-sm",
    lg: "px-7 py-3 text-base"
  };

  // Changed rounded-full to rounded-md (or rounded-lg) to match design system
  const baseStyles = `rounded-md font-semibold tracking-wide transition-all duration-200 flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-premium-bg active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed uppercase ${sizeStyles[size]}`;
  
  const variants = {
    // Primary: Solid Violet with shadow
    primary: "bg-premium-accent text-white shadow-[0px_4px_12px_rgba(105,108,255,0.4)] hover:bg-[#5f62e6] hover:shadow-[0px_6px_16px_rgba(105,108,255,0.5)] border-transparent",
    
    // Secondary: Dark grey/blueish
    secondary: "bg-[#383b4e] text-gray-200 hover:bg-[#43475d] border border-transparent shadow-md",
    
    // Danger: Red
    danger: "bg-[#FF3E1D] text-white shadow-[0px_4px_12px_rgba(255,62,29,0.4)] hover:bg-[#e6381a]",
    
    // Ghost: Transparent with hover
    ghost: "bg-transparent hover:bg-white/5 text-premium-muted hover:text-white"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <>
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Processing
        </>
      ) : children}
    </button>
  );
};