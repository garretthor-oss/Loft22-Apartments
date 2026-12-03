import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Maximize2, X } from 'lucide-react';
import {
  ROOM_PHOTOS,
  VIDEO_PREVIEW_URL,
  VIDEO_SHARE_URL,
} from '../data/propertyData.ts';
import type { RoomCategory } from '../types.ts';
import { DriveImage } from './DriveImage.tsx';

type GalleryFilter = 'all' | RoomCategory;

export function TourAndGallerySection() {
  const [roomFilter, setRoomFilter] = useState<GalleryFilter>('all');
  const [portraitMode, setPortraitMode] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const videoWrapRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    const scaleVideoPlayer = () => {
      const wrap = videoWrapRef.current;
      const iframe = iframeRef.current;
      if (!wrap || !iframe) return;

      const wrapWidth = wrap.clientWidth;
      const wrapHeight = wrap.clientHeight;
      if (!wrapWidth || !wrapHeight) return;

      if (wrapWidth < 768) {
        const virtualWidth = 960;
        const scale = wrapWidth / virtualWidth;
        const virtualHeight = wrapHeight / scale;
        iframe.style.width = `${virtualWidth}px`;
        iframe.style.height = `${virtualHeight}px`;
        iframe.style.transform = `scale(${scale})`;
      } else {
        iframe.style.width = '100%';
        iframe.style.height = '100%';
        iframe.style.transform = 'none';
      }
    };

    const timer = window.setTimeout(scaleVideoPlayer, 40);
    window.addEventListener('resize', scaleVideoPlayer);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', scaleVideoPlayer);
    };
  }, [portraitMode]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % ROOM_PHOTOS.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + ROOM_PHOTOS.length) % ROOM_PHOTOS.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex]);

  const filteredPhotos = ROOM_PHOTOS.filter(
    (p) => roomFilter === 'all' || p.category === roomFilter
  );

  const activeLightboxPhoto =
    lightboxIndex !== null ? ROOM_PHOTOS[lightboxIndex] : null;

  return (
    <section
      id="tour"
      className="border-y border-[#E5E2DC] bg-[#F3F1EC] py-16 lg:py-20 dark:border-[#2B323D] dark:bg-[#15191F]"
    >
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-[#B85D3B] uppercase dark:text-[#E08A68]">
            Virtual Walkthrough &amp; Gallery
          </p>
          <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-[#181C20] sm:text-4xl dark:text-[#F3F1EC]">
            Video Tour &amp; 5-Room Interior Showcase
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#57606A] dark:text-[#A0A8B3]">
            Walk through the open floor plan in our quick video tour or inspect each room below. Click any photo card to expand full-screen.
          </p>
        </div>

        {/* Video Walkthrough Card */}
        <div className="mt-8 rounded-2xl border border-[#E5E2DC] bg-white p-5 sm:p-6 dark:border-[#2B323D] dark:bg-[#1A1F27]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-bold text-[#181C20] dark:text-[#F3F1EC]">
                Quick Video Walkthrough &mdash; 13400 N 22nd St
              </h3>
              <p className="text-sm text-[#57606A] dark:text-[#A0A8B3]">
                Full interior look at the open kitchen, living room, bedrooms, and modern bath
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setPortraitMode((prev) => !prev)}
                className="rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3.5 py-2 text-xs font-semibold text-[#181C20] whitespace-nowrap transition-colors duration-150 hover:border-[#B85D3B] hover:text-[#B85D3B] dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC] dark:hover:border-[#E08A68] dark:hover:text-[#E08A68]"
              >
                {portraitMode ? 'Switch to Widescreen (16:9)' : 'Switch to Tall / Phone View'}
              </button>
              <a
                href={VIDEO_SHARE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DC] bg-white px-3.5 py-2 text-xs font-semibold text-[#181C20] whitespace-nowrap transition-colors duration-150 hover:border-[#B85D3B] hover:text-[#B85D3B] dark:border-[#2B323D] dark:bg-[#111418] dark:text-[#F3F1EC] dark:hover:border-[#E08A68] dark:hover:text-[#E08A68]"
              >
                Open Full Screen
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div
            ref={videoWrapRef}
            className={`relative overflow-hidden rounded-xl bg-[#14181D] ${
              portraitMode ? 'mx-auto aspect-[9/16] max-w-[420px]' : 'aspect-video w-full'
            }`}
          >
            <iframe
              ref={iframeRef}
              src={VIDEO_PREVIEW_URL}
              title="Loft22 Apartments 3-Bedroom Video Walkthrough"
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
              allowFullScreen
              className="absolute top-0 left-0 h-full w-full origin-top-left border-0"
            />
          </div>
        </div>

        {/* Room Filter Tabs */}
        <div className="mt-10">
          <div
            role="tablist"
            aria-label="Filter Photos by Room"
            className="inline-flex flex-wrap gap-1 rounded-xl border border-[#E5E2DC] bg-white p-1 dark:border-[#2B323D] dark:bg-[#1A1F27]"
          >
            {(
              [
                { key: 'all', label: 'All 5 Photos' },
                { key: 'living', label: 'Kitchen & Living' },
                { key: 'bedrooms', label: 'Bedrooms' },
                { key: 'bathroom', label: 'Bathroom' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={roomFilter === tab.key}
                onClick={() => setRoomFilter(tab.key)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                  roomFilter === tab.key
                    ? 'bg-[#181C20] text-white dark:bg-[#F3F1EC] dark:text-[#181C20]'
                    : 'text-[#57606A] hover:text-[#181C20] dark:text-[#A0A8B3] dark:hover:text-[#F3F1EC]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 5-Room Interior Gallery */}
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPhotos.map((photo) => {
            const realIndex = ROOM_PHOTOS.findIndex((p) => p.id === photo.id);
            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIndex(realIndex)}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#E5E2DC] bg-white text-left transition-colors duration-150 hover:border-[#B85D3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B85D3B] dark:border-[#2B323D] dark:bg-[#1A1F27] dark:hover:border-[#E08A68]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <DriveImage
                    src={photo.imgUrl}
                    fallbackSrc={photo.fallbackUrl}
                    alt={photo.title}
                    fallbackKind={photo.fallbackKind}
                    className="transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute right-3 bottom-3 z-20 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#181C20]/80 text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span className="text-xs font-semibold text-[#B85D3B] dark:text-[#E08A68]">
                    {photo.badge}
                  </span>
                  <h3 className="mt-1 font-display text-base font-bold text-[#181C20] dark:text-[#F3F1EC]">
                    {photo.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#57606A] dark:text-[#A0A8B3]">
                    {photo.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeLightboxPhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxPhoto.title}
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#181C20]/90 p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl overflow-hidden rounded-2xl border border-transparent bg-white dark:border-[#2B323D] dark:bg-[#1A1F27]"
          >
            <div className="relative aspect-[16/10] w-full bg-[#EAE6DF] dark:bg-[#111418]">
              <DriveImage
                src={activeLightboxPhoto.imgUrl}
                fallbackSrc={activeLightboxPhoto.fallbackUrl}
                alt={activeLightboxPhoto.title}
                fallbackKind={activeLightboxPhoto.fallbackKind}
                loading="eager"
              />
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + ROOM_PHOTOS.length) % ROOM_PHOTOS.length
                  )
                }
                className="absolute top-1/2 left-3 z-20 -translate-y-1/2 rounded-lg bg-[#181C20]/80 p-2 text-white hover:bg-[#181C20]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % ROOM_PHOTOS.length)
                }
                className="absolute top-1/2 right-3 z-20 -translate-y-1/2 rounded-lg bg-[#181C20]/80 p-2 text-white hover:bg-[#181C20]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E2DC] px-6 py-4 dark:border-[#2B323D]">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-[#B85D3B] dark:text-[#E08A68]">
                  {activeLightboxPhoto.badge} &middot; Photo {lightboxIndex + 1} of{' '}
                  {ROOM_PHOTOS.length}
                </p>
                <h3 className="font-display text-base font-bold text-[#181C20] dark:text-[#F3F1EC]">
                  {activeLightboxPhoto.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#57606A] dark:text-[#A0A8B3]">
                  {activeLightboxPhoto.desc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#181C20] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2A3037] dark:bg-[#F3F1EC] dark:text-[#181C20] dark:hover:bg-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
