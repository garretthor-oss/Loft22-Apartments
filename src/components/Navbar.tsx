export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E2DC] bg-[#FAF9F6]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between gap-8 px-5 sm:px-8">
        <a
          href="#"
          className="font-display text-lg font-bold tracking-tight text-[#181C20] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B85D3B]"
        >
          Loft22 Apartments
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57606A]"
        >
          <a
            href="#availability"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#181C20] hover:underline underline-offset-4"
          >
            Availability
          </a>
          <a
            href="#tour"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#181C20] hover:underline underline-offset-4"
          >
            Tour &amp; Photos
          </a>
          <a
            href="#features"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#181C20] hover:underline underline-offset-4"
          >
            Features
          </a>
          <a
            href="#apply"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#181C20] hover:underline underline-offset-4"
          >
            Apply
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <a
            href="#apply"
            className="inline-flex items-center justify-center rounded-lg bg-[#B85D3B] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#9E4C2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B85D3B]"
          >
            Apply Now
          </a>
        </div>
      </div>
    </header>
  );
}
