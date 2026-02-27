import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function CostAndUsagePage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Web</Badge>
        <Badge variant="secondary">FinOps</Badge>
      </div>

      <h1>Cost & Usage Analytics</h1>

      <p>
        The Cost & Usage Analytics module provides financial intelligence for
        Amazon Redshift workloads. It visualizes compute costs, tracks usage
        trends, compares periods, and surfaces optimization opportunities through
        a set of interconnected dashboards.
      </p>

      <p>
        Route prefix: <code>/cost-and-usage</code>
      </p>

      <h2>Module Structure</h2>

      <CodeBlock
        filename="Route Tree"
        language="text"
        code={`/cost-and-usage
├── /                          → Overview dashboard
└── /unit-cost                 → Unit Cost Analysis
    ├── /cost-summary          → Cost breakdown by metrics
    ├── /cost-trends           → Time-series cost analysis
    └── /period-compare        → Cross-period comparison
└── /optimization
    ├── /indicators            → Cost optimization indicators
    ├── /advanced-mode         → Deep optimization analysis
    ├── /stability             → Performance stability metrics
    ├── /waste-detection       → Identify cost waste patterns
    └── /thresholds-config     → Configure alert thresholds`}
      />

      <h2>Overview Dashboard</h2>

      <p>
        The landing page aggregates key cost metrics across all Redshift clusters
        associated with the tenant. It displays:
      </p>

      <ul>
        <li>
          <strong>Total monthly spend</strong> — Aggregated Redshift compute
          cost for the current billing period
        </li>
        <li>
          <strong>Period-over-period delta</strong> — Percentage and absolute
          change vs. the prior period
        </li>
        <li>
          <strong>Top cost drivers</strong> — Services and query groups
          consuming the most compute
        </li>
        <li>
          <strong>Trend sparklines</strong> — 30-day cost trajectory using
          Recharts AreaChart
        </li>
      </ul>

      <h2>Unit Cost Analysis</h2>

      <h3>Cost Summary</h3>

      <p>
        Breaks down costs by multiple dimensions simultaneously, enabling
        cross-analysis of what drives Redshift spend:
      </p>

      <ul>
        <li>
          <strong>By Query Group</strong> — Identify high-cost workloads by
          application or team
        </li>
        <li>
          <strong>By Node Type</strong> — RA3, DC2, DS2 cost comparison
        </li>
        <li>
          <strong>By Purchase Option</strong> — On-demand vs. Reserved Instance
          economics
        </li>
        <li>
          <strong>By Account</strong> — Multi-account cost attribution for
          enterprises
        </li>
      </ul>

      <h3>Cost Trends</h3>

      <p>
        Time-series visualization of cost trajectories using Recharts LineChart
        and AreaChart components. Supports:
      </p>

      <ul>
        <li>
          <strong>Daily granularity</strong> — Identify day-of-week cost
          patterns
        </li>
        <li>
          <strong>Weekly/monthly aggregation</strong> — Smooth out noise for
          strategic decisions
        </li>
        <li>
          <strong>Multi-metric overlay</strong> — Compare compute, storage, and
          data transfer costs on a single chart
        </li>
        <li>
          <strong>Forecasting indicator</strong> — Projected month-end cost
          based on current run rate
        </li>
      </ul>

      <h3>Period Compare</h3>

      <p>
        Side-by-side comparison of two custom time ranges using Recharts
        BarChart with negative values. This view helps identify:
      </p>

      <ul>
        <li>Seasonal cost variation</li>
        <li>Impact of schema changes or new workloads</li>
        <li>Savings from optimization initiatives</li>
      </ul>

      <h2>Optimization</h2>

      <h3>Indicators</h3>

      <p>
        A dashboard of pre-computed optimization signals. Each indicator shows
        the current value, target threshold, and recommended action:
      </p>

      <div className="not-prose overflow-x-auto my-4">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="text-left p-3 font-semibold border-b border-border">
                Indicator
              </th>
              <th className="text-left p-3 font-semibold border-b border-border">
                What it measures
              </th>
              <th className="text-left p-3 font-semibold border-b border-border">
                Threshold
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              [
                "Disk Spill Rate",
                "% of queries spilling to disk",
                "< 5%",
              ],
              ["Unsorted Row %", "Rows not in sort key order", "< 5%"],
              [
                "Vacuum Lag",
                "Days since last vacuum on large tables",
                "< 7 days",
              ],
              [
                "Avg Queue Time",
                "Mean WLM queue wait time",
                "< 30 seconds",
              ],
              [
                "Stats Staleness",
                "Tables with outdated statistics",
                "0 tables",
              ],
            ].map(([ind, desc, thresh]) => (
              <tr key={ind} className="border-b border-border">
                <td className="p-3 font-medium text-foreground">{ind}</td>
                <td className="p-3 text-muted-foreground">{desc}</td>
                <td className="p-3 font-mono text-xs text-primary">
                  {thresh}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>Advanced Mode</h3>

      <p>
        A deep-dive analysis interface for experienced Redshift administrators.
        It surfaces:
      </p>

      <ul>
        <li>
          <strong>Sort key effectiveness</strong> — Percentage of queries
          benefiting from sort key scans
        </li>
        <li>
          <strong>Distribution style analysis</strong> — Tables using suboptimal
          distribution styles (ALL vs. KEY vs. EVEN)
        </li>
        <li>
          <strong>Encoding recommendations</strong> — Column compression
          opportunities with estimated storage savings
        </li>
        <li>
          <strong>Query rewrite suggestions</strong> — Common anti-patterns
          detected in query history
        </li>
      </ul>

      <h3>Stability</h3>

      <p>
        Tracks performance stability metrics over time to detect regressions.
        Uses statistical analysis to flag:
      </p>

      <ul>
        <li>
          Standard deviation in query execution time (high variance = unstable)
        </li>
        <li>P95/P99 latency trends vs. moving averages</li>
        <li>Cluster slot utilization patterns</li>
      </ul>

      <h3>Waste Detection</h3>

      <p>
        Identifies cost waste across multiple categories:
      </p>

      <ul>
        <li>
          <strong>Idle clusters</strong> — Clusters with &lt;10% CPU
          utilization during business hours
        </li>
        <li>
          <strong>Orphaned snapshots</strong> — Manual snapshots older than 90
          days with no restore history
        </li>
        <li>
          <strong>Over-provisioned node types</strong> — Clusters where DC2
          nodes could be replaced with RA3 for lower cost
        </li>
        <li>
          <strong>Underutilized Reserved Instances</strong> — RIs with &lt;50%
          utilization in the trailing 30 days
        </li>
      </ul>

      <h3>Thresholds Config</h3>

      <p>
        A configuration panel for customizing alert thresholds used by the
        Indicators view and the Monitoring module. Changes are persisted to the
        backend via the{" "}
        <code>PATCH /api/monitoring/thresholds</code> endpoint.
      </p>

      <Callout type="note" title="Data Source">
        Cost data is sourced from the AWS Cost and Usage Report (CUR) via Amazon
        Athena queries executed by the MCP server. The web frontend calls the
        Quper API, which proxies Athena results.
      </Callout>

      <h2>Key Components</h2>

      <CodeBlock
        filename="Component Tree (Cost Module)"
        language="text"
        code={`CostAndUsagePage
├── CostOverviewCard         — Summary KPI cards
├── CostTrendChart           — Recharts AreaChart wrapper
├── PeriodCompareChart       — Recharts BarChart (negative values)
├── OptimizationIndicators   — Indicator grid with status badges
├── WasteDetectionTable      — DataTable with sortable columns
└── ThresholdsConfigForm     — Form with range sliders`}
      />
    </article>
  );
}
