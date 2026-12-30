import type { Metadata } from "next";
import { PortfolioClient } from "@/components/portfolio/PortfolioClient";
import { fetchPublicPortfolio } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const { content } = await fetchPublicPortfolio();
    return {
      title: content.seoTitle || "Zayyar Ye Yint — Content Creator Portfolio",
      description:
        content.seoDescription ||
        "Explore the portfolio of Zayyar Ye Yint, a content creator specializing in video editing, graphic design, and digital storytelling.",
    };
  } catch {
    return {
      title: "Zayyar Ye Yint — Content Creator Portfolio",
      description:
        "Portfolio of Zayyar Ye Yint — Video Editing, Graphic Design & Digital Storytelling.",
    };
  }
}

export default async function HomePage() {
  try {
    const data = await fetchPublicPortfolio();
    return <PortfolioClient initialData={data} />;
  } catch {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center font-baloo">
        <div className="max-w-md space-y-4 rounded-3xl border border-border bg-card p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-foreground">
            Portfolio API is starting up
          </h1>
          <p className="text-sm text-muted-foreground">
            Make sure the NestJS backend is running on{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
              http://localhost:4001
            </code>{" "}
            and MySQL is active, then reload this page.
          </p>
          <a
            href="/"
            className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Reload Portfolio
          </a>
        </div>
      </div>
    );
  }
}
