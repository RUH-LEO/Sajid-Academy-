import React from 'react';

interface ZeelaEmblemProps {
  className?: string;
}

/**
 * Original ZEELA geometric Z emblem (Asset A).
 * Inherits current text color (champagne #EDCA89 in dark, bronze #92611D in light).
 */
export const ZeelaEmblem: React.FC<ZeelaEmblemProps> = ({ className = 'h-8 w-8' }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 40"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M5 4H38L25.2 17H19L29 7H3z M35 36H2L14.8 23H21L11 33H37z M3 10h20l-3.1 3H1z M37 30H17l3.1-3H39z" />
      <circle cx="20" cy="20" r="2.65" />
    </svg>
  );
};
