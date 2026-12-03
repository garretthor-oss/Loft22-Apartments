import { useEffect, useState } from 'react';
import { ApplicationSection } from './components/ApplicationSection.tsx';
import { AvailabilitySection } from './components/AvailabilitySection.tsx';
import { FeaturesAndNeighborhoodSection } from './components/FeaturesAndNeighborhoodSection.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { LeasingPortalModal } from './components/LeasingPortalModal.tsx';
import { Navbar } from './components/Navbar.tsx';
import { TourAndGallerySection } from './components/TourAndGallerySection.tsx';
import {
  INITIAL_UNITS,
  LEASING_EMAIL,
  PROPERTY_ADDRESS,
} from './data/propertyData.ts';
import type { DoorUnit } from './types.ts';

export default function App() {
  const [units, setUnits] = useState<DoorUnit[]>(INITIAL_UNITS);
  const [selectedUnitId, setSelectedUnitId] = useState<string>('Unit 2');
  const [portalOpen, setPortalOpen] = useState<boolean>(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  const handleToggleDark = () => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      try {
        localStorage.setItem('loft22-theme', next ? 'dark' : 'light');
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  };

  useEffect(() => {
    let active = true;
    fetch('/api/units')
      .then((res) => {
        const ct = res.headers.get('content-type') || '';
        return res.ok && ct.includes('application/json') ? res.json() : null;
      })
      .then((data: { units?: DoorUnit[] } | null) => {
        if (!active || !data?.units?.length) return;
        setUnits(data.units);
        const firstOpen = data.units.find((u) => u.available);
        setSelectedUnitId((prev) => {
          const stillOpen = data.units?.find(
            (u) => u.id === prev && u.available
          );
          return stillOpen ? prev : firstOpen?.id || prev;
        });
      })
      .catch(() => {
        // Fallback to INITIAL_UNITS if backend is unavailable
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSelectDoorAndApply = (unitId: string) => {
    const target = units.find((u) => u.id === unitId && u.available);
    if (!target) return;
    setSelectedUnitId(target.id);
    const applyEl = document.getElementById('apply');
    if (applyEl) {
      applyEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleUnitsUpdated = (updatedUnits: DoorUnit[]) => {
    setUnits(updatedUnits);
    const stillOpen = updatedUnits.find(
      (u) => u.id === selectedUnitId && u.available
    );
    if (!stillOpen) {
      const nextOpen = updatedUnits.find((u) => u.available);
      if (nextOpen) setSelectedUnitId(nextOpen.id);
    }
  };

  const openCount = units.filter((u) => u.available).length;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#181C20] transition-colors duration-200 dark:bg-[#111418] dark:text-[#F3F1EC]">
      <Navbar isDark={isDark} onToggleDark={handleToggleDark} />

      <main>
        <HeroSection openCount={openCount} />

        <AvailabilitySection
          units={units}
          selectedUnitId={selectedUnitId}
          onSelectDoorAndApply={handleSelectDoorAndApply}
        />

        <TourAndGallerySection />

        <FeaturesAndNeighborhoodSection />

        <ApplicationSection
          units={units}
          selectedUnitId={selectedUnitId}
          onSelectUnit={setSelectedUnitId}
        />
      </main>

      <footer className="border-t border-transparent bg-[#181C20] py-10 text-[#E5E2DC] dark:border-[#2B323D] dark:bg-[#0B0D10]">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4 px-5 sm:px-8">
          <div>
            <p className="font-display text-base font-bold text-white">
              Loft22 Apartments &middot; {PROPERTY_ADDRESS}
            </p>
            <p className="mt-1 text-xs text-[#9EA6B0]">
              $1,995/mo + $105/mo admin, trash &amp; landscaping fees ($2,100/mo total) &middot; ~950 Sq. Ft. &middot; Direct Leasing:{' '}
              <a
                href={`mailto:${LEASING_EMAIL}`}
                className="underline hover:text-white"
              >
                {LEASING_EMAIL}
              </a>{' '}
              &middot; Loft22Apartments.com
            </p>
          </div>

          <button
            type="button"
            onClick={() => setPortalOpen(true)}
            className="rounded-lg border border-white/20 px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:border-white/50 hover:bg-white/5"
          >
            Leasing Portal
          </button>
        </div>
      </footer>

      <LeasingPortalModal
        open={portalOpen}
        onClose={() => setPortalOpen(false)}
        onUnitsUpdated={handleUnitsUpdated}
      />
    </div>
  );
}
