import { Moon, Sun } from 'lucide-react';

interface NavbarProps {
  isDark: boolean;
  onToggleDark: () => void;
}

export function Navbar({ isDark, onToggleDark }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E2DC] bg-[#FAF9F6]/95 backdrop-blur-md dark:border-[#2B323D] dark:bg-[#111418]/95">
      <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between gap-8 px-5 sm:px-8">
        <a
          href="#"
          className="font-display text-lg font-bold tracking-tight text-[#181C20] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B85D3B] dark:text-[#F3F1EC]"
        >
          Loft22 Apartments
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57606A] dark:text-[#A0A8B3]"
        >
          <a
            href="#availability"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#181C20] hover:underline underline-offset-4 dark:hover:text-[#F3F1EC]"
          >
            Availability
          </a>
          <a
            href="#tour"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#181C20] hover:underline underline-offset-4 dark:hover:text-[#F3F1EC]"
          >
            Tour &amp; Photos
          </a>
          <a
            href="#features"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#181C20] hover:underline underline-offset-4 dark:hover:text-[#F3F1EC]"
          >
            Features
          </a>
          <a
            href="#apply"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#181C20] hover:underline underline-offset-4 dark:hover:text-[#F3F1EC]"
          >
            Apply
          </a>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleDark}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E2DC] bg-white text-[#181C20] transition-colors duration-150 hover:border-[#B85D3B] hover:text-[#B85D3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B85D3B] dark:border-[#2B323D] dark:bg-[#1A1F27] dark:text-[#F3F1EC] dark:hover:border-[#E08A68] dark:hover:text-[#E08A68]"
          >
            {isDark ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <a
            href="#apply"
            className="inline-flex items-center justify-center rounded-lg bg-[#B85D3B] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#9E4C2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B85D3B] dark:bg-[#C66B49] dark:hover:bg-[#B25A39]"
          >
            Apply Now
          </a>
        </div>
      </div>
    </header>
  );
}
