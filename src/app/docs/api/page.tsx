import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const modules = [
  {
    title: "Alert Management",
    href: "/docs/api/alert-rules",
    description: "CRUD operations for alert rules, incidents, and alert lifecycle management.",
    badge: "POST/GET/PATCH/DELETE",
  },
  {
    title: "Escalation Policies",
    href: "/docs/api/escalation-policies",
    description: "Multi-stage escalation workflows with configurable delays and notification targets.",
    badge: "POST/GET/PUT/DELETE",
  },
  {
    title: "Notification Channels",
    href: "/docs/api/notification-channels",
    description: "Email, SMS, Slack, and webhook channel configuration.",
    badge: "POST/GET/PUT/DELETE",
  },
  {
    title: "Identity & Access",
    href: "/docs/api/users",
    description: "User, group, role, and environment management endpoints.",
    badge: "POST/GET/PUT/DELETE",
  },
  {
    title: "FinOps Analytics",
    href: "/docs/api/finops",
    description: "Cost and usage data endpoints powered by Athena/CUR integration.",
    badge: "GET",
  },
];

export default function ApiIntroPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">API</Badge>
        <Badge variant="secondary">FastAPI</Badge>
        <Badge variant="secondary">Python 3.10+</Badge>
        <Badge variant="secondary">PostgreSQL</Badge>
      </div>

      <h1>Quper API</h1>

      <p>
        The Quper API is a comprehensive multi-tenant alerting, escalation, and
        monitoring backend built with <strong>FastAPI</strong> and{" "}
        <strong>PostgreSQL</strong>. It provides sophisticated alert rule
        management, notification routing, escalation policies, role-based access
        control, and FinOps analytics capabilities.
      </p>

      <Callout type="info" title="Base URL">
        The API is served via FastAPI with Uvicorn. In production deployments it
        runs behind an nginx reverse proxy. Configure the base URL via the{" "}
        <code>NEXT_PUBLIC_API_URL</code> environment variable in the web app.
      </Callout>

      <h2>Tech Stack</h2>

      <div className="not-prose grid grid-cols-1 sm:grid-cols-2 gap-3 my-6">
        {[
          { label: "Framework", value: "FastAPI 0.116.0", sub: "Async Python web framework" },
          { label: "ORM", value: "SQLAlchemy 1.4", sub: "Async + sync support" },
          { label: "Database", value: "PostgreSQL", sub: "Primary data store" },
          { label: "Migrations", value: "Alembic", sub: "Schema versioning" },
          { label: "AWS SDK", value: "boto3 1.38.46", sub: "Redshift & S3 integration" },
          { label: "Scheduler", value: "APScheduler", sub: "Background job management" },
          { label: "Auth", value: "PyJWT", sub: "JWT token handling" },
          { label: "Driver", value: "asyncpg + psycopg2", sub: "Async + sync PostgreSQL" },
        ].map((item) => (
          <div key={item.label} className="p-3 rounded-lg border border-border bg-card">
            <div className="text-xs text-muted-foreground mb-0.5">{item.label}</div>
            <div className="font-medium text-foreground text-sm">{item.value}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{item.sub}</div>
          </div>
        ))}
      </div>

      <h2>Project Structure</h2>

      <CodeBlock
        filename="Directory Layout"
        language="text"
        code={`cricut.quper.api/
├── main.py                    # FastAPI app initialization & router registration
├── start_server.py            # Uvicorn entry point
├── app/
│   ├── api/
│   │   └── v1/
│   │       ├── alert_rules/   # Alert rule CRUD endpoints
│   │       ├── alerts/        # Alert lifecycle endpoints
│   │       ├── escalation/    # Escalation policy endpoints
│   │       ├── notifications/ # Notification channel endpoints
│   │       ├── schedules/     # On-call schedule endpoints
│   │       ├── users/         # User management endpoints
│   │       ├── groups/        # Group management endpoints
│   │       ├── roles/         # Role management endpoints
│   │       ├── environments/  # Environment endpoints
│   │       └── finops/        # FinOps analytics endpoints
│   ├── models/                # SQLAlchemy ORM models
│   ├── schemas/               # Pydantic request/response schemas
│   ├── services/              # Business logic layer
│   ├── repositories/          # Database access layer
│   └── core/
│       ├── database.py        # DB connection & session factory
│       ├── config.py          # Environment variable config
│       └── auth.py            # JWT auth dependencies
├── alembic/                   # Database migrations
└── pyproject.toml             # Dependencies`}
      />

      <h2>Authentication</h2>

      <p>
        The API uses JWT bearer tokens for authentication. Tokens are issued by
        the auth service and validated on every request via a FastAPI dependency:
      </p>

      <CodeBlock
        language="python"
        code={`# FastAPI auth dependency
async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db)
) -> User:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401)
    except JWTError:
        raise HTTPException(status_code=401)

    user = await user_repository.get_by_id(db, user_id)
    if user is None:
        raise HTTPException(status_code=401)
    return user`}
      />

      <h2>Standard Response Format</h2>

      <p>All endpoints return a consistent response envelope:</p>

      <CodeBlock
        filename="Success Response"
        language="json"
        code={`{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully"
}`}
      />

      <CodeBlock
        filename="Error Response"
        language="json"
        code={`{
  "success": false,
  "error": "Resource not found",
  "detail": "Alert rule with id 'abc123' does not exist"
}`}
      />

      <h2>Multi-tenancy</h2>

      <p>
        Every request is scoped to a tenant (environment). The tenant ID is
        extracted from the JWT payload and used to filter all database queries:
      </p>

      <CodeBlock
        language="python"
        code={`# All queries include tenant_id filter
async def get_alert_rules(
    db: AsyncSession,
    tenant_id: str,  # Extracted from JWT
    skip: int = 0,
    limit: int = 100,
) -> list[AlertRule]:
    result = await db.execute(
        select(AlertRule)
        .where(AlertRule.tenant_id == tenant_id)
        .offset(skip)
        .limit(limit)
    )
    return result.scalars().all()`}
      />

      <h2>API Modules</h2>

      <div className="not-prose grid grid-cols-1 gap-3 my-6">
        {modules.map((mod) => (
          <Link
            key={mod.href}
            href={mod.href}
            className="group flex items-start justify-between gap-4 p-4 rounded-xl border border-border bg-card hover:border-primary/30 transition-all"
          >
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                  {mod.title}
                </h3>
                <span className="text-xs bg-muted px-2 py-0.5 rounded font-mono text-muted-foreground border border-border">
                  {mod.badge}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">{mod.description}</p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all flex-shrink-0 mt-1" />
          </Link>
        ))}
      </div>
    </article>
  );
}
