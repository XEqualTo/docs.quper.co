import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";

export default function OptimizationPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Web</Badge>
        <Badge variant="secondary">Cost &amp; Usage</Badge>
        <Badge variant="secondary">Optimization</Badge>
      </div>

      <h1>Optimization Views</h1>

      <p>
        The Optimization section at <code>/cost-and-usage/optimization</code>{" "}
        provides four analytical views for identifying cost reduction opportunities
        and usage anomalies. Each view addresses a specific dimension of cloud
        spending efficiency.
      </p>

      <h2>Indicators View</h2>

      <p>
        The Indicators view presents three gauge cards that summarize the most
        critical efficiency signals at a glance:
      </p>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Indicator</th>
              <th className="px-4 py-3 text-left font-medium">Calculation</th>
              <th className="px-4 py-3 text-left font-medium">Good Range</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-semibold">Idle Spend %</td>
              <td className="px-4 py-3">Cost attributed to resources with zero usage in the period</td>
              <td className="px-4 py-3 text-green-600 dark:text-green-400">&lt; 5%</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-semibold">Overprovisioning</td>
              <td className="px-4 py-3">Resources with average CPU or memory utilization below threshold (Compute Optimizer signal)</td>
              <td className="px-4 py-3 text-green-600 dark:text-green-400">&lt; 15%</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-semibold">Usage Concentration</td>
              <td className="px-4 py-3">Percentage of total cost from the top 10 resources (Pareto measure)</td>
              <td className="px-4 py-3 text-yellow-600 dark:text-yellow-400">60–80%</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Baseline View (Anomaly Detection)</h2>

      <p>
        The Baseline view renders a Z-score anomaly detection chart using a
        14-day rolling window:
      </p>

      <ul>
        <li>
          <strong>Baseline band</strong>: Calculated from days D-16 to D-3
          (excluding the most recent 2 days to avoid recency bias)
        </li>
        <li>
          <strong>Expected range</strong>: Mean &plusmn; (2 &times; standard deviation)
          drawn as a shaded band
        </li>
        <li>
          <strong>Anomaly markers</strong>: Points outside the band are flagged
          in red. Z-score threshold is configurable (default: 2.0)
        </li>
        <li>
          <strong>Dimension filtering</strong>: Same dimension selector as Unit
          Cost — pivot by service, region, resource, or tag
        </li>
      </ul>

      <h2>Stability View</h2>

      <p>
        The Stability view is a scatter plot that maps each resource or service
        grouping onto a two-axis space:
      </p>

      <ul>
        <li>
          <strong>X-axis</strong>: Coefficient of Variation (CV = std dev / mean)
          — measures usage predictability. Lower CV means more stable, predictable
          usage.
        </li>
        <li>
          <strong>Y-axis</strong>: Cost magnitude (total spend in period)
        </li>
        <li>
          <strong>Commitment zone</strong>: Resources in the low-CV, high-cost
          quadrant are ideal candidates for Reserved Instances or Savings Plans
        </li>
      </ul>

      <p>
        Hovering a dot shows the resource name, CV value, and estimated annual
        savings from a 1-year commitment.
      </p>

      <h2>Advanced View</h2>

      <p>
        The Advanced view consolidates four specialized visualizations in a single
        scrollable page:
      </p>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Component</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-semibold">Calendar Heatmap</td>
              <td className="px-4 py-3">Month-view heatmap coloring each day by spend. Idle days (zero spend) shown in grey. Helps spot weekday vs. weekend patterns.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-semibold">Zero-Query Days</td>
              <td className="px-4 py-3">Count of days in the period where Redshift received zero queries. Indicates cluster idle time — a prime candidate for scheduled pausing.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-semibold">Off-Hours Donut</td>
              <td className="px-4 py-3">Percentage of total spend occurring outside business hours (configurable: default 6 PM–8 AM and weekends). High off-hours spend may indicate runaway jobs.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-semibold">Underutilized Clusters</td>
              <td className="px-4 py-3">Table of Redshift clusters with average query time &lt;5 minutes and &lt;10 queries/day in the period — candidates for downsizing.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Callout type="info" title="Configuration">
        All optimization thresholds (idle spend threshold, Z-score cutoff, business
        hours definition, CV bucket boundaries) are configurable via{" "}
        <code>/cost-and-usage/config</code>. Changes apply to all four views
        immediately on save.
      </Callout>
    </article>
  );
}
