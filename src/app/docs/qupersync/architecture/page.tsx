import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function QuperSyncArchPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">QuperSync</Badge>
        <Badge variant="secondary">Architecture</Badge>
      </div>

      <h1>Architecture</h1>

      <p>
        QuperSync is built on Domain-Driven Design (DDD) principles with strict
        layer separation. The codebase is organized into three layers — domain,
        infrastructure, and interface — where each layer has clearly defined
        responsibilities and dependency rules.
      </p>

      <h2>Project Structure</h2>

      <CodeBlock
        filename="cricut.quper.qupersync/ — Folder Structure"
        language="text"
        code={`cricut.quper.qupersync/
├── domain/                  → Business logic (no external dependencies)
│   ├── entities/            → Core data models (pure Python dataclasses)
│   │   ├── cost_usage.py    → CostUsageRecord, CostUsageSummary
│   │   ├── redshift.py      → RedshiftTable, RedshiftQuery
│   │   └── sync_state.py    → SyncWatermark, SyncResult
│   ├── repositories/        → Abstract repository interfaces (ABCs)
│   │   ├── source.py        → RedshiftSourceRepository (abstract)
│   │   └── target.py        → PostgresTargetRepository (abstract)
│   └── services/            → Sync orchestration business logic
│       ├── sync_service.py  → Extract → Transform → Load orchestration
│       ├── watermark.py     → Incremental sync state management
│       └── validation.py    → Pre-flight schema validation
├── infrastructure/          → Database adapters (implements domain interfaces)
│   ├── redshift/            → Redshift source adapter
│   │   ├── connector.py     → redshift-connector connection pool
│   │   └── repository.py    → RedshiftSourceRepository implementation
│   └── postgres/            → PostgreSQL target adapter
│       ├── connector.py     → psycopg2 + SQLAlchemy connection
│       └── repository.py    → PostgresTargetRepository implementation
└── interface/               → HTTP API + scheduler entry points
    ├── api/                 → FastAPI route definitions
    │   ├── main.py          → App factory and router registration
    │   └── routes.py        → Sync job and scheduler API endpoints
    └── scheduler/           → APScheduler job definitions
        ├── setup.py         → AsyncIOScheduler initialization
        └── jobs.py          → Registered sync job functions`}
      />

      <h2>Layer Responsibilities</h2>

      <h3>Domain Layer</h3>

      <p>
        The domain layer contains all business logic and has <strong>zero external
        dependencies</strong> — no database drivers, no HTTP clients, no framework
        imports. It defines:
      </p>

      <ul>
        <li>
          <strong>Entities</strong>: Pure Python dataclasses representing the
          core data models. No ORM annotations — entities are framework-agnostic.
        </li>
        <li>
          <strong>Repository Interfaces</strong>: Abstract base classes (ABCs)
          that define the contract for data access. The domain knows what data it
          needs but not how to fetch it.
        </li>
        <li>
          <strong>Domain Services</strong>: Orchestration logic for the sync
          workflow. Services depend only on repository interfaces, not implementations.
        </li>
      </ul>

      <h3>Infrastructure Layer</h3>

      <p>
        The infrastructure layer implements the domain repository interfaces using
        real database drivers:
      </p>

      <ul>
        <li>
          <strong>Redshift adapter</strong>: Uses <code>redshift-connector</code>{" "}
          (ODBC-based Python driver) to execute extraction queries
        </li>
        <li>
          <strong>PostgreSQL adapter</strong>: Uses <code>psycopg2</code> and{" "}
          <code>SQLAlchemy</code> Core for upsert operations
        </li>
      </ul>

      <h3>Interface Layer</h3>

      <p>
        The interface layer exposes the domain services to the outside world:
      </p>

      <ul>
        <li>
          <strong>FastAPI API</strong>: REST endpoints for triggering syncs and
          managing scheduler jobs
        </li>
        <li>
          <strong>APScheduler</strong>: <code>AsyncIOScheduler</code> that runs
          sync jobs on a configurable interval without blocking the API server
        </li>
      </ul>

      <h2>Key Architectural Decisions</h2>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Decision</th>
              <th className="px-4 py-3 text-left font-medium">Rationale</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-semibold">Domain has zero infrastructure imports</td>
              <td className="px-4 py-3">Domain services can be unit tested with mock repositories without any database. Tests run without Redshift or PostgreSQL connections.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-semibold">Upsert over insert</td>
              <td className="px-4 py-3">INSERT ... ON CONFLICT DO UPDATE makes every sync run idempotent — safe to re-run after a failure without duplicating data.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-semibold">AsyncIOScheduler</td>
              <td className="px-4 py-3">Runs in the same event loop as FastAPI so IO-bound sync operations yield correctly without spawning separate threads or processes.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Callout type="info" title="Dependency Direction">
        Dependencies flow inward: interface → infrastructure → domain. The domain
        layer never imports from infrastructure or interface. This is the Dependency
        Inversion Principle — high-level business rules do not depend on low-level
        implementation details.
      </Callout>
    </article>
  );
}
