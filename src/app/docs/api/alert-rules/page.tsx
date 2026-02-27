import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

function MethodBadge({ method }: { method: string }) {
  const colors: Record<string, string> = {
    GET: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    POST: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
    PUT: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20",
    PATCH: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
    DELETE: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-bold border ${colors[method] ?? ""}`}>
      {method}
    </span>
  );
}

function Endpoint({
  method,
  path,
  description,
}: {
  method: string;
  path: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg border border-border bg-card my-2">
      <MethodBadge method={method} />
      <div>
        <code className="text-sm text-foreground">{path}</code>
        <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
      </div>
    </div>
  );
}

export default function AlertRulesPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">API</Badge>
        <Badge variant="secondary">Alert Rules</Badge>
      </div>

      <h1>Alert Rules</h1>

      <p>
        Alert Rules define the conditions under which the monitoring system
        creates an alert incident. They are evaluated on a schedule by the
        APScheduler background job.
      </p>

      <h2>Endpoints</h2>

      <div className="not-prose">
        <Endpoint method="GET" path="/api/v1/alert-rules" description="List all alert rules for the active tenant" />
        <Endpoint method="POST" path="/api/v1/alert-rules" description="Create a new alert rule" />
        <Endpoint method="GET" path="/api/v1/alert-rules/{id}" description="Retrieve a specific alert rule by ID" />
        <Endpoint method="PUT" path="/api/v1/alert-rules/{id}" description="Fully update an alert rule" />
        <Endpoint method="PATCH" path="/api/v1/alert-rules/{id}" description="Partially update an alert rule (e.g., enable/disable)" />
        <Endpoint method="DELETE" path="/api/v1/alert-rules/{id}" description="Delete an alert rule" />
        <Endpoint method="GET" path="/api/v1/alert-rules/{id}/history" description="Get evaluation history for a rule" />
      </div>

      <h2>AlertRule Schema</h2>

      <CodeBlock
        filename="AlertRule Model (Pydantic)"
        language="python"
        code={`class AlertRuleCreate(BaseModel):
    name: str                       # Human-readable rule name
    description: Optional[str]      # Rule purpose description
    metric: str                     # Metric identifier (e.g., "query_runtime")
    condition: str                  # "gt" | "lt" | "gte" | "lte" | "eq"
    threshold: float                # Numeric threshold value
    evaluation_window_minutes: int  # How long condition must persist
    severity: Severity              # "critical" | "high" | "medium" | "low"
    escalation_policy_id: str       # UUID of escalation policy
    cluster_id: Optional[str]       # Scope to specific Redshift cluster
    is_enabled: bool = True         # Active flag

class Severity(str, Enum):
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"`}
      />

      <h2>Create Alert Rule</h2>

      <CodeBlock
        filename="POST /api/v1/alert-rules"
        language="json"
        code={`// Request body
{
  "name": "High Query Runtime",
  "description": "Fires when any query exceeds 10 minutes",
  "metric": "query_runtime_seconds",
  "condition": "gt",
  "threshold": 600,
  "evaluation_window_minutes": 1,
  "severity": "high",
  "escalation_policy_id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "cluster_id": "my-redshift-cluster",
  "is_enabled": true
}

// Response
{
  "success": true,
  "data": {
    "id": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
    "name": "High Query Runtime",
    "tenant_id": "tenant-123",
    "created_at": "2024-01-15T10:30:00Z",
    "updated_at": "2024-01-15T10:30:00Z",
    ...
  }
}`}
      />

      <h2>Alert Rule Evaluation Logic</h2>

      <p>
        The APScheduler background job evaluates alert rules on a configurable
        interval (default: 60 seconds). The evaluation flow:
      </p>

      <CodeBlock
        filename="Evaluation Engine (Simplified)"
        language="python"
        code={`async def evaluate_alert_rule(rule: AlertRule, db: AsyncSession):
    # 1. Fetch the current metric value
    metric_value = await metrics_service.get_current_value(
        metric=rule.metric,
        cluster_id=rule.cluster_id,
        window_minutes=rule.evaluation_window_minutes
    )

    # 2. Apply the threshold condition
    condition_met = compare(metric_value, rule.condition, rule.threshold)

    # 3. Check if already triggered (avoid duplicate incidents)
    existing_incident = await incident_repo.get_active(rule.id, db)

    if condition_met and not existing_incident:
        # 4. Create new incident
        incident = await incident_repo.create(AlertIncident(
            rule_id=rule.id,
            current_value=metric_value,
            severity=rule.severity,
            status="triggered"
        ), db)
        # 5. Trigger escalation policy
        await escalation_service.start_escalation(
            rule.escalation_policy_id,
            incident.id
        )

    elif not condition_met and existing_incident:
        # 6. Auto-resolve if condition clears
        await incident_repo.resolve(existing_incident.id, db)`}
      />

      <h2>Supported Metrics</h2>

      <div className="not-prose overflow-x-auto my-4">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="text-left p-3 font-semibold border-b border-border">Metric ID</th>
              <th className="text-left p-3 font-semibold border-b border-border">Description</th>
              <th className="text-left p-3 font-semibold border-b border-border">Unit</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["query_runtime_seconds", "Maximum query runtime in evaluation window", "seconds"],
              ["disk_spill_gb", "Total disk spill in evaluation window", "GB"],
              ["queue_time_seconds", "WLM queue wait time", "seconds"],
              ["storage_utilization_pct", "Node storage used percentage", "%"],
              ["unsorted_pct", "Percentage of unsorted rows across tables", "%"],
              ["active_query_count", "Number of currently executing queries", "count"],
              ["cpu_utilization_pct", "Cluster CPU utilization", "%"],
            ].map(([id, desc, unit]) => (
              <tr key={id} className="border-b border-border">
                <td className="p-3 font-mono text-xs text-primary">{id}</td>
                <td className="p-3 text-sm text-muted-foreground">{desc}</td>
                <td className="p-3 text-xs text-muted-foreground">{unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Callout type="note" title="Custom Metrics">
        The metric system is extensible. Additional metrics can be registered in
        the <code>metrics_registry.py</code> service by implementing the
        <code>MetricProvider</code> protocol.
      </Callout>
    </article>
  );
}
