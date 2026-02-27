import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function QuperSyncIntroPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">QuperSync</Badge>
        <Badge variant="secondary">Python 3.13</Badge>
        <Badge variant="secondary">FastAPI</Badge>
        <Badge variant="secondary">APScheduler</Badge>
      </div>

      <h1>QuperSync</h1>

      <p>
        QuperSync is an automated data synchronization service that periodically
        syncs data from <strong>Amazon Redshift</strong> to{" "}
        <strong>PostgreSQL</strong>. It follows{" "}
        <strong>Domain-Driven Design (DDD)</strong> principles with a clean
        separation between domain logic, infrastructure adapters, and the HTTP
        interface layer.
      </p>

      <p>
        The service provides both <strong>scheduled cron jobs</strong> (via
        APScheduler) and <strong>REST API endpoints</strong> for on-demand
        synchronization triggers.
      </p>

      <h2>Purpose</h2>

      <p>
        The primary use case for QuperSync is populating the Quper API&apos;s
        PostgreSQL database with Redshift system metrics. Without QuperSync,
        the API would need to query Redshift directly on every request, which
        would be slow and resource-intensive. QuperSync pre-materializes the
        data on a schedule so the API serves fast PostgreSQL reads.
      </p>

      <Callout type="info" title="Data Flow">
        Redshift (system views) → QuperSync → PostgreSQL (quper schema) → Quper
        API → Web Dashboard
      </Callout>

      <h2>Tech Stack</h2>

      <div className="not-prose grid grid-cols-1 sm:grid-cols-2 gap-3 my-6">
        {[
          { label: "Language", value: "Python 3.13+", sub: "Latest stable Python" },
          { label: "Web Framework", value: "FastAPI 0.116.0", sub: "Async ASGI server" },
          { label: "Scheduler", value: "APScheduler 3.x", sub: "AsyncIO scheduler" },
          { label: "ORM", value: "SQLAlchemy 1.4+", sub: "Async + sync support" },
          { label: "Source DB", value: "Amazon Redshift", sub: "Via redshift-connector" },
          { label: "Target DB", value: "PostgreSQL", sub: "Via asyncpg + psycopg2" },
          { label: "Migrations", value: "Alembic", sub: "Schema versioning" },
          { label: "AWS SDK", value: "boto3 1.38.46+", sub: "Redshift cluster API" },
          { label: "HTTP Client", value: "httpx", sub: "Async HTTP requests" },
          { label: "Architecture", value: "Domain-Driven Design", sub: "Clean separation of concerns" },
        ].map((item) => (
          <div key={item.label} className="p-3 rounded-lg border border-border bg-card">
            <div className="text-xs text-muted-foreground mb-0.5">{item.label}</div>
            <div className="font-medium text-foreground text-sm">{item.value}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{item.sub}</div>
          </div>
        ))}
      </div>

      <h2>Architecture Overview</h2>

      <CodeBlock
        filename="Layered Architecture (DDD)"
        language="text"
        code={`cricut.quper.qupersync/
├── domain/                    # Core business logic
│   ├── entities/              # Data models (pure Python)
│   ├── repositories/          # Abstract repository interfaces
│   └── services/              # Domain service interfaces
│
├── infrastructure/            # Concrete implementations
│   ├── redshift/              # Redshift query adapters
│   ├── postgres/              # PostgreSQL write adapters
│   ├── repositories/          # Repository implementations
│   └── scheduler/             # APScheduler configuration
│
├── interface/                 # HTTP layer
│   └── api/
│       └── v1/                # FastAPI route handlers
│
├── application/               # Application services
│   └── sync_service.py        # Orchestration layer
│
├── main.py                    # App entry point
├── alembic/                   # Database migrations
└── pyproject.toml             # Dependencies`}
      />

      <h2>Module Documentation</h2>

      <div className="not-prose grid grid-cols-1 gap-3 my-6">
        {[
          {
            title: "Sync Engine & Workflow",
            href: "/docs/qupersync/workflow",
            description: "Complete walkthrough of how data flows from Redshift to PostgreSQL including scheduling, batching, and error recovery.",
          },
          {
            title: "Domain Layer",
            href: "/docs/qupersync/domain/entities",
            description: "Domain entities, repository interfaces, and service contracts that define the core business logic.",
          },
          {
            title: "Infrastructure Layer",
            href: "/docs/qupersync/infrastructure",
            description: "Concrete database adapters, repository implementations, and the APScheduler configuration.",
          },
          {
            title: "API Endpoints",
            href: "/docs/qupersync/infrastructure/api",
            description: "REST endpoints for triggering on-demand syncs, checking sync status, and configuring schedules.",
          },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group flex items-start justify-between gap-4 p-4 rounded-xl border border-border bg-card hover:border-primary/30 transition-all"
          >
            <div>
              <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors mb-1">
                {item.title}
              </h3>
              <p className="text-sm text-muted-foreground">{item.description}</p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all flex-shrink-0 mt-1" />
          </Link>
        ))}
      </div>

      <h2>Environment Configuration</h2>

      <CodeBlock
        filename=".env Required Variables"
        language="bash"
        code={`# Source: Amazon Redshift
REDSHIFT_HOST=my-cluster.abc.us-east-1.redshift.amazonaws.com
REDSHIFT_PORT=5439
REDSHIFT_DB=dev
REDSHIFT_USER=sync_user
REDSHIFT_PASSWORD=...

# Target: PostgreSQL
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=quper
POSTGRES_USER=quper_sync
POSTGRES_PASSWORD=...

# AWS (for Redshift cluster management APIs)
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_DEFAULT_REGION=us-east-1

# Sync Configuration
SYNC_INTERVAL_SECONDS=300    # How often to run scheduled syncs (5 min)
SYNC_BATCH_SIZE=1000         # Rows per batch for large tables
TIMEZONE=US/Pacific          # Scheduler timezone`}
      />
    </article>
  );
}
