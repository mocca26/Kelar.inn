import React, { useState } from 'react';
import type { AtkProduct } from '../types';
import { Icon } from './Icon';

interface ProductVisualProps {
  imageSrc?: string;
  visualType?: AtkProduct['visualType'];
  alt: string;
  iconName?: string;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  imageSrc,
  visualType = 'image',
  alt,
  iconName = 'inventory_2',
  className = 'w-full h-full object-cover',
}) => {
  const [imgError, setImgError] = useState(false);

  if (visualType === 'manila') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#faf8ff] to-[#eaedff] flex items-center justify-center p-3">
        <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-sm" aria-label={alt}>
          <rect x="20" y="16" width="66" height="86" rx="6" fill="#316bf3" transform="rotate(-8 53 59)" />
          <rect x="26" y="18" width="66" height="86" rx="6" fill="#36aa9d" transform="rotate(-2 59 61)" />
          <rect x="32" y="20" width="66" height="86" rx="6" fill="#ffb693" transform="rotate(4 65 63)" />
          <rect x="36" y="22" width="66" height="86" rx="6" fill="#ff6b00" transform="rotate(8 69 65)" />
          <rect x="44" y="34" width="46" height="10" rx="3" fill="#ffffff" fillOpacity="0.9" transform="rotate(8 67 39)" />
        </svg>
      </div>
    );
  }

  if (imageSrc && !imgError) {
    return (
      <img
        src={imageSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={className}
      />
    );
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-[#f2f3ff] to-[#dae2fd] flex flex-col items-center justify-center p-3 text-[#5a4136]">
      <Icon name={iconName} className="text-[32px] text-[#ff6b00]" />
    </div>
  );
};
