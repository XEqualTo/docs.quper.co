import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";

export default function QueryAnalysisPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Web</Badge>
        <Badge variant="secondary">Redshift Health</Badge>
      </div>

      <h1>Query Analysis</h1>

      <p>
        The Query Analysis dashboard exposes Redshift query performance data across
        three views. Use it to identify the most expensive queries by runtime and
        disk spill, and to diagnose WLM queue contention that increases wait times.
      </p>

      <h2>View 1: Top Queries by Runtime</h2>

      <p>
        Queries are aggregated by MD5 fingerprint so that identical query patterns
        from different users or times are grouped together. This reveals which query
        shapes are responsible for the most cumulative execution time.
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
              <td className="px-4 py-3">Query Fingerprint</td>
              <td className="px-4 py-3">MD5 hash of the normalized query text (with literals replaced). Click to expand full SQL.</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Execution Count</td>
              <td className="px-4 py-3">How many times this query pattern ran in the selected time window</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Avg Runtime (s)</td>
              <td className="px-4 py-3">Average execution duration per run</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Max Runtime (s)</td>
              <td className="px-4 py-3">Worst-case execution duration — helps identify outlier runs</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Compile Time (s)</td>
              <td className="px-4 py-3">Average query compilation overhead. High compile times suggest complex or rarely-executed queries.</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Application</td>
              <td className="px-4 py-3">Application name from <code>sys_connection_log</code>. Filterable.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p>
        <strong>Data source</strong>: <code>stl_query</code> joined with{" "}
        <code>stl_query_metrics</code>, 7-day rolling window.
      </p>

      <h2>View 2: Top Queries by Disk Spill</h2>

      <p>
        Disk spill occurs when a query&apos;s memory allocation is exhausted and
        intermediate results are written to disk. This dramatically increases
        execution time and can degrade cluster performance for other queries.
      </p>

      <p>
        This view shows the same query aggregation as View 1 but ordered by total
        disk spill volume:
      </p>

      <ul>
        <li>
          <strong>Spill GB</strong>: Total disk spill across all runs of this
          query pattern. Formula: <code>spilled_block_count &times; 8 KB &divide; (1024&sup2;) GB</code>
        </li>
        <li>
          <strong>Avg Spill per Run (GB)</strong>: Per-execution spill average
        </li>
      </ul>

      <p>
        <strong>Data source</strong>: <code>sys_query_detail</code> (spill_to_disk
        column), 7-day window.
      </p>

      <Callout type="warning" title="Reducing Disk Spill">
        Common causes of disk spill: missing sort key alignment with GROUP BY / ORDER BY
        columns, large hash joins without distribution key matches, and window functions
        over large partitions. Consider increasing WLM memory allocation or adding
        sort keys that match the query&apos;s aggregation columns.
      </Callout>

      <h2>View 3: WLM Queue Analysis</h2>

      <p>
        The WLM Queue Analysis view shows queries that spent time waiting in WLM
        queues before execution began. High queue times indicate queue slot
        contention — more queries arriving than slots available.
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
              <td className="px-4 py-3">Query ID</td>
              <td className="px-4 py-3">Redshift query ID. Click to see full SQL text and execution plan summary.</td>
            </tr>
            <tr>
              <td className="px-4 py-3">WLM Queue</td>
              <td className="px-4 py-3">Queue name the query was routed to</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Queue Time (s)</td>
              <td className="px-4 py-3">Time spent waiting for a WLM slot. Non-zero values indicate contention.</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Exec Time (s)</td>
              <td className="px-4 py-3">Time spent actually executing after a slot was granted</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Queue:Exec Ratio</td>
              <td className="px-4 py-3">Queue time divided by exec time. Ratios &gt; 0.5 indicate significant WLM overhead.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p>
        <strong>Data source</strong>: <code>sys_query_history</code> filtered to
        <code>queue_time &gt; 0</code>, 7-day window.
      </p>

      <h2>Query Detail Panel</h2>

      <p>
        Clicking any query row across all three views opens the Query Detail Panel:
      </p>

      <ul>
        <li><strong>Full SQL Text</strong> — Original query with syntax highlighting</li>
        <li><strong>Execution Plan Summary</strong> — Step-by-step plan costs from <code>stl_explain</code></li>
        <li><strong>Step-Level Timing</strong> — Which plan step consumed the most time</li>
        <li><strong>Alert Events</strong> — Any <code>stl_alert_event_log</code> entries associated with this query</li>
      </ul>
    </article>
  );
}
