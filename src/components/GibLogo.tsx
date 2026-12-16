import { useState } from 'react';

interface GibLogoProps {
  className?: string;
  variant?: 'dark' | 'light';
}

export const GIB_LOGO_SRC = '/assets/aistudio/image_92e15f64_816b5a54.jpg';

export function GibLogo({ className = 'w-10 h-10', variant = 'dark' }: GibLogoProps) {
  const [imgError, setImgError] = useState(false);

  const frameClass =
    variant === 'light'
      ? 'bg-white border border-stone-700/60'
      : 'bg-white border border-stone-200';

  if (imgError) {
    return (
      <div
        className={`${className} ${frameClass} rounded-lg flex items-center justify-center font-display font-bold text-xs text-[#14532D] shrink-0`}
        aria-label="G&BM Logotipo"
      >
        G&amp;BM
      </div>
    );
  }

  return (
    <div
      className={`${className} ${frameClass} rounded-lg overflow-hidden flex items-center justify-center shrink-0`}
    >
      <img
        src={GIB_LOGO_SRC}
        alt="G&BM — Gil e Benedito Massingue"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="w-full h-full object-contain"
      />
    </div>
  );
}
