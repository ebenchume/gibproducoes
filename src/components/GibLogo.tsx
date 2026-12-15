interface GibLogoProps {
  className?: string;
  variant?: 'dark' | 'light';
}

export function GibLogo({ className = 'w-9 h-9', variant = 'dark' }: GibLogoProps) {
  const primary = variant === 'dark' ? '#14532D' : '#FFFFFF';
  const accent = variant === 'dark' ? '#B45309' : '#F59E0B';
  const stroke = variant === 'dark' ? '#14532D' : '#E5E7EB';

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="GIB Logotipo"
      role="img"
    >
      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="10"
        stroke={stroke}
        strokeOpacity={variant === 'dark' ? '0.2' : '0.35'}
        strokeWidth="1.5"
      />
      {/* Stylized Cashew Leaf Crest */}
      <path
        d="M15 17C15 11.8 19.6 8.5 25.5 9.5C24.5 14.8 20.5 18 15 17Z"
        fill={primary}
      />
      <path
        d="M17.2 15.6C19.6 13.8 22 12 24.4 10.6"
        stroke={variant === 'dark' ? '#FAFAF7' : '#14532D'}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Stylized Cashew Kernel Silhouette */}
      <path
        d="M27.5 14.5C33.8 14.5 38 19.2 38 25.4C38 32.8 31.8 38.5 23.8 38.5C17.2 38.5 12.2 34.4 12.2 29.2C12.2 26 14.2 24 16.9 24C19.2 24 20.4 25.6 21.8 26.8C23.1 28 24.8 28.4 26.6 27.6C29.4 26.4 30.2 23 28.6 20.7C27.5 19.1 25.6 18.2 24.8 17C24 15.8 25.4 14.5 27.5 14.5Z"
        fill={accent}
      />
      {/* Subtle geometric seam inside kernel */}
      <path
        d="M19.8 32.8C23.4 34.1 28.2 32.5 30.8 28.8"
        stroke={variant === 'dark' ? '#FFFBEB' : '#14532D'}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
