import Link from "next/link";
import { DocsHeader } from "@/components/docs-header";
import {
  Github,
  ExternalLink,
  BarChart3,
  Database,
  Shield,
  Bell,
  Brain,
  Zap,
  ArrowRight,
  Globe,
  Server,
  Cpu,
  RefreshCw,
} from "lucide-react";

const tabs = [
  {
    id: "web",
    label: "Web App",
    href: "/docs/web",
    icon: Globe,
    description:
      "React-based dashboard for Redshift observability, cost analytics, IAM, and AI-powered insights.",
    color: "from-indigo-500 to-cyan-500",
    badge: "Next.js 16",
  },
  {
    id: "api",
    label: "API",
    href: "/docs/api",
    icon: Server,
    description:
      "FastAPI backend powering multi-tenant alerting, escalation policies, FinOps analytics, and RBAC.",
    color: "from-violet-500 to-purple-500",
    badge: "FastAPI",
  },
  {
    id: "mcp",
    label: "MCP",
    href: "/docs/mcp",
    icon: Cpu,
    description:
      "LangChain-powered AI agent with 25 tools for AWS cost intelligence and Redshift performance analysis.",
    color: "from-orange-500 to-amber-500",
    badge: "LangChain",
  },
  {
    id: "qupersync",
    label: "QuperSync",
    href: "/docs/qupersync",
    icon: RefreshCw,
    description:
      "Domain-driven data sync engine that synchronizes Redshift data to PostgreSQL with scheduled jobs.",
    color: "from-emerald-500 to-teal-500",
    badge: "Python 3.13",
  },
];

const features = [
  {
    icon: BarChart3,
    title: "Cost & Usage Analytics",
    description:
      "Deep-dive cost analysis with unit economics, period comparisons, waste detection, and optimization recommendations.",
  },
  {
    icon: Database,
    title: "Redshift Health",
    description:
      "Comprehensive cluster monitoring including query analysis, storage metrics, vacuum stats, and disk spill detection.",
  },
  {
    icon: Shield,
    title: "Identity & Access Management",
    description:
      "Multi-tenant RBAC with fine-grained user, group, role, and permission management across environments.",
  },
  {
    icon: Bell,
    title: "Monitoring & Alerting",
    description:
      "Real-time alert rules, escalation policies, notification channels, and on-call schedule management.",
  },
  {
    icon: Brain,
    title: "Vidura AI",
    description:
      "AI-powered analytics chat with session management, streaming responses, and Redshift-aware context.",
  },
  {
    icon: Zap,
    title: "QuperSync Engine",
    description:
      "Automated APScheduler-driven data pipeline from Redshift to PostgreSQL with DDD architecture.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <DocsHeader />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent" />
        <div className="relative max-w-6xl mx-auto px-6 py-24">
          <div className="max-w-3xl">
            {/* Pill badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-sm text-primary font-medium mb-6">
              <span className="w-1.5 h-1.5 rounded-full gradient-pill" />
              <span>AWS Redshift Observability Platform</span>
            </div>

            <h1 className="text-5xl font-bold tracking-tight text-foreground mb-6 leading-tight">
              Quper
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-cyan-500 to-emerald-500">
                {" "}
                Documentation
              </span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Comprehensive technical documentation for the Quper platform —
              including cost intelligence, Redshift health monitoring, AI-powered
              analytics, and the QuperSync data engine.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/docs/web"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="https://github.com/XEqualTo/docs.quper.co"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-muted text-foreground font-medium hover:bg-muted/80 transition-colors border border-border"
              >
                <Github className="h-4 w-4" />
                GitHub
              </Link>
              <Link
                href="https://staging.quper.co"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-muted text-foreground font-medium hover:bg-muted/80 transition-colors border border-border"
              >
                <ExternalLink className="h-4 w-4" />
                staging.quper.co
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs / Product areas */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-2xl font-bold text-foreground mb-2">
          Documentation Areas
        </h2>
        <p className="text-muted-foreground mb-8">
          Explore the four core components of the Quper platform.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Link
                key={tab.id}
                href={tab.href}
                className="group relative p-6 rounded-xl border border-border bg-card hover:border-primary/30 hover:shadow-md transition-all duration-200 overflow-hidden"
              >
                <div
                  className={`absolute top-0 right-0 w-32 h-32 opacity-5 bg-gradient-to-br ${tab.color} rounded-full -translate-y-8 translate-x-8`}
                />
                <div className="flex items-start gap-4">
                  <div
                    className={`p-2.5 rounded-lg bg-gradient-to-br ${tab.color} text-white flex-shrink-0`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                        {tab.label}
                      </h3>
                      <span className="text-xs bg-muted px-2 py-0.5 rounded-full text-muted-foreground border border-border">
                        {tab.badge}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {tab.description}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all flex-shrink-0 mt-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-border bg-muted/30">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <h2 className="text-2xl font-bold text-foreground mb-2">
            Platform Capabilities
          </h2>
          <p className="text-muted-foreground mb-8">
            Everything you need to monitor, optimize, and manage your AWS
            Redshift infrastructure.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="p-5 rounded-xl border border-border bg-card"
                >
                  <div className="p-2 w-fit rounded-lg bg-primary/10 mb-3">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-1.5">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-md gradient-pill flex items-center justify-center text-white font-bold text-xs">
              Q
            </div>
            <span className="text-sm text-muted-foreground">
              © 2024 Quper. All rights reserved.
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="https://staging.quper.co"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              App
            </Link>
            <Link
              href="https://github.com/XEqualTo/docs.quper.co"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
            >
              <Github className="h-3.5 w-3.5" />
              GitHub
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
