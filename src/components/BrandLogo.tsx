import React from 'react';

interface BrandLogoProps {
  className?: string;
}

/**
 * Brand Emblem for Printil using the crisp HD version of the attached logo image.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'w-9 h-9' }) => {
  return (
    <img
      src="/src/assets/images/logo_printil_hd_1797259492274.jpg"
      alt="Logo Printil"
      className={`rounded-xl object-cover shrink-0 shadow-xs ${className}`}
    />
  );
};
