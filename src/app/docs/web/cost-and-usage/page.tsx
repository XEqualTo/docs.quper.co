import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";
import Link from "next/link";

export default function CostAndUsagePage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Web</Badge>
        <Badge variant="secondary">FinOps</Badge>
        <Badge variant="secondary">FOCUS v1.2</Badge>
      </div>

      <h1>Cost & Usage Analytics</h1>

      <p>
        The Cost &amp; Usage module is Quper&apos;s core FinOps intelligence
        layer. It is powered by the{" "}
        <strong>FOCUS v1.2 (FinOps Open Cost and Usage Specification)</strong>{" "}
        data model and surfaces seven distinct analytical capabilities — from
        unit economics to statistical anomaly detection — through a set of
        interconnected dashboards.
      </p>

      <Callout type="info" title="Data foundation">
        Every chart and table in this module reads from the Gold fact table
        (<code>qup_fact_cost_usage_daily</code>), which is pre-aggregated daily
        from the raw FOCUS silver table. This means all views reflect
        amortized effective cost by default, with list cost and billed cost
        available as alternative cost bases.
      </Callout>

      <h2>Module Structure</h2>

      <CodeBlock
        filename="Route Tree"
        language="text"
        code={`/cost-and-usage
├── /                         → Overview — KPI cards + spend trend
├── /unit-cost
│   ├── /summary              → Unit cost + efficiency by dimension
│   └── /timeseries           → Daily unit cost trend with lag growth
├── /period-compare           → Side-by-side window comparison
├── /optimization
│   ├── /indicators           → Idle, overprovision, concentration
│   ├── /baseline             → Z-score anomaly detection
│   ├── /stability            → Volatility (CV) classification
│   └── /advanced             → Idle days, zero-query, off-hours, underutil
└── /config                   → Threshold configuration panel`}
      />

      <h2>Overview Dashboard</h2>

      <p>
        The landing page aggregates the gold table into four KPI cards and a
        30-day spend sparkline:
      </p>

      <ul>
        <li>
          <strong>Total effective cost</strong> — SUM(effective_cost) for the
          current billing period, displayed with period-over-period delta
        </li>
        <li>
          <strong>List cost savings</strong> — 1 − (effective_cost ÷ list_cost),
          showing the aggregate discount rate vs. public pricing
        </li>
        <li>
          <strong>Idle spend</strong> — SUM(idle_cost) and its percentage of
          total effective cost
        </li>
        <li>
          <strong>Tag coverage</strong> — 1 − (required_tag_missing_flag rows ÷
          total rows), a FOCUS-derived tag governance signal
        </li>
      </ul>

      <h2>Unit Cost Analysis</h2>

      <h3>Summary View</h3>

      <p>
        Computes unit cost and efficiency for any grouping dimension over two
        configurable time windows. The result is a ranked table showing each
        group with its current and previous unit cost, growth percentages, and
        an efficiency ratio.
      </p>

      <p>
        The <strong>efficiency ratio</strong> answers: is cost growing
        proportionally to usage, faster, or slower? A ratio above 1.0 means cost
        grew faster than usage (spending more per unit); below 1.0 means usage
        grew faster (better economies of scale). The value is clamped to ±10 to
        suppress extreme readings from near-zero denominators.
      </p>

      <p>
        Grouping dimensions available:{" "}
        <code>service</code>, <code>region</code>, <code>resource</code>,{" "}
        <code>billing_account</code>, <code>workload</code>,{" "}
        <code>cost_type</code>, or any <code>tag:&lt;key&gt;</code> value. All
        are direct FOCUS v1.2 columns or derived from them.
      </p>

      <h3>Time-Series View</h3>

      <p>
        Renders daily unit cost as a line chart using Recharts, with a secondary
        line for the day-over-day growth rate. Data is computed using a SQL LAG
        window function partitioned by group key — a single query pass produces
        all daily deltas without self-joins.
      </p>

      <h2>Period Comparison</h2>

      <p>
        Side-by-side bar chart comparing two time windows of equal length. Two
        modes are supported:
      </p>

      <ul>
        <li>
          <strong>Previous period</strong> — The N days immediately before the
          current window. Best for detecting week-over-week or sprint-over-sprint
          drift.
        </li>
        <li>
          <strong>Month-to-date (MTD)</strong> — The same calendar day span in
          the prior month. Best for budget-cycle comparisons.
        </li>
      </ul>

      <p>
        The comparison uses a FULL OUTER JOIN so resources present in only one
        period are still surfaced — newly provisioned workloads appear with a
        100 % increase; decommissioned ones appear with a 100 % decrease. The
        chart uses Recharts BarChart with negative values to show deltas inline.
      </p>

      <h2>Optimization Indicators</h2>

      <h3>Indicators Dashboard</h3>

      <p>
        Three optimization signals displayed as gauge cards, each with a current
        value, a configurable threshold, and a status badge:
      </p>

      <div className="not-prose overflow-x-auto my-4">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="text-left p-3 font-semibold border-b border-border">Indicator</th>
              <th className="text-left p-3 font-semibold border-b border-border">What it measures</th>
              <th className="text-left p-3 font-semibold border-b border-border">Default threshold</th>
            </tr>
          </thead>
          <tbody>
            {[
              [
                "Idle Spend %",
                "SUM(idle_cost) ÷ SUM(effective_cost) × 100, where idle_cost is pre-flagged in the gold table by the enrichment job",
                "Alert when > 5 %",
              ],
              [
                "Overprovisioning",
                "Resources where avg_cpu < 20 %, avg_queue_time < 5 s, AND avg_latency_p95 < 100 ms simultaneously",
                "All three conditions must hold",
              ],
              [
                "Usage Concentration",
                "Top-3 groups' share of total usage_quantity. High concentration = single-team risk",
                "Flag when top-3 > 80 %",
              ],
            ].map(([indicator, desc, threshold]) => (
              <tr key={indicator} className="border-b border-border">
                <td className="p-3 font-medium text-foreground">{indicator}</td>
                <td className="p-3 text-sm text-muted-foreground">{desc}</td>
                <td className="p-3 text-xs font-mono text-primary">{threshold}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>Baseline Anomaly Detection</h3>

      <p>
        A line chart overlaying daily spend against a 14-day rolling baseline
        band (mean ± 1 standard deviation). Days where the Z-score exceeds the
        configured threshold are highlighted with a red point marker.
      </p>

      <p>
        The baseline window spans <strong>D-16 to D-3</strong> — the 14 days
        ending two days before the current day. This prevents today&apos;s spike
        from influencing its own reference. A minimum of 7 data points are
        required before any anomaly flag is shown.
      </p>

      <h3>Stability (Volatility) View</h3>

      <p>
        Each resource or service group is classified into one of four stability
        buckets based on the 14-day rolling Coefficient of Variation (CV =
        stddev ÷ mean) of daily spend. The view renders a scatter plot of CV vs.
        cost magnitude, allowing teams to identify high-cost, high-volatility
        workloads as the primary commitment candidates.
      </p>

      <div className="not-prose overflow-x-auto my-4">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="text-left p-3 font-semibold border-b border-border">Stability</th>
              <th className="text-left p-3 font-semibold border-b border-border">CV</th>
              <th className="text-left p-3 font-semibold border-b border-border">Commitment recommendation</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Stable", "< 0.15", "3-year Reserved Instance or Savings Plan"],
              ["Moderate", "0.15 – 0.40", "1-year commitment with flex"],
              ["Volatile", "0.40 – 0.75", "On-demand or Compute Savings Plan"],
              ["Highly Volatile", "≥ 0.75", "No commitment — investigate scheduling"],
            ].map(([label, cv, rec]) => (
              <tr key={label} className="border-b border-border">
                <td className="p-3 font-medium text-foreground">{label}</td>
                <td className="p-3 font-mono text-xs text-primary">{cv}</td>
                <td className="p-3 text-sm text-muted-foreground">{rec}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>Advanced Optimization</h3>

      <p>
        Four deeper waste-detection views, each addressing a pattern that the
        summary indicators cannot capture alone:
      </p>

      <ul>
        <li>
          <strong>Idle Days</strong> — Calendar heatmap of days where
          <code>idle_flag = TRUE</code> per resource, plus total idle_cost
          attributable to those days
        </li>
        <li>
          <strong>Zero-Query Days</strong> — Redshift-specific: days where
          compute cost was charged but no queries were executed (query_count = 0
          in the gold table)
        </li>
        <li>
          <strong>Off-Hours Spend</strong> — Donut chart of cost incurred
          outside business hours, computed from the silver table&apos;s
          hourly charge_period_start. Business hours are configurable per
          tenant (default 09:00 – 18:00 UTC)
        </li>
        <li>
          <strong>Underutilised Clusters</strong> — Table of resources where
          measured CPU was above zero but below 30 % (default threshold),
          distinguishing under-use from true idle
        </li>
      </ul>

      <h2>Threshold Configuration</h2>

      <p>
        The <code>/config</code> route renders a form backed by the{" "}
        <code>qup_config_idle_thresholds</code> table. All nine threshold values
        — idle CPU, idle query count, overprovisioning CPU/queue/latency,
        concentration top-N, business hours start/end, and underutilisation CPU
        — can be updated at runtime. Changes propagate to all subsequent queries
        without a service restart.
      </p>

      <Callout type="note" title="API Reference">
        The full mathematical specification for each formula, the exact SQL
        window function patterns, and the FOCUS column mapping are documented
        in the <Link href="/docs/api/finops">FinOps API reference</Link>.
      </Callout>
    </article>
  );
}
