import { useState } from 'react';
import type { RoomPhoto } from '../types.ts';
import { ArchitecturalFallbackSvg } from './ArchitecturalFallbackSvg.tsx';

interface DriveImageProps {
  src: string;
  fallbackSrc: string;
  alt: string;
  fallbackKind: RoomPhoto['fallbackKind'];
  className?: string;
  loading?: 'eager' | 'lazy';
}

export function DriveImage({
  src,
  fallbackSrc,
  alt,
  fallbackKind,
  className = '',
  loading = 'lazy',
}: DriveImageProps) {
  const [stage, setStage] = useState<'primary' | 'secondary' | 'svg'>('primary');

  const handleError = () => {
    if (stage === 'primary' && fallbackSrc && fallbackSrc !== src) {
      setStage('secondary');
    } else {
      setStage('svg');
    }
  };

  const activeSrc = stage === 'primary' ? src : fallbackSrc;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#EAE6DF] dark:bg-[#111418]">
      <ArchitecturalFallbackSvg kind={fallbackKind} label={alt} />
      {stage !== 'svg' && (
        <img
          src={activeSrc}
          alt={alt}
          loading={loading}
          referrerPolicy="no-referrer"
          onError={handleError}
          className={`absolute inset-0 z-10 h-full w-full object-cover ${className}`}
        />
      )}
    </div>
  );
}
