import { useState } from 'react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackInitials?: string;
  fallbackIcon?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackInitials,
  fallbackIcon = 'person',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-light-surface-container text-light-on-surface font-headline ${className}`}
      >
        {fallbackInitials ? (
          <span>{fallbackInitials}</span>
        ) : (
          <span className="material-symbols-outlined text-light-outline" aria-hidden="true">
            {fallbackIcon}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
