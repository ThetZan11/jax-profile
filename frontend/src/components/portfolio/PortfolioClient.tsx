"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowUpRight,
  Instagram,
  LayoutDashboard,
  Mail,
  Menu,
  MessageCircle,
  Phone,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ContactDialog } from "@/components/portfolio/ContactDialog";
import { ProjectSlider } from "@/components/portfolio/ProjectSlider";
import { SunsetBackground } from "@/components/portfolio/SunsetBackground";
import { fetchMe, fetchPublicPortfolio, mediaUrl } from "@/lib/api";
import {
  DEFAULT_BODY_FONT,
  DEFAULT_HEADING_FONT,
  fontVariablesCss,
  fontsHref,
  resolveFont,
} from "@/lib/fonts";
import { SocialIcon, skillIcon } from "@/lib/icons";
import { trackProjectClick, trackVisit } from "@/lib/track";
import type { PortfolioData } from "@/lib/types";

function Navbar({
  name,
  navItems,
  isSignedIn,
  sessionChecked,
}: {
  name: string;
  navItems: { label: string; id: string }[];
  isSignedIn: boolean;
  sessionChecked: boolean;
}) {
  const [open, setOpen] = useState(false);
  const brandHref = !sessionChecked
    ? "/dashboard"
    : isSignedIn
      ? "/dashboard"
      : "/dashboard/login";

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4 sm:px-6">
      <nav
        aria-label="Main navigation"
        className="mx-auto max-w-6xl rounded-full border border-glass/30 bg-glass-shade/25 px-4 py-2 text-glass-foreground shadow-glass backdrop-blur-xl sm:px-5"
        style={open ? { borderRadius: "1.75rem" } : undefined}
      >
        <div className="flex h-12 items-center justify-between gap-3">
          <Link
            href={brandHref}
            onClick={() => setOpen(false)}
            className="font-display rounded-full px-2 text-xl tracking-wide transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glass"
          >
            {name}
            <span className="text-sunset-muted">.</span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="rounded-full px-4 py-2 text-sm font-semibold text-glass-foreground/90 transition-colors hover:bg-glass/15 hover:text-glass-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glass"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <ThemeToggle className="text-glass-foreground hover:bg-glass/20" />
            <button
              type="button"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-glass-foreground hover:bg-glass/20 md:hidden"
              aria-label={open ? "Close navigation" : "Open navigation"}
              aria-expanded={open}
              aria-controls="mobile-navigation"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div
            id="mobile-navigation"
            className="grid gap-1 border-t border-glass/20 py-3 md:hidden"
          >
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setOpen(false)}
                className="rounded-2xl px-4 py-3 text-base font-semibold hover:bg-glass/15"
              >
                {item.label}
              </a>
            ))}
          </div>
        )}
      </nav>
    </header>
  );
}

export function PortfolioClient({
  initialData,
}: {
  initialData: PortfolioData;
}) {
  const { data } = useQuery({
    queryKey: ["public-portfolio"],
    queryFn: fetchPublicPortfolio,
    initialData,
    staleTime: 15_000,
  });

  const meQuery = useQuery({
    queryKey: ["auth-me"],
    queryFn: fetchMe,
    retry: false,
    staleTime: 0,
  });

  const isSignedIn = !!meQuery.data;
  const [messageOpen, setMessageOpen] = useState(false);

  const { content, skills, software, projects, socials } = data;

  const headingFont = resolveFont(content.headingFont, DEFAULT_HEADING_FONT);
  const bodyFont = resolveFont(content.bodyFont, DEFAULT_BODY_FONT);
  const googleFontsLink = useMemo(
    () => fontsHref([headingFont, bodyFont]),
    [headingFont, bodyFont],
  );

  const navItems = useMemo(() => {
    const items: { label: string; id: string }[] = [
      { label: "Home", id: "home" },
    ];
    if (content.showAbout) items.push({ label: "About", id: "about" });
    if (content.showSkills || content.showSoftware)
      items.push({ label: "Skills", id: "skills" });
    if (content.showProjects) items.push({ label: "Projects", id: "projects" });
    if (content.showContact) items.push({ label: "Contact", id: "contact" });
    return items;
  }, [
    content.showAbout,
    content.showSkills,
    content.showSoftware,
    content.showProjects,
    content.showContact,
  ]);

  // Dynamically load chosen Google Fonts
  useEffect(() => {
    const id = "jax-dynamic-fonts";
    let link = document.getElementById(id) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
    if (link.href !== googleFontsLink) {
      link.href = googleFontsLink;
    }
  }, [googleFontsLink]);

  // Scroll reveal observer
  useEffect(() => {
    const elements = document.querySelectorAll(".scroll-animate");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [skills.length, software.length, projects.length, content.showAbout, content.showSkills, content.showProjects, content.showContact]);

  // Record anonymous visit (skip if signed-in owner)
  useEffect(() => {
    if (meQuery.isPending || isSignedIn) return;
    trackVisit();
  }, [meQuery.isPending, isSignedIn]);

  return (
    <div className="portfolio relative min-h-screen font-site text-glass-foreground">
      <style>{fontVariablesCss(headingFont, bodyFont)}</style>
      <SunsetBackground />

      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Navbar
        name={content.displayName}
        navItems={navItems}
        isSignedIn={isSignedIn}
        sessionChecked={!meQuery.isPending}
      />

      <ContactDialog
        open={messageOpen}
        onOpenChange={setMessageOpen}
        ownerName={content.displayName}
      />

      <main
        id="main-content"
        className="relative z-10 mx-auto max-w-6xl px-6 sm:px-10"
      >
        {/* HERO */}
        <section
          id="home"
          className="grid min-h-[760px] items-center gap-12 pb-20 pt-36 md:min-h-[840px] md:grid-cols-[1.15fr_1fr] md:gap-10 md:pb-24 md:pt-36"
        >
          <div className="scroll-animate is-visible text-center md:text-left">
            {content.eyebrow && (
              <p className="mb-6 text-sm font-semibold uppercase tracking-[0.24em] text-glass-foreground/85">
                {content.eyebrow}
              </p>
            )}
            <h1 className="text-5xl font-bold leading-[1.06] tracking-tight sm:text-6xl lg:text-7xl">
              {content.greeting} {content.displayName}
              <span className="text-sunset-muted">.</span>
            </h1>
            {(content.taglineLine1 || content.taglineLine2) && (
              <p className="mx-auto mt-6 max-w-md text-xl leading-relaxed text-glass-foreground/90 sm:text-2xl md:mx-0">
                {content.taglineLine1}
                {content.taglineLine2 && (
                  <>
                    <br />
                    {content.taglineLine2}
                  </>
                )}
              </p>
            )}

            <div className="mt-9 flex flex-wrap justify-center gap-3 md:justify-start">
              {content.email && (
                <a
                  href={`mailto:${content.email}`}
                  className="portfolio-button portfolio-button-solid"
                >
                  <Mail className="h-4 w-4" />
                  {content.heroPrimaryCtaLabel || "Email Me"}
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
              <button
                type="button"
                onClick={() => setMessageOpen(true)}
                className="portfolio-button"
              >
                <MessageCircle className="h-4 w-4" />
                {content.heroSecondaryCtaLabel || "Send a Message"}
              </button>
            </div>

            {content.showProjects && (
              <a
                href="#projects"
                className="mt-10 inline-flex items-center gap-3 rounded-full text-sm font-semibold text-glass-foreground/85 transition-colors hover:text-glass-foreground"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-glass/30">
                  <ArrowDown className="h-4 w-4" />
                </span>
                {content.heroScrollLabel || "Explore my work"}
              </a>
            )}
          </div>

          <div
            className="scroll-animate is-visible mx-auto w-full max-w-[420px]"
            style={{ transitionDelay: "140ms" }}
          >
            <div className="profile-float relative">
              <div className="profile-shape aspect-[0.95] overflow-hidden border border-glass/40 bg-glass/20 shadow-glass">
                {content.profilePhotoPath && (
                  <img
                    src={mediaUrl(content.profilePhotoPath)}
                    alt={`${content.displayName} — Content Creator`}
                    className="h-full w-full object-cover object-top"
                  />
                )}
              </div>
              {content.showPhotoCaption !== false && content.photoCaption && (
                <div className="absolute -bottom-5 left-1/2 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full border border-glass/40 bg-glass-shade/40 px-6 py-3 text-center text-sm font-semibold shadow-glass backdrop-blur-xl">
                  {content.photoCaption}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ABOUT */}
        {content.showAbout && (
          <section id="about" className="portfolio-section">
            <div className="glass-panel scroll-animate grid gap-8 p-8 sm:p-12 md:grid-cols-[0.65fr_1fr] md:gap-12">
              <div>
                <p className="section-eyebrow">{content.aboutEyebrow}</p>
                <h2 className="section-heading">{content.aboutHeading}</h2>
              </div>
              <div>
                <p className="whitespace-pre-line text-lg leading-relaxed text-glass-foreground/90 sm:text-xl">
                  {content.aboutText}
                </p>
                {content.resumeUrl && (
                  <a
                    href={content.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="portfolio-button mt-7"
                  >
                    {content.resumeLabel || "View Resume"}
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          </section>
        )}

        {/* SKILLS & SOFTWARE */}
        {(content.showSkills || content.showSoftware) && (
          <section id="skills" className="portfolio-section">
            {content.showSkills && (
              <>
                <div className="scroll-animate">
                  <p className="section-eyebrow">{content.skillsEyebrow}</p>
                  <h2 className="section-heading">{content.skillsHeading}</h2>
                </div>
                <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {skills.map((skill, index) => {
                    const Icon = skillIcon(skill.icon);
                    return (
                      <div
                        key={skill.id}
                        className="scroll-animate"
                        style={{ transitionDelay: `${index * 55}ms` }}
                      >
                        <div className="glass-panel skill-card flex h-full flex-col gap-4 p-6">
                          <Icon
                            className="h-7 w-7 text-sunset-muted"
                            aria-hidden="true"
                          />
                          <div>
                            <h3 className="text-lg font-semibold">
                              {skill.name}
                            </h3>
                            {skill.description && (
                              <p className="mt-1.5 text-xs leading-relaxed text-glass-foreground/75">
                                {skill.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {content.showSoftware && software.length > 0 && (
              <>
                <h3 className="scroll-animate mb-6 mt-12 text-2xl font-bold">
                  {content.softwareHeading || "Software"}
                </h3>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {software.map((tool, index) => (
                    <div
                      key={tool.id}
                      className="scroll-animate"
                      style={{ transitionDelay: `${index * 55}ms` }}
                    >
                      <div className="glass-panel skill-card flex h-full flex-col items-center gap-4 p-6 text-center">
                        {tool.logoPath && (
                          <img
                            src={mediaUrl(tool.logoPath)}
                            alt={tool.name}
                            loading="lazy"
                            className="h-16 w-16 rounded-2xl object-contain"
                          />
                        )}
                        <p className="font-semibold">{tool.name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
        )}

        {/* PROJECTS */}
        {content.showProjects && (
          <section id="projects" className="portfolio-section">
            <div className="scroll-animate">
              <p className="section-eyebrow">{content.projectsEyebrow}</p>
              <h2 className="section-heading">{content.projectsHeading}</h2>
            </div>
            <div className="scroll-animate mt-8">
              <ProjectSlider
                projects={projects}
                linkLabel={content.projectLinkLabel}
                onProjectClick={(projectId) => {
                  if (!isSignedIn) trackProjectClick(projectId);
                }}
              />
            </div>
          </section>
        )}

        {/* CONTACT */}
        {content.showContact && (
          <section id="contact" className="portfolio-section pb-24">
            <div className="scroll-animate">
              <p className="section-eyebrow">{content.contactEyebrow}</p>
              <h2 className="section-heading">{content.contactHeading}</h2>
            </div>

            <div className="scroll-animate mt-8 grid items-stretch gap-6 md:grid-cols-[1.35fr_0.85fr]">
              <div className="glass-panel flex flex-col justify-between p-7 sm:p-10">
                <div>
                  <p className="mb-7 text-xl leading-relaxed">
                    {content.contactIntro}
                  </p>
                  <div className="space-y-5">
                    {content.email && (
                      <div className="flex items-start gap-4">
                        <Mail
                          className="mt-1 h-5 w-5 shrink-0 text-sunset-muted"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="text-sm text-glass-foreground/75">
                            Email
                          </p>
                          <a
                            className="contact-link break-all"
                            href={`mailto:${content.email}`}
                          >
                            {content.email}
                          </a>
                        </div>
                      </div>
                    )}

                    {content.instagram && (
                      <div className="flex items-start gap-4">
                        <Instagram
                          className="mt-1 h-5 w-5 shrink-0 text-sunset-muted"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="text-sm text-glass-foreground/75">
                            Instagram
                          </p>
                          <a
                            className="contact-link break-all"
                            href={`https://instagram.com/${content.instagram}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            @{content.instagram}
                          </a>
                        </div>
                      </div>
                    )}

                    {content.phoneDisplay && (
                      <div className="flex items-start gap-4">
                        <Phone
                          className="mt-1 h-5 w-5 shrink-0 text-sunset-muted"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-sm text-glass-foreground/75">
                            Phone
                          </p>
                          <a
                            className="contact-link"
                            href={`tel:${content.phoneLink || content.phoneDisplay.replace(/[^+\d]/g, "")}`}
                          >
                            {content.phoneDisplay}
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => setMessageOpen(true)}
                    className="portfolio-button portfolio-button-solid"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {content.heroSecondaryCtaLabel || "Send a Message"}
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {content.showQrCard && content.qrImagePath && (
                <div className="glass-panel flex flex-col items-center justify-center gap-5 p-8 text-center">
                  <div className="rounded-2xl bg-white p-3.5 shadow-md">
                    <img
                      src={mediaUrl(content.qrImagePath)}
                      alt={
                        content.qrCaption ||
                        `Scan to call ${content.displayName}`
                      }
                      loading="lazy"
                      className="h-44 w-44 object-contain"
                    />
                  </div>
                  <p className="font-semibold">
                    {content.qrCaption || `Scan to call ${content.displayName}`}
                  </p>
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* FOOTER */}
      <footer className="relative z-10 border-t border-glass/25">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-6 py-9 sm:flex-row sm:px-10">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-glass-foreground/85">
            <p>{content.footerText}</p>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 font-semibold underline-offset-4 opacity-85 transition-opacity hover:underline hover:opacity-100"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Dashboard
            </Link>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {socials.map((social) => (
              <a
                key={social.id}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                title={social.label}
                className="social-button"
              >
                <SocialIcon platform={social.platform} className="h-5 w-5" />
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
