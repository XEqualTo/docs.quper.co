import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";

export default function TableAnalysisPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Web</Badge>
        <Badge variant="secondary">Redshift Health</Badge>
      </div>

      <h1>Table Analysis</h1>

      <p>
        The Table Analysis dashboard provides deep-dive metrics for every table
        in the connected Redshift cluster. It surfaces vacuum health, encoding
        efficiency, and data quality signals in a searchable, sortable table with
        drill-down detail panels.
      </p>

      <h2>Table Metrics Table</h2>

      <p>
        The main table lists all Redshift user tables with the following columns:
      </p>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Column</th>
              <th className="px-4 py-3 text-left font-medium">Source</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3">Table Name</td>
              <td className="px-4 py-3 font-mono text-xs">svv_table_info</td>
              <td className="px-4 py-3">Schema-qualified table name</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Size (MB)</td>
              <td className="px-4 py-3 font-mono text-xs">svv_table_info</td>
              <td className="px-4 py-3">Total on-disk size across all nodes</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Row Count</td>
              <td className="px-4 py-3 font-mono text-xs">svv_table_info</td>
              <td className="px-4 py-3">Estimated visible row count (excludes ghost rows)</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Sort Key</td>
              <td className="px-4 py-3 font-mono text-xs">svv_table_info</td>
              <td className="px-4 py-3">First sort key column name</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Dist Style</td>
              <td className="px-4 py-3 font-mono text-xs">svv_table_info</td>
              <td className="px-4 py-3">Distribution style: KEY, EVEN, ALL, or AUTO</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Last ANALYZE</td>
              <td className="px-4 py-3 font-mono text-xs">stl_analyze</td>
              <td className="px-4 py-3">Timestamp of most recent ANALYZE operation</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Last VACUUM</td>
              <td className="px-4 py-3 font-mono text-xs">stl_vacuum</td>
              <td className="px-4 py-3">Timestamp of most recent VACUUM operation</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Unsorted %</td>
              <td className="px-4 py-3 font-mono text-xs">svv_table_info</td>
              <td className="px-4 py-3">Percentage of rows not in sort key order. High values degrade query scan performance.</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Ghost Row %</td>
              <td className="px-4 py-3 font-mono text-xs">svv_table_info</td>
              <td className="px-4 py-3">Percentage of rows marked for deletion but not yet reclaimed by VACUUM</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Alert Flags</td>
              <td className="px-4 py-3 font-mono text-xs">stl_alert_event_log</td>
              <td className="px-4 py-3">Icons for active alert types: sort key, deletes, NL join, distribution, broadcast, stale stats</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Health Indicators</h2>

      <p>
        Row-level color coding highlights tables requiring attention:
      </p>

      <div className="not-prose my-4 flex flex-col gap-2">
        <div className="flex items-center gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-2 dark:border-red-800 dark:bg-red-950/30">
          <span className="h-2 w-2 rounded-full bg-red-500"></span>
          <span className="text-sm"><strong>Red:</strong> Unsorted % &gt; 20% or Ghost Row % &gt; 30% — immediate VACUUM recommended</span>
        </div>
        <div className="flex items-center gap-3 rounded-md border border-yellow-200 bg-yellow-50 px-4 py-2 dark:border-yellow-800 dark:bg-yellow-950/30">
          <span className="h-2 w-2 rounded-full bg-yellow-500"></span>
          <span className="text-sm"><strong>Yellow:</strong> Last ANALYZE &gt; 7 days or Last VACUUM &gt; 14 days — maintenance due soon</span>
        </div>
        <div className="flex items-center gap-3 rounded-md border border-green-200 bg-green-50 px-4 py-2 dark:border-green-800 dark:bg-green-950/30">
          <span className="h-2 w-2 rounded-full bg-green-500"></span>
          <span className="text-sm"><strong>Green:</strong> All metrics within healthy thresholds</span>
        </div>
      </div>

      <h2>Table Detail Panel</h2>

      <p>
        Clicking a table row opens a slide-in detail panel with six sections:
      </p>

      <ul>
        <li>
          <strong>Column Encoding</strong> — Each column with its compression
          encoding type and selectivity. Columns with <code>raw</code> encoding
          on large tables are flagged as optimization opportunities.
        </li>
        <li>
          <strong>Sort Key Effectiveness</strong> — Ratio of zone maps skipped
          vs. scanned, indicating how well the sort key aligns with query predicates.
        </li>
        <li>
          <strong>Vacuum History</strong> — Timeline of past VACUUM runs showing
          duration and rows reclaimed per run.
        </li>
        <li>
          <strong>Alert Event Log</strong> — Recent alert events from{" "}
          <code>stl_alert_event_log</code> for this table with timestamps and
          event descriptions.
        </li>
        <li>
          <strong>DML Volume</strong> — Inserts and deletes since last ANALYZE,
          sourced from <code>stl_insert</code> and <code>stl_delete</code>.
        </li>
      </ul>

      <Callout type="info" title="Ghost Row Formula">
        Ghost Row % = (tbl_rows &minus; estimated_visible_rows) / NULLIF(tbl_rows, 1) &times; 100.
        Ghost rows consume storage and slow down queries. Run <code>VACUUM DELETE ONLY</code>{" "}
        to reclaim space without resorting.
      </Callout>
    </article>
  );
}
