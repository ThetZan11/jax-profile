"use client";

import { ArrowUpRight, ChevronLeft, ChevronRight, FolderOpen } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { mediaUrl } from "@/lib/api";
import type { Project } from "@/lib/types";

type Props = {
  projects: Project[];
  linkLabel: string;
  onProjectClick: (projectId: string) => void;
};

export function ProjectSlider({ projects, linkLabel, onProjectClick }: Props) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(0);
  const [stops, setStops] = useState(Math.max(1, projects.length));

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const cards = Array.from(track.children) as HTMLElement[];
    const first = cards[0];
    if (!first) return;
    const origin = first.offsetLeft;
    const maxScroll = track.scrollWidth - track.clientWidth;
    const before = cards.filter(
      (card) => card.offsetLeft - origin < maxScroll - 2,
    ).length;
    const lastStop = Math.min(before, cards.length - 1);
    setStops(maxScroll <= 2 ? 1 : lastStop + 1);

    let nearest = 0;
    let distance = Number.POSITIVE_INFINITY;
    cards.forEach((card, index) => {
      const gap = Math.abs(card.offsetLeft - origin - track.scrollLeft);
      if (gap < distance) {
        distance = gap;
        nearest = index;
      }
    });
    if (track.scrollLeft >= maxScroll - 2) nearest = Math.max(nearest, lastStop);
    setActive(Math.min(nearest, lastStop));
  }, []);

  useEffect(() => {
    measure();
    const track = trackRef.current;
    if (!track) return;
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, [measure, projects.length]);

  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const cards = Array.from(track.children) as HTMLElement[];
    const first = cards[0];
    const target = cards[index];
    if (!first || !target) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({
      left: target.offsetLeft - first.offsetLeft,
      behavior: calm ? "auto" : "smooth",
    });
  };

  if (projects.length === 0) {
    return (
      <div className="glass-panel flex flex-col items-center justify-center gap-3 p-12 text-center">
        <FolderOpen className="h-9 w-9 text-sunset-muted/80" />
        <p className="text-base text-glass-foreground/85">
          Projects will appear here once published from the dashboard.
        </p>
      </div>
    );
  }

  const last = stops - 1;
  const canSlide = stops > 1;

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label="Projects"
      className="relative"
    >
      {canSlide && (
        <div className="mb-4 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => goTo(active > 0 ? active - 1 : last)}
            aria-label="Previous project"
            className="social-button backdrop-blur-xl"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => goTo(active < last ? active + 1 : 0)}
            aria-label="Next project"
            className="social-button backdrop-blur-xl"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}

      <div
        ref={trackRef}
        onScroll={measure}
        className="-mx-2 flex snap-x snap-mandatory scroll-px-2 gap-6 overflow-x-auto overscroll-x-contain px-2 pb-6 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {projects.map((project) => (
          <a
            key={project.id}
            href={project.link || undefined}
            target={project.link ? "_blank" : undefined}
            rel={project.link ? "noopener noreferrer" : undefined}
            onClick={() => onProjectClick(project.id)}
            className="glass-panel skill-card group flex w-[85%] shrink-0 snap-start flex-col overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glass sm:w-[calc((100%_-_1.5rem)/2)] lg:w-[calc((100%_-_3rem)/3)]"
          >
            <div className="relative aspect-video overflow-hidden bg-glass-shade/25">
              {project.imagePath ? (
                <img
                  src={mediaUrl(project.imagePath)}
                  alt={project.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-glass-foreground/50">
                  <FolderOpen className="h-10 w-10" />
                </div>
              )}
              {project.category && (
                <span className="absolute left-3 top-3 rounded-full border border-glass/30 bg-glass-shade/55 px-3 py-1 text-[11px] font-semibold tracking-wide text-glass-foreground backdrop-blur-md">
                  {project.category}
                </span>
              )}
            </div>
            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-semibold leading-snug">
                  {project.title}
                </h3>
                <ArrowUpRight
                  className="h-5 w-5 shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
              {project.description && (
                <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-glass-foreground/80">
                  {project.description}
                </p>
              )}
              <p className="mt-auto pt-5 text-sm font-bold text-project-link">
                {linkLabel || "Click for more details"}
              </p>
            </div>
          </a>
        ))}
      </div>

      {canSlide && (
        <div className="mt-1 flex justify-center">
          {Array.from({ length: stops }, (_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Go to slide ${index + 1} of ${stops}`}
              aria-current={active === index ? "true" : undefined}
              className="group/dot flex h-8 cursor-pointer items-center px-1"
            >
              <span
                className={`block h-2.5 rounded-full transition-all duration-300 ${
                  active === index
                    ? "w-8 bg-glass"
                    : "w-2.5 bg-glass/40 group-hover/dot:bg-glass/70"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
