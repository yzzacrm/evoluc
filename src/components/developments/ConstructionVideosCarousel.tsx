"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Development } from "@/lib/data";

export default function ConstructionVideosCarousel({
  videos,
}: {
  videos: Development[];
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  function scrollToIndex(index: number) {
    const track = trackRef.current;
    if (!track) return;
    const clamped = Math.max(0, Math.min(videos.length - 1, index));
    const slide = track.children[clamped] as HTMLElement | undefined;
    slide?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }

  function handleScroll() {
    const track = trackRef.current;
    if (!track) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    let closest = 0;
    let closestDist = Infinity;
    Array.from(track.children).forEach((child, i) => {
      const el = child as HTMLElement;
      const elCenter = el.offsetLeft + el.offsetWidth / 2;
      const dist = Math.abs(elCenter - center);
      if (dist < closestDist) {
        closestDist = dist;
        closest = i;
      }
    });
    setActive(closest);
  }

  return (
    <div className="relative">
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="scrollbar-hide -mx-6 flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-4"
      >
        {videos.map((dev) => (
          <div
            key={dev.slug}
            className="w-[92vw] shrink-0 snap-center sm:w-[80%] lg:w-[70%]"
          >
            <div className="overflow-hidden rounded-2xl bg-ink-950">
              <video
                className="aspect-video w-full"
                src={dev.constructionVideo!.src}
                poster={dev.constructionVideo!.poster}
                aria-label={
                  dev.status === "entregue"
                    ? `Vídeo do empreendimento — ${dev.name}`
                    : `Vídeo da obra — ${dev.name}`
                }
                controls
                playsInline
                preload="metadata"
              />
            </div>
            <p className="font-display mt-4 text-lg font-bold text-white">
              {dev.name}
            </p>
            <p className="text-sm text-ink-300">
              {dev.neighborhood} — {dev.city}
            </p>
          </div>
        ))}
      </div>

      {videos.length > 1 && (
        <div className="mt-2 flex items-center justify-between">
          <div className="flex gap-1.5">
            {videos.map((dev, i) => (
              <button
                key={dev.slug}
                type="button"
                aria-label={`Ver vídeo ${i + 1}`}
                onClick={() => scrollToIndex(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === active ? "w-6 bg-copper-400" : "w-1.5 bg-white/25"
                }`}
              />
            ))}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Vídeo anterior"
              onClick={() => scrollToIndex(active - 1)}
              disabled={active === 0}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:border-white/40 disabled:opacity-30"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              aria-label="Próximo vídeo"
              onClick={() => scrollToIndex(active + 1)}
              disabled={active === videos.length - 1}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:border-white/40 disabled:opacity-30"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
