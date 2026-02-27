import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";

export default function UnitCostPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Web</Badge>
        <Badge variant="secondary">Cost &amp; Usage</Badge>
      </div>

      <h1>Unit Cost Analysis</h1>

      <p>
        Unit Cost Analysis answers the question: how much does each unit of usage
        cost, and is that ratio improving or degrading over time? The view has two
        modes — <strong>Summary</strong> and <strong>Time-Series</strong> — toggled
        via a tab in the page header.
      </p>

      <Callout type="info" title="Formula">
        <strong>Unit Cost</strong> = SUM(effective_cost) &divide; SUM(usage_quantity)
        <br />
        <strong>Efficiency Ratio</strong> = CLAMP(&minus;10, 10, &Delta;cost% &divide; &Delta;usage%)
        <br />
        An efficiency ratio above 1 means cost is growing faster than usage — a
        sign of declining efficiency.
      </Callout>

      <h2>Summary View</h2>

      <p>
        The Summary view presents a ranked table of groupings with period-over-period
        comparison. Each row represents one combination of the selected dimension.
      </p>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Column</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs">Dimension Value</td>
              <td className="px-4 py-3">The group label (e.g., service name, region, resource ID)</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">Current Unit Cost</td>
              <td className="px-4 py-3">Unit cost for the selected current period ($/unit)</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">Previous Unit Cost</td>
              <td className="px-4 py-3">Unit cost for the prior comparison period</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">% Change</td>
              <td className="px-4 py-3">Period-over-period change in unit cost. Red if cost increased, green if decreased.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">Efficiency Ratio</td>
              <td className="px-4 py-3">
                Cost growth &divide; usage growth, clamped to &plusmn;10. Values above 1 indicate cost growing faster than usage.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>Dimension Selector</h3>

      <p>
        The dimension selector lets users pivot the table by different grouping
        keys. Available dimensions:
      </p>

      <div className="not-prose my-4 flex flex-wrap gap-2">
        {["service", "region", "resource", "billing_account", "workload", "cost_type", "tag:team", "tag:env", "tag:project"].map((dim) => (
          <span key={dim} className="rounded-md border border-border bg-muted px-3 py-1 font-mono text-xs">
            {dim}
          </span>
        ))}
      </div>

      <p>
        Tag dimensions are dynamically populated from the available AWS cost
        allocation tags in the tenant&apos;s CID data. Any tag key present in the
        data appears in the selector.
      </p>

      <h2>Time-Series View</h2>

      <p>
        The Time-Series view renders a dual-axis Recharts line chart:
      </p>

      <ul>
        <li>
          <strong>Primary line</strong>: Daily unit cost over the selected date range
        </li>
        <li>
          <strong>Secondary line</strong>: Day-over-day growth rate (%) derived from
          a SQL <code>LAG()</code> window function
        </li>
      </ul>

      <p>
        Both series are computed in a single Redshift query using a window function
        to calculate daily deltas without requiring a self-join:
      </p>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Query Component</th>
              <th className="px-4 py-3 text-left font-medium">SQL Pattern</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3">Daily unit cost</td>
              <td className="px-4 py-3 font-mono text-xs">SUM(effective_cost) / NULLIF(SUM(usage_quantity), 0)</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Previous day&apos;s unit cost</td>
              <td className="px-4 py-3 font-mono text-xs">LAG(unit_cost, 1) OVER (ORDER BY usage_date)</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Day-over-day change (%)</td>
              <td className="px-4 py-3 font-mono text-xs">(unit_cost - prev_unit_cost) / NULLIF(prev_unit_cost, 0) * 100</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Date Range Controls</h2>

      <p>
        Both views support a date range picker with presets: Last 7 days, Last 30
        days, Last 90 days, and custom date range. The comparison period is
        automatically set to the same length immediately preceding the selected
        range (e.g., selecting &quot;Last 30 days&quot; compares against the prior 30 days).
      </p>
    </article>
  );
}
