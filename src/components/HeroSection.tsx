import { ArrowRight, MapPin } from 'lucide-react';
import { ROOM_PHOTOS } from '../data/propertyData.ts';
import { DriveImage } from './DriveImage.tsx';

interface HeroSectionProps {
  openCount: number;
}

export function HeroSection({ openCount }: HeroSectionProps) {
  const heroPhoto = ROOM_PHOTOS[0];

  return (
    <section className="border-b border-[#E5E2DC] bg-gradient-to-b from-white to-[#FAF9F6] py-12 lg:py-16">
      <div className="mx-auto grid max-w-[1180px] grid-cols-1 items-stretch gap-10 px-5 sm:px-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <p className="mb-4 text-xs font-semibold tracking-wide text-[#2A604F]">
              Move-In Ready &middot; {openCount} {openCount === 1 ? 'Door' : 'Doors'} Available &middot; New Construction
            </p>

            <h1 className="font-display text-balance text-4xl font-extrabold tracking-tight text-[#181C20] sm:text-5xl lg:text-[3.1rem] lg:leading-[1.1]">
              Brand-New 3-Bedroom Apartments in North Phoenix
            </h1>

            <div className="mt-6 rounded-xl border border-[#E5E2DC] bg-white p-4">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-display text-2xl font-extrabold text-[#B85D3B] tabular-nums">
                  $1,995 <span className="text-base font-semibold text-[#57606A]">/ mo + fees</span>
                </span>
                <span className="text-sm font-medium text-[#181C20]">
                  &middot; 3 Bed, 2 Bath &middot; ~950 Sq. Ft.
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#57606A]">
                Base rent is $1,995/mo. Monthly admin, trash, and landscaping fees ($105/mo combined) bring the total monthly payment to $2,100/mo.
              </p>
            </div>

            <p className="mt-5 text-base leading-relaxed text-[#57606A]">
              Step into one of our brand-new 3-bedroom, 2-full-bathroom residences (1 primary suite plus 2 full secondary bedrooms, all with sliding closet doors). Enjoy an open-concept layout, luxury vinyl plank flooring throughout, stainless steel appliances, and your own in-unit stacking washer and dryer.
            </p>
          </div>

          <div className="mt-8">
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#availability"
                className="inline-flex items-center gap-2 rounded-lg bg-[#B85D3B] px-5 py-3 text-sm font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#9E4C2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B85D3B]"
              >
                View Available Doors
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#tour"
                className="inline-flex items-center justify-center rounded-lg border border-[#E5E2DC] bg-white px-5 py-3 text-sm font-semibold text-[#181C20] whitespace-nowrap transition-colors duration-150 hover:border-[#B85D3B] hover:text-[#B85D3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B85D3B]"
              >
                Watch Video Tour
              </a>
            </div>

            <div className="mt-5 flex items-center gap-2 text-xs font-medium text-[#57606A]">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#B85D3B]" aria-hidden="true" />
              <span>13400 N 22nd St, Phoenix, AZ 85022 &middot; 8-Unit Boutique Community (4 Upstairs + 4 Downstairs)</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#E5E2DC] bg-white">
            <div className="relative aspect-[16/11] w-full flex-1 lg:min-h-[360px]">
              <DriveImage
                src={heroPhoto.imgUrl}
                fallbackSrc={heroPhoto.fallbackUrl}
                alt={heroPhoto.title}
                fallbackKind={heroPhoto.fallbackKind}
                loading="eager"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E2DC] bg-white px-5 py-4">
              <div>
                <p className="font-display text-sm font-bold text-[#181C20]">
                  Open-Concept Kitchen &amp; Living
                </p>
                <p className="text-xs text-[#57606A]">
                  White cabinetry &middot; Stainless double-door fridge &middot; ~950 sq. ft.
                </p>
              </div>
              <a
                href="#tour"
                className="rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3.5 py-2 text-xs font-semibold text-[#181C20] whitespace-nowrap transition-colors duration-150 hover:border-[#B85D3B] hover:text-[#B85D3B]"
              >
                Explore 5 Room Photos
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
