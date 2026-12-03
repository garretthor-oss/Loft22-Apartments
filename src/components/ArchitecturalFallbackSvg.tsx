import type { RoomPhoto } from '../types.ts';

interface ArchitecturalFallbackSvgProps {
  kind: RoomPhoto['fallbackKind'];
  label: string;
}

export function ArchitecturalFallbackSvg({ kind, label }: ArchitecturalFallbackSvgProps) {
  if (kind === 'kitchen') {
    return (
      <svg
        viewBox="0 0 800 500"
        className="h-full w-full block"
        role="img"
        aria-label={label}
      >
        <rect width="800" height="340" fill="#F4F0E8" />
        <polygon points="0,340 800,340 800,500 0,500" fill="#C4B49F" />
        <rect x="450" y="110" width="280" height="230" fill="#FFFFFF" stroke="#D8D0C4" />
        <rect x="465" y="130" width="72" height="175" rx="4" fill="#9AA4AE" />
        <rect x="550" y="130" width="165" height="68" fill="#F4F0E8" stroke="#D8D0C4" />
        <rect x="550" y="235" width="165" height="105" fill="#F4F0E8" stroke="#D8D0C4" />
        <ellipse cx="280" cy="410" rx="190" ry="42" fill="#E6DFD5" />
        <rect x="130" y="295" width="240" height="72" rx="12" fill="#FFFFFF" stroke="#D5CEC4" />
        <rect x="210" y="385" width="120" height="22" rx="6" fill="#B85D3B" />
      </svg>
    );
  }

  if (kind === 'living') {
    return (
      <svg
        viewBox="0 0 800 500"
        className="h-full w-full block"
        role="img"
        aria-label={label}
      >
        <rect width="800" height="345" fill="#EFECE6" />
        <polygon points="0,345 800,345 800,500 0,500" fill="#BFAEA0" />
        <rect x="490" y="95" width="190" height="155" rx="4" fill="#D8E8F2" stroke="#FFFFFF" strokeWidth="8" />
        <polygon points="498,242 545,180 595,220 635,175 672,242" fill="#9EB4C2" />
        <rect x="110" y="235" width="210" height="22" rx="4" fill="#6E4E3A" />
        <rect x="145" y="155" width="140" height="76" rx="4" fill="#181C20" />
        <rect x="330" y="280" width="270" height="80" rx="14" fill="#FAF9F6" stroke="#D5CEC4" />
      </svg>
    );
  }

  if (kind === 'primary-bed') {
    return (
      <svg
        viewBox="0 0 800 500"
        className="h-full w-full block"
        role="img"
        aria-label={label}
      >
        <rect width="800" height="345" fill="#F2EDE6" />
        <polygon points="0,345 800,345 800,500 0,500" fill="#C3B39E" />
        <rect x="90" y="95" width="125" height="250" fill="#FAF9F6" stroke="#D6CEC2" />
        <rect x="290" y="135" width="170" height="190" fill="#FFFFFF" stroke="#D6CEC2" />
        <line x1="375" y1="135" x2="375" y2="325" stroke="#D6CEC2" strokeWidth="2" />
        <rect x="440" y="230" width="240" height="125" rx="10" fill="#C6A98B" />
        <rect x="430" y="285" width="260" height="90" rx="10" fill="#FFFFFF" stroke="#D6CEC2" />
        <rect x="430" y="325" width="260" height="50" rx="8" fill="#E9E2D7" />
      </svg>
    );
  }

  if (kind === 'secondary-bed') {
    return (
      <svg
        viewBox="0 0 800 500"
        className="h-full w-full block"
        role="img"
        aria-label={label}
      >
        <rect width="800" height="345" fill="#F4EFE8" />
        <polygon points="0,345 800,345 800,500 0,500" fill="#BEAE9A" />
        <rect x="480" y="95" width="185" height="160" rx="4" fill="#DCEAF2" stroke="#FFFFFF" strokeWidth="8" />
        <rect x="190" y="220" width="240" height="130" rx="12" fill="#E4DDD3" />
        <rect x="180" y="280" width="260" height="95" rx="10" fill="#FFFFFF" stroke="#D6CEC2" />
        <rect x="180" y="322" width="260" height="53" rx="8" fill="#DFD6C9" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 800 500"
      className="h-full w-full block"
      role="img"
      aria-label={label}
    >
      <rect width="800" height="350" fill="#F6F3EE" />
      <polygon points="0,350 800,350 800,500 0,500" fill="#C2B29D" />
      <rect x="440" y="95" width="280" height="255" fill="#FFFFFF" stroke="#D8D0C4" />
      <rect x="545" y="105" width="165" height="235" fill="#E3EEF2" opacity="0.7" stroke="#9AA4AE" strokeWidth="3" />
      <rect x="455" y="235" width="85" height="115" fill="#FFFFFF" stroke="#D8D0C4" />
      <ellipse cx="498" cy="175" rx="24" ry="36" fill="#DCE6EC" stroke="#B85D3B" strokeWidth="3" />
    </svg>
  );
}
