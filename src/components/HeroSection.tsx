import { ArrowRight, MapPin } from 'lucide-react';
import { ROOM_PHOTOS } from '../data/propertyData.ts';
import { DriveImage } from './DriveImage.tsx';

interface HeroSectionProps {
  openCount: number;
}

export function HeroSection({ openCount }: HeroSectionProps) {
  const heroPhoto = ROOM_PHOTOS[0];

  return (
    <section className="border-b border-[#E5E2DC] bg-gradient-to-b from-white to-[#FAF9F6] py-12 lg:py-16 dark:border-[#2B323D] dark:from-[#161A20] dark:to-[#111418]">
      <div className="mx-auto grid max-w-[1180px] grid-cols-1 items-stretch gap-10 px-5 sm:px-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <p className="mb-4 text-xs font-semibold tracking-wide text-[#2A604F] dark:text-[#5DC4A1]">
              Move-In Ready &middot; {openCount} {openCount === 1 ? 'Door' : 'Doors'} Available &middot; New Construction
            </p>

            <h1 className="font-display text-balance text-4xl font-extrabold tracking-tight text-[#181C20] sm:text-5xl lg:text-[3.1rem] lg:leading-[1.1] dark:text-[#F3F1EC]">
              Brand-New 3-Bedroom Apartments in North Phoenix
            </h1>

            <div className="mt-6 rounded-xl border border-[#E5E2DC] bg-white p-4 dark:border-[#2B323D] dark:bg-[#1A1F27]">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-display text-2xl font-extrabold text-[#B85D3B] tabular-nums dark:text-[#E08A68]">
                  $1,995 <span className="text-base font-semibold text-[#57606A] dark:text-[#A0A8B3]">/ mo + fees</span>
                </span>
                <span className="text-sm font-medium text-[#181C20] dark:text-[#F3F1EC]">
                  &middot; 3 Bed, 2 Bath &middot; ~950 Sq. Ft.
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#57606A] dark:text-[#A0A8B3]">
                Base rent is $1,995/mo. Monthly admin, trash, and landscaping fees ($105/mo combined) bring the total monthly payment to $2,100/mo.
              </p>
            </div>

            <p className="mt-5 text-base leading-relaxed text-[#57606A] dark:text-[#A0A8B3]">
              Step into one of our brand-new 3-bedroom, 2-full-bathroom residences (1 primary suite plus 2 full secondary bedrooms, all with sliding closet doors). Enjoy an open-concept layout, luxury vinyl plank flooring throughout, stainless steel appliances, and your own in-unit stacking washer and dryer.
            </p>
          </div>

          <div className="mt-8">
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#availability"
                className="inline-flex items-center gap-2 rounded-lg bg-[#B85D3B] px-5 py-3 text-sm font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#9E4C2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B85D3B] dark:bg-[#C66B49] dark:hover:bg-[#B25A39]"
              >
                View Available Doors
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#tour"
                className="inline-flex items-center justify-center rounded-lg border border-[#E5E2DC] bg-white px-5 py-3 text-sm font-semibold text-[#181C20] whitespace-nowrap transition-colors duration-150 hover:border-[#B85D3B] hover:text-[#B85D3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B85D3B] dark:border-[#2B323D] dark:bg-[#1A1F27] dark:text-[#F3F1EC] dark:hover:border-[#E08A68] dark:hover:text-[#E08A68]"
              >
                Watch Video Tour
              </a>
            </div>

            <div className="mt-5 flex items-center gap-2 text-xs font-medium text-[#57606A] dark:text-[#A0A8B3]">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#B85D3B] dark:text-[#E08A68]" aria-hidden="true" />
              <span>13400 N 22nd St, Phoenix, AZ 85022 &middot; 8-Unit Boutique Community (4 Upstairs + 4 Downstairs)</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#E5E2DC] bg-white dark:border-[#2B323D] dark:bg-[#1A1F27]">
            <div className="relative aspect-[16/11] w-full flex-1 lg:min-h-[360px]">
              <DriveImage
                src={heroPhoto.imgUrl}
                fallbackSrc={heroPhoto.fallbackUrl}
                alt={heroPhoto.title}
                fallbackKind={heroPhoto.fallbackKind}
                loading="eager"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E2DC] bg-white px-5 py-4 dark:border-[#2B323D] dark:bg-[#1A1F27]">
              <div>
                <p className="font-display text-sm font-bold text-[#181C20] dark:text-[#F3F1EC]">
                  Open-Concept Kitchen &amp; Living
                </p>
                <p className="text-xs text-[#57606A] dark:text-[#A0A8B3]">
                  White cabinetry &middot; Stainless double-door fridge &middot; ~950 sq. ft.
                </p>
              </div>
              <a
                href="#tour"
                className="rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3.5 py-2 text-xs font-semibold text-[#181C20] whitespace-nowrap transition-colors duration-150 hover:border-[#B85D3B] hover:text-[#B85D3B] dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC] dark:hover:border-[#E08A68] dark:hover:text-[#E08A68]"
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
