import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";
import Link from "next/link";
import {
  BarChart3,
  Database,
  Shield,
  Bell,
  Brain,
  ArrowRight,
} from "lucide-react";

const modules = [
  {
    icon: BarChart3,
    title: "Cost & Usage Analytics",
    href: "/docs/web/cost-and-usage",
    description:
      "Financial intelligence dashboards with unit cost analysis, trend visualization, and optimization recommendations.",
    color: "from-indigo-500 to-blue-500",
  },
  {
    icon: Database,
    title: "Redshift Health",
    href: "/docs/web/redshift-health",
    description:
      "Cluster health monitoring, query performance analysis, table statistics, and live query tracking.",
    color: "from-cyan-500 to-teal-500",
  },
  {
    icon: Shield,
    title: "Identity & Access Management",
    href: "/docs/web/iam",
    description:
      "Multi-tenant RBAC with user, group, role, environment, and permission management.",
    color: "from-violet-500 to-purple-500",
  },
  {
    icon: Bell,
    title: "Monitoring & Alerting",
    href: "/docs/web/monitoring",
    description:
      "Real-time alert rules, multi-stage escalation policies, and notification channel integrations.",
    color: "from-orange-500 to-amber-500",
  },
  {
    icon: Brain,
    title: "Vidura AI",
    href: "/docs/web/vidura",
    description:
      "AI-powered chat interface for analytics insights with persistent session management.",
    color: "from-emerald-500 to-green-500",
  },
];

export default function WebIntroPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Web App</Badge>
        <Badge variant="secondary">Next.js 16</Badge>
        <Badge variant="secondary">React 19</Badge>
        <Badge variant="secondary">TypeScript</Badge>
      </div>

      <h1>Quper Web Application</h1>

      <p>
        The Quper web application is a modern, enterprise-grade observability
        dashboard built with{" "}
        <strong>Next.js 16 and React 19</strong>. It provides a comprehensive
        suite of tools for monitoring and optimizing Amazon Redshift clusters,
        managing costs, controlling access, and leveraging AI-powered insights.
      </p>

      <Callout type="info" title="Project Name">
        The internal project name is <strong>Redshift Suite</strong> — a
        multi-module platform covering the full lifecycle of Redshift
        observability.
      </Callout>

      <h2>Application Architecture</h2>

      <p>
        The application follows Next.js App Router conventions with a clear
        separation between public authentication routes and protected dashboard
        routes. The root layout wraps the entire application with Auth0
        authentication and Sonner toast notifications.
      </p>

      <CodeBlock
        filename="Route Structure"
        language="text"
        code={`/                           → Redirects to /auth/sign-in
/auth/sign-in               → Email/password login
/auth/sign-up               → Account creation
/auth/create-tenant         → Tenant onboarding
/auth/send-otp              → OTP-based password reset
/auth/sso-callback          → Auth0 OAuth callback
/(dashboard)/               → Protected routes (requires auth)
  /cost-and-usage           → FinOps analytics module
  /redshift-health          → Cluster health module
  /identity-and-access-management  → IAM module
  /monitoring               → Alerting module
  /vidura                   → AI chat module`}
      />

      <h2>Tech Stack</h2>

      <div className="not-prose grid grid-cols-1 sm:grid-cols-2 gap-3 my-6">
        {[
          {
            label: "Framework",
            value: "Next.js 16 (App Router)",
            sub: "Standalone output mode",
          },
          {
            label: "UI Library",
            value: "React 19 + TypeScript 5",
            sub: "Strict mode enabled",
          },
          {
            label: "Styling",
            value: "Tailwind CSS v4",
            sub: "OKLCH color system",
          },
          {
            label: "Components",
            value: "shadcn/ui + Radix UI",
            sub: "New York style",
          },
          {
            label: "Authentication",
            value: "@auth0/nextjs-auth0 v4",
            sub: "OAuth, SSO, password",
          },
          {
            label: "Data Fetching",
            value: "Axios + Server Actions",
            sub: "Secure API calls",
          },
          {
            label: "Charts",
            value: "Recharts v2.15",
            sub: "Area, Bar, Line, Pie",
          },
          {
            label: "Animations",
            value: "Framer Motion v12",
            sub: "Smooth transitions",
          },
          {
            label: "State",
            value: "React Context",
            sub: "SchemaContext for DB selection",
          },
          {
            label: "Notifications",
            value: "Sonner v2",
            sub: "Toast notifications",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="p-3 rounded-lg border border-border bg-card"
          >
            <div className="text-xs text-muted-foreground mb-0.5">
              {item.label}
            </div>
            <div className="font-medium text-foreground text-sm">
              {item.value}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {item.sub}
            </div>
          </div>
        ))}
      </div>

      <h2>Design System</h2>

      <p>
        The application uses a sophisticated OKLCH-based color system with full
        dark mode support via <code>next-themes</code>. Colors are defined as
        CSS variables and toggled using Tailwind&apos;s{" "}
        <code>dark:</code> class prefix.
      </p>

      <h3>Color Tokens</h3>

      <div className="not-prose overflow-x-auto my-4">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="text-left p-3 font-semibold text-foreground border-b border-border">
                Token
              </th>
              <th className="text-left p-3 font-semibold text-foreground border-b border-border">
                Light Mode
              </th>
              <th className="text-left p-3 font-semibold text-foreground border-b border-border">
                Dark Mode
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              [
                "background",
                "oklch(1 0 0) — pure white",
                "oklch(0.145 0 0) — very dark navy",
              ],
              [
                "foreground",
                "oklch(0.145 0 0) — near black",
                "oklch(0.985 0 0) — near white",
              ],
              [
                "primary",
                "oklch(0.205 0 0) — dark navy",
                "oklch(0.922 0 0) — light gray",
              ],
              [
                "card",
                "oklch(1 0 0) — white",
                "oklch(0.205 0 0) — dark card",
              ],
              [
                "border",
                "oklch(0.922 0 0) — light gray",
                "oklch(1 0 0 / 10%) — subtle white",
              ],
              [
                "destructive",
                "oklch(0.577 0.245 27.3) — red",
                "oklch(0.704 0.191 22.2) — lighter red",
              ],
              ["sidebar", "oklch(0.985 0 0)", "dark navy"],
            ].map(([token, light, dark]) => (
              <tr key={token} className="border-b border-border">
                <td className="p-3 font-mono text-xs text-primary">{token}</td>
                <td className="p-3 text-muted-foreground">{light}</td>
                <td className="p-3 text-muted-foreground">{dark}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>Typography</h3>
      <p>
        The application uses <strong>Geist Sans</strong> (by Vercel) as the
        primary typeface and <strong>Geist Mono</strong> for code blocks, both
        loaded via Next.js font optimization.
      </p>

      <h3>Gradient Sidebar Pills</h3>
      <p>
        Active sidebar navigation items feature an animated gradient pill
        indicator using <code>linear-gradient(90deg, #6366f1, #06b6d4, #10b981)</code>{" "}
        — indigo → cyan → emerald — with a 3-second CSS animation cycle.
      </p>

      <h2>Modules</h2>

      <div className="not-prose grid grid-cols-1 gap-3 my-6">
        {modules.map((mod) => {
          const Icon = mod.icon;
          return (
            <Link
              key={mod.href}
              href={mod.href}
              className="group flex items-start gap-4 p-4 rounded-xl border border-border bg-card hover:border-primary/30 transition-all"
            >
              <div
                className={`p-2 rounded-lg bg-gradient-to-br ${mod.color} text-white flex-shrink-0`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors mb-1">
                  {mod.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {mod.description}
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all mt-1 flex-shrink-0" />
            </Link>
          );
        })}
      </div>

      <h2>Authentication Flow</h2>

      <p>
        The application supports three authentication methods:
      </p>

      <ol>
        <li>
          <strong>Email/Password</strong> — Direct credential authentication
          with JWT tokens stored in cookies
        </li>
        <li>
          <strong>SSO via Auth0</strong> — OAuth2 flow with Auth0 as the
          identity provider, supporting enterprise SSO
        </li>
        <li>
          <strong>OTP Password Reset</strong> — Time-based OTP sent via email
          for password recovery
        </li>
      </ol>

      <p>
        Upon successful authentication, the middleware validates the JWT token
        and routes the user to the appropriate tenant workspace. The{" "}
        <code>SchemaContext</code> stores the selected Redshift schema globally
        so all dashboard modules use the same database context.
      </p>

      <h2>Data Fetching Pattern</h2>

      <CodeBlock
        filename="Server Action Pattern"
        language="typescript"
        code={`// Standard API response structure
type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
};

// Server action example (cost-and-usage)
async function fetchCostTrends(
  params: CostFilterParams
): Promise<ApiResponse<CostTrend[]>> {
  try {
    const response = await axios.get('/api/finops/trends', { params });
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: 'Failed to fetch cost trends' };
  }
}`}
      />
    </article>
  );
}
