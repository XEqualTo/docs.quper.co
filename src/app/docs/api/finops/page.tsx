import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

function MethodBadge({ method }: { method: string }) {
  const colors: Record<string, string> = {
    GET: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    POST: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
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

export default function FinOpsPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">API</Badge>
        <Badge variant="secondary">FinOps</Badge>
        <Badge variant="secondary">Athena</Badge>
        <Badge variant="secondary">CUR</Badge>
      </div>

      <h1>FinOps Analytics API</h1>

      <p>
        The FinOps API proxies AWS Cost and Usage Report (CUR) data via Amazon
        Athena queries. It provides cost summaries, trend analysis, period
        comparisons, and optimization recommendations for Redshift workloads.
      </p>

      <Callout type="info" title="Data Source">
        All cost data is sourced from the AWS Cost Intelligence Dashboard (CID)
        views stored in Amazon Athena. The API executes pre-built SQL queries
        against these views and returns structured JSON.
      </Callout>

      <h2>Cost Summary Endpoints</h2>

      <div className="not-prose">
        <Endpoint method="GET" path="/api/v1/finops/cost-summary" description="Aggregated cost breakdown by service, account, and purchase option" />
        <Endpoint method="GET" path="/api/v1/finops/cost-trends" description="Time-series cost data for trend visualization" />
        <Endpoint method="GET" path="/api/v1/finops/period-compare" description="Side-by-side cost comparison for two time ranges" />
        <Endpoint method="GET" path="/api/v1/finops/optimization" description="Optimization recommendations with estimated savings" />
        <Endpoint method="GET" path="/api/v1/finops/waste-detection" description="Idle resources, orphaned snapshots, and RI underutilization" />
      </div>

      <h2>Cost Summary Query Parameters</h2>

      <CodeBlock
        filename="GET /api/v1/finops/cost-summary"
        language="text"
        code={`Query Parameters:
  start_date     string (YYYY-MM-DD)  — Start of billing period
  end_date       string (YYYY-MM-DD)  — End of billing period
  granularity    "daily" | "weekly" | "monthly"  — Aggregation level
  group_by       "service" | "account" | "purchase_option" | "region"
  account_ids    string[] (optional)  — Filter by AWS account IDs
  services       string[] (optional)  — Filter by AWS service names`}
      />

      <h2>Cost Summary Response</h2>

      <CodeBlock
        filename="Response Schema"
        language="json"
        code={`{
  "success": true,
  "data": {
    "total_cost_usd": 142500.00,
    "period": {
      "start": "2024-01-01",
      "end": "2024-01-31"
    },
    "breakdown": [
      {
        "group": "Amazon Redshift",
        "cost_usd": 68400.00,
        "pct_of_total": 48.0,
        "change_pct": 12.5,
        "trend": "increasing"
      },
      {
        "group": "Amazon RDS",
        "cost_usd": 32100.00,
        "pct_of_total": 22.5,
        "change_pct": -3.2,
        "trend": "decreasing"
      }
    ],
    "time_series": [
      { "date": "2024-01-01", "cost_usd": 4800.00 },
      { "date": "2024-01-02", "cost_usd": 4650.00 }
    ]
  }
}`}
      />

      <h2>Redshift-Specific FinOps Endpoints</h2>

      <div className="not-prose">
        <Endpoint method="GET" path="/api/v1/finops/redshift/unit-cost" description="Cost per query, per user, and per WLM queue" />
        <Endpoint method="GET" path="/api/v1/finops/redshift/savings-plan" description="Savings Plan eligibility and coverage analysis" />
        <Endpoint method="GET" path="/api/v1/finops/redshift/ri-coverage" description="Reserved Instance coverage and utilization" />
        <Endpoint method="GET" path="/api/v1/finops/redshift/rightsizing" description="Node type rightsizing recommendations" />
      </div>

      <h2>Unit Cost Calculation</h2>

      <p>
        The unit cost endpoint calculates the effective cost per unit of
        Redshift compute consumed:
      </p>

      <CodeBlock
        filename="Unit Cost Formula"
        language="python"
        code={`# Cost per query
cost_per_query = total_period_cost / total_query_count

# Cost per second of execution
cost_per_second = total_period_cost / total_execution_seconds

# Cost per GB processed
cost_per_gb_scanned = total_period_cost / total_gb_scanned

# Effective hourly rate vs. list price
effective_rate = total_period_cost / total_node_hours
savings_vs_on_demand = (1 - effective_rate / on_demand_rate) * 100`}
      />

      <h2>Optimization Recommendations</h2>

      <p>
        The optimization endpoint aggregates findings from multiple CID views
        and Compute Optimizer reports to return prioritized recommendations:
      </p>

      <CodeBlock
        filename="GET /api/v1/finops/optimization Response"
        language="json"
        code={`{
  "recommendations": [
    {
      "category": "rightsizing",
      "resource_type": "redshift-cluster",
      "resource_id": "my-cluster",
      "current_type": "dc2.8xlarge",
      "recommended_type": "ra3.4xlarge",
      "monthly_savings_usd": 1840.00,
      "annual_savings_usd": 22080.00,
      "confidence": "high",
      "reason": "Storage I/O pattern suits managed storage (RA3)",
      "risk": "medium"
    }
  ],
  "total_monthly_savings_usd": 18200.00,
  "total_annual_savings_usd": 218400.00
}`}
      />
    </article>
  );
}
