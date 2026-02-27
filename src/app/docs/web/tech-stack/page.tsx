import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";

export default function WebTechStackPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Web</Badge>
        <Badge variant="secondary">Tech Stack</Badge>
      </div>

      <h1>Tech Stack</h1>

      <p>
        The Quper web frontend is a multi-tenant Next.js application built with
        modern React patterns. Below is the full technology inventory with rationale
        for each choice.
      </p>

      <div className="not-prose my-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[
          {
            label: "Framework",
            value: "Next.js 16",
            detail: "App Router, React Server Components, static generation for public pages",
          },
          {
            label: "Language",
            value: "TypeScript 5",
            detail: "Strict mode enabled across the entire codebase for type safety",
          },
          {
            label: "Styling",
            value: "Tailwind CSS v3 + shadcn/ui",
            detail: "Utility-first CSS with a component library built on Radix UI primitives",
          },
          {
            label: "State Management",
            value: "React 19 useState / useContext",
            detail: "No external state library — server components eliminate most client state needs",
          },
          {
            label: "Charts",
            value: "Recharts",
            detail: "Line, bar, scatter, and pie charts for FinOps dashboards",
          },
          {
            label: "Auth",
            value: "Auth0",
            detail: "JWT-based authentication with session cookies and middleware route protection",
          },
          {
            label: "AI Chat Rendering",
            value: "react-markdown + remark-gfm",
            detail: "Renders Vidura agent responses with tables, code blocks, and formatting",
          },
          {
            label: "Icons",
            value: "Lucide React",
            detail: "Consistent icon set used throughout the UI",
          },
          {
            label: "Theme",
            value: "next-themes",
            detail: "Dark / light mode switching with .dark class toggle and system preference detection",
          },
          {
            label: "API Client",
            value: "fetch (native)",
            detail: "No axios or additional HTTP libraries — native fetch with custom wrapper",
          },
          {
            label: "Deployment",
            value: "Vercel / Docker",
            detail: "Deployed to Vercel for preview branches; Docker for on-premise deployments",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-border bg-card p-4"
          >
            <p className="text-xs font-medium text-muted-foreground mb-1">{item.label}</p>
            <p className="font-semibold text-foreground mb-1">{item.value}</p>
            <p className="text-sm text-muted-foreground">{item.detail}</p>
          </div>
        ))}
      </div>

      <Callout type="info" title="Server vs. Client Components">
        The frontend is a multi-tenant Next.js App Router application. Each route
        segment is a React Server Component by default — data fetching happens on
        the server with no client-side loading states. Client components are marked
        with <code>&apos;use client&apos;</code> only for interactive elements:
        charts, forms, modals, and the Vidura chat interface.
      </Callout>

      <h2>Dependency Philosophy</h2>

      <p>
        The team deliberately minimizes third-party dependencies. Key decisions:
      </p>

      <ul>
        <li>
          <strong>No Redux or Zustand</strong> — React Server Components eliminate
          most global state. <code>useContext</code> handles the remaining shared
          state (active environment, theme).
        </li>
        <li>
          <strong>No axios</strong> — Native <code>fetch</code> with a thin wrapper
          handles auth headers and error normalization.
        </li>
        <li>
          <strong>No date library</strong> — Native <code>Intl.DateTimeFormat</code>{" "}
          and <code>Date</code> cover all formatting needs.
        </li>
        <li>
          <strong>shadcn/ui instead of full component libraries</strong> — Components
          are copied into the codebase and owned by the team, not fetched from npm
          at runtime.
        </li>
      </ul>
    </article>
  );
}
