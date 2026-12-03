import { Check, ExternalLink, MapPin } from 'lucide-react';
import {
  APARTMENT_FEATURES,
  NEARBY_LANDMARKS,
  PROPERTY_ADDRESS,
} from '../data/propertyData.ts';

export function FeaturesAndNeighborhoodSection() {
  return (
    <section id="features" className="py-16 lg:py-20">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-[#B85D3B] uppercase dark:text-[#E08A68]">
            Modern Comforts &amp; Location
          </p>
          <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-[#181C20] sm:text-4xl dark:text-[#F3F1EC]">
            Apartment Features &amp; North Phoenix Lifestyle
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#57606A] dark:text-[#A0A8B3]">
            Enjoy a spacious open-concept layout designed for everyday comfort and entertaining, with brand-new finishes and quick access to North Phoenix preserves and shopping.
          </p>
        </div>

        <div className="mt-9 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {APARTMENT_FEATURES.map((feature, index) => (
              <div
                key={feature.title}
                className={`flex items-start gap-3.5 rounded-xl border border-[#E5E2DC] bg-white p-5 dark:border-[#2B323D] dark:bg-[#1A1F27] ${
                  index === APARTMENT_FEATURES.length - 1 ? 'sm:col-span-2' : ''
                }`}
              >
                <span
                  aria-hidden="true"
                  className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#EBF3F0] text-[#2A604F] dark:bg-[#1A2E27] dark:text-[#5DC4A1]"
                >
                  <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                </span>
                <div>
                  <h3 className="font-display text-sm font-bold text-[#181C20] dark:text-[#F3F1EC]">
                    {feature.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#57606A] dark:text-[#A0A8B3]">
                    {feature.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <aside className="rounded-2xl border border-[#E5E2DC] bg-white p-6 lg:col-span-5 dark:border-[#2B323D] dark:bg-[#1A1F27]">
            <h3 className="font-display text-lg font-bold text-[#181C20] dark:text-[#F3F1EC]">
              Minutes From North Phoenix Favorites
            </h3>
            <p className="mt-1.5 text-sm text-[#57606A] dark:text-[#A0A8B3]">
              {PROPERTY_ADDRESS} puts shopping, dining, hiking preserves, and top schools right around the corner:
            </p>

            <ul className="mt-4 divide-y divide-[#E5E2DC] border-y border-[#E5E2DC] dark:divide-[#2B323D] dark:border-[#2B323D]">
              {NEARBY_LANDMARKS.map((landmark) => (
                <li
                  key={landmark}
                  className="flex items-center gap-2.5 py-2.5 text-sm font-medium text-[#181C20] dark:text-[#F3F1EC]"
                >
                  <MapPin className="h-4 w-4 shrink-0 text-[#B85D3B] dark:text-[#E08A68]" aria-hidden="true" />
                  <span>{landmark}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#E5E2DC] bg-[#F3F1EC] dark:border-[#2B323D] dark:bg-[#111418]">
              <iframe
                src="https://maps.google.com/maps?q=13400%20N%2022nd%20St,%20Phoenix,%20AZ%2085022&t=&z=14&ie=UTF8&iwloc=&output=embed"
                title="Map showing 13400 N 22nd St, Phoenix, Arizona"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0"
              />
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#57606A] dark:text-[#A0A8B3]">
                {PROPERTY_ADDRESS}
              </span>
              <a
                href="https://maps.google.com/?q=13400+N+22nd+St,+Phoenix,+AZ+85022"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#181C20] whitespace-nowrap transition-colors duration-150 hover:border-[#B85D3B] hover:text-[#B85D3B] dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC] dark:hover:border-[#E08A68] dark:hover:text-[#E08A68]"
              >
                Open in Google Maps
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
