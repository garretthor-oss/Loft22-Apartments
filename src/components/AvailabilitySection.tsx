import { useState } from 'react';
import type { DoorUnit } from '../types.ts';

interface AvailabilitySectionProps {
  units: DoorUnit[];
  selectedUnitId: string;
  onSelectDoorAndApply: (unitId: string) => void;
}

type FloorFilter = 'all' | 'upstairs' | 'downstairs';

export function AvailabilitySection({
  units,
  selectedUnitId,
  onSelectDoorAndApply,
}: AvailabilitySectionProps) {
  const [floorFilter, setFloorFilter] = useState<FloorFilter>('all');

  const openDoorsCount = units.filter((u) => u.available).length;
  const upstairsOpen = units.filter((u) => u.floor === 'upstairs' && u.available).length;
  const downstairsOpen = units.filter((u) => u.floor === 'downstairs' && u.available).length;

  const filteredUnits = units.filter(
    (unit) => floorFilter === 'all' || unit.floor === floorFilter
  );

  const summaryHeading =
    floorFilter === 'upstairs'
      ? `Upstairs Residences (Units 5–8) · ${upstairsOpen} Open`
      : floorFilter === 'downstairs'
        ? `Downstairs Residences (Units 1–4) · ${downstairsOpen} Open`
        : `All 8 Doors · Identical 3 Full Bedrooms (Sliding Closets) / 2 Full Baths (~950 Sq. Ft.)`;

  return (
    <section id="availability" className="py-16 lg:py-20">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-[#B85D3B] uppercase dark:text-[#E08A68]">
            8-Door Community &middot; {openDoorsCount} Currently Available
          </p>
          <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-[#181C20] sm:text-4xl dark:text-[#F3F1EC]">
            Choose Your Door
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#57606A] dark:text-[#A0A8B3]">
            Explore all 8 residences across our upstairs (Units 5&ndash;8) and downstairs (Units 1&ndash;4) levels. Click any open door to pre-fill your rental application automatically.
          </p>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Filter Apartments by Floor"
            className="inline-flex flex-wrap gap-1 rounded-xl border border-[#E5E2DC] bg-[#F3F1EC] p-1 dark:border-[#2B323D] dark:bg-[#15191F]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={floorFilter === 'all'}
              onClick={() => setFloorFilter('all')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                floorFilter === 'all'
                  ? 'bg-[#181C20] text-white dark:bg-[#F3F1EC] dark:text-[#181C20]'
                  : 'text-[#57606A] hover:text-[#181C20] dark:text-[#A0A8B3] dark:hover:text-[#F3F1EC]'
              }`}
            >
              All 8 Doors ({openDoorsCount} Open)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={floorFilter === 'upstairs'}
              onClick={() => setFloorFilter('upstairs')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                floorFilter === 'upstairs'
                  ? 'bg-[#181C20] text-white dark:bg-[#F3F1EC] dark:text-[#181C20]'
                  : 'text-[#57606A] hover:text-[#181C20] dark:text-[#A0A8B3] dark:hover:text-[#F3F1EC]'
              }`}
            >
              Upstairs (Units 5&ndash;8)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={floorFilter === 'downstairs'}
              onClick={() => setFloorFilter('downstairs')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                floorFilter === 'downstairs'
                  ? 'bg-[#181C20] text-white dark:bg-[#F3F1EC] dark:text-[#181C20]'
                  : 'text-[#57606A] hover:text-[#181C20] dark:text-[#A0A8B3] dark:hover:text-[#F3F1EC]'
              }`}
            >
              Downstairs (Units 1&ndash;4)
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E2DC] bg-white px-5 py-3.5 text-sm dark:border-[#2B323D] dark:bg-[#1A1F27]">
          <strong className="font-semibold text-[#181C20] dark:text-[#F3F1EC]">{summaryHeading}</strong>
          <span className="text-xs text-[#57606A] dark:text-[#A0A8B3]">
            $1,995/mo base rent + $105/mo admin, trash &amp; landscaping fees ($2,100/mo total)
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredUnits.map((door) => {
            const isSelected = door.available && door.id === selectedUnitId;
            return (
              <article
                key={door.id}
                className={`flex flex-col justify-between rounded-xl border p-5 transition-colors duration-150 ${
                  !door.available
                    ? 'border-[#E5E2DC] bg-[#F3F1EC]/70 opacity-75 dark:border-[#2B323D] dark:bg-[#171B22]'
                    : isSelected
                      ? 'border-[#B85D3B] bg-white ring-1 ring-[#B85D3B] dark:border-[#E08A68] dark:bg-[#1A1F27] dark:ring-[#E08A68]'
                      : 'border-[#E5E2DC] bg-white hover:border-[#B85D3B]/70 dark:border-[#2B323D] dark:bg-[#1A1F27] dark:hover:border-[#E08A68]/70'
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl font-extrabold text-[#181C20] dark:text-[#F3F1EC]">
                      {door.id}
                    </h3>
                    <span className="text-xs font-medium text-[#57606A] dark:text-[#A0A8B3]">
                      {door.floor === 'upstairs' ? '2nd Floor' : '1st Floor'}
                    </span>
                  </div>

                  <p className="mt-1.5 text-xs font-medium text-[#57606A] dark:text-[#A0A8B3]">
                    3 Full Bed &middot; 2 Full Bath &middot; ~950 sq. ft.
                  </p>

                  <p className="mt-3 border-t border-[#E5E2DC] pt-3 text-xs leading-relaxed text-[#181C20] dark:border-[#2B323D] dark:text-[#E5E2DC]">
                    {door.perk}
                  </p>
                </div>

                <div className="mt-5 border-t border-[#E5E2DC] pt-3.5 dark:border-[#2B323D]">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-display text-base font-bold text-[#181C20] tabular-nums dark:text-[#F3F1EC]">
                        $1,995/mo <span className="text-xs font-normal text-[#57606A] dark:text-[#A0A8B3]">+ fees</span>
                      </div>
                      <div className="text-[11px] text-[#57606A] tabular-nums dark:text-[#A0A8B3]">
                        $2,100/mo total w/ fees
                      </div>
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        door.available
                          ? 'text-[#2A604F] dark:text-[#5DC4A1]'
                          : 'text-[#57606A] dark:text-[#8A939E]'
                      }`}
                    >
                      {door.available ? 'Move-In Ready' : 'Unavailable'}
                    </span>
                  </div>

                  {door.available ? (
                    <button
                      type="button"
                      onClick={() => onSelectDoorAndApply(door.id)}
                      className={`mt-3.5 w-full rounded-lg px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B85D3B] ${
                        isSelected
                          ? 'bg-[#181C20] text-white hover:bg-[#2A3037] dark:bg-[#F3F1EC] dark:text-[#181C20] dark:hover:bg-white'
                          : 'bg-[#B85D3B] text-white hover:bg-[#9E4C2E] dark:bg-[#C66B49] dark:hover:bg-[#B25A39]'
                      }`}
                    >
                      {isSelected ? `Selected — Apply for ${door.id}` : `Apply for ${door.id}`}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="mt-3.5 w-full cursor-not-allowed rounded-lg bg-[#E5E2DC] px-4 py-2.5 text-xs font-semibold text-[#57606A] whitespace-nowrap dark:bg-[#262C35] dark:text-[#8A939E]"
                    >
                      Currently Unavailable
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
