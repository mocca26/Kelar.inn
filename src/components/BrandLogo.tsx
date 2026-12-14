import React from 'react';

interface BrandLogoProps {
  className?: string;
}

/**
 * Brand Emblem for Printil using the crisp HD logo zoomed edge-to-edge
 * inside a rounded container so no dark outer frame is visible.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'w-9 h-9' }) => {
  return (
    <div
      className={`rounded-xl overflow-hidden bg-[#f25c05] shrink-0 shadow-xs ${className}`}
    >
      <img
        src="/src/assets/images/logo_printil_hd_1797259492274.jpg"
        alt="Logo Printil"
        className="w-full h-full object-cover scale-[1.36] -translate-y-[2%]"
      />
    </div>
  );
};
