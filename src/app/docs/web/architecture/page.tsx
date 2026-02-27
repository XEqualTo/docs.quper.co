import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function WebArchitecturePage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Web</Badge>
        <Badge variant="secondary">Architecture</Badge>
      </div>

      <h1>App Architecture</h1>

      <p>
        The Quper web application is built on Next.js 16 App Router. The routing
        hierarchy maps directly to feature modules, with each module having its
        own layout, data-fetching layer, and component tree.
      </p>

      <h2>Folder Structure</h2>

      <CodeBlock
        filename="src/app/ — Route Tree"
        language="text"
        code={`src/app/
├── layout.tsx               → Root layout (ThemeProvider, Auth0 session)
├── (auth)/                  → Auth-required route group (middleware protected)
│   ├── dashboard/           → Main FinOps dashboard overview
│   ├── cost-and-usage/      → FinOps analytics module
│   │   ├── page.tsx         → Overview with cost trend charts
│   │   ├── unit-cost/       → Unit cost analysis (summary + time-series)
│   │   └── optimization/    → Optimization indicators and anomaly views
│   ├── redshift/            → Redshift health module
│   │   ├── page.tsx         → Cluster overview
│   │   ├── table-analysis/  → Table metrics and vacuum health
│   │   ├── query-analysis/  → Slow and spilling queries
│   │   ├── alerts/          → Alert event log and management
│   │   └── observe/         → Live cluster observation
│   ├── iam/                 → Identity & access management
│   │   ├── users/           → User management table and modals
│   │   ├── groups/          → Group management
│   │   └── roles/           → Role and permission management
│   ├── monitoring/          → Alerts and escalation
│   │   ├── alert-rules/     → Rule configuration
│   │   ├── escalation/      → Escalation policy builder
│   │   └── notifications/   → Notification channel setup
│   └── vidura/              → AI chat interface
│       └── page.tsx         → Full-page chat with session sidebar
└── api/                     → API route handlers (Next.js → FastAPI proxy)
    └── vidura/
        └── route.ts         → Proxy: POST /api/vidura → FastAPI /ask`}
      />

      <h2>Key Architectural Decisions</h2>

      <h3>Module Isolation</h3>
      <p>
        Each feature module (<code>cost-and-usage</code>, <code>redshift</code>,{" "}
        <code>iam</code>, <code>monitoring</code>, <code>vidura</code>) has its
        own nested layout component. This means each module can independently
        define its sidebar, header state, and data prefetch without affecting
        other modules.
      </p>

      <h3>Server Components for Data Fetching</h3>
      <p>
        By default, all page and layout components are React Server Components
        (RSC). They fetch data directly on the server using the authenticated
        user&apos;s session token, then pass the pre-fetched data as props to
        client components. This eliminates loading skeletons for the initial
        render of most pages.
      </p>

      <h3>Client Components for Interactive UI</h3>
      <p>
        Only components that require browser APIs or user interaction are marked
        with <code>&apos;use client&apos;</code>:
      </p>
      <ul>
        <li>Recharts chart components (require DOM measurement)</li>
        <li>Form modals with controlled inputs</li>
        <li>The Vidura chat message thread (streaming updates)</li>
        <li>The &quot;Ask Vidura&quot; floating button and drawer</li>
      </ul>

      <h3>API Routes as Backend Proxy</h3>
      <p>
        The Next.js <code>api/</code> directory contains thin proxy route handlers
        that forward requests from the browser to the FastAPI backend. This pattern:
      </p>
      <ul>
        <li>Keeps the FastAPI backend URL private from the browser</li>
        <li>Allows the Next.js middleware to validate auth before proxying</li>
        <li>Enables edge-level caching for read-heavy endpoints</li>
      </ul>

      <h3>Auth0 Middleware Route Protection</h3>

      <CodeBlock
        filename="middleware.ts — Route Protection"
        language="typescript"
        code={`import { withMiddlewareAuthRequired } from "@auth0/nextjs-auth0/edge";

export default withMiddlewareAuthRequired();

export const config = {
  matcher: ["/(auth)/:path*", "/api/vidura/:path*"],
};`}
      />

      <Callout type="info" title="Route Groups">
        The <code>(auth)</code> route group uses parentheses notation — this is a
        Next.js App Router convention that groups routes under shared middleware
        without adding a URL segment. All routes inside <code>(auth)/</code> are
        protected by Auth0 middleware; the URL remains{" "}
        <code>/dashboard</code>, not <code>/auth/dashboard</code>.
      </Callout>
    </article>
  );
}
