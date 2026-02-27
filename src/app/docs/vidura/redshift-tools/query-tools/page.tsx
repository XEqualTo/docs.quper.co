import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";

export default function QueryToolsPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Vidura</Badge>
        <Badge variant="secondary">Redshift Tools</Badge>
      </div>

      <h1>Query Performance Tools</h1>

      <p>
        The query performance tools give Vidura visibility into how SQL queries are
        executing on the Redshift cluster. They cover currently-executing queries,
        historical aggregates, disk spill, and WLM queue behavior. Together they
        account for 7 of the 19 Redshift tools.
      </p>

      <h2>Tool Reference</h2>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Tool Name</th>
              <th className="px-4 py-3 text-left font-medium">Data Source</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs">long_running_queries()</td>
              <td className="px-4 py-3 font-mono text-xs">stv_wlm_query_state</td>
              <td className="px-4 py-3">Returns currently executing queries with execution time greater than 300 seconds. Includes query ID, elapsed time, WLM queue, user, and truncated SQL text. Use when asked about slow or hung queries.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">top_50_queries_by_runtime()</td>
              <td className="px-4 py-3 font-mono text-xs">stl_query</td>
              <td className="px-4 py-3">Returns top 50 queries from the past 7 days aggregated by MD5 fingerprint, ordered by average runtime descending. Includes execution count, avg runtime, max runtime, and compile overhead.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">top_50_queries_by_diskspill()</td>
              <td className="px-4 py-3 font-mono text-xs">stl_query</td>
              <td className="px-4 py-3">Same aggregation as top_50_queries_by_runtime but ordered by total disk spill volume. Use when diagnosing memory pressure or high I/O queries.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">query_spill()</td>
              <td className="px-4 py-3 font-mono text-xs">sys_query_detail</td>
              <td className="px-4 py-3">Returns top 10 queries by disk spill volume using the formula: spill_gb = (spilled_block_count &times; 8.0) / (1024 &times; 1024). More granular than top_50 — includes per-step spill breakdown.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">queue_time_query()</td>
              <td className="px-4 py-3 font-mono text-xs">sys_query_history</td>
              <td className="px-4 py-3">Returns queries with queue_time &gt; 0 from the past 7 days, indicating WLM queue contention. Shows queue wait time vs. execution time per query, ordered by queue_time descending.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">daily_app_average()</td>
              <td className="px-4 py-3 font-mono text-xs">sys_query_history + sys_connection_log</td>
              <td className="px-4 py-3">Returns daily average query execution time per application over a 7-day rolling window. Joins query history with connection log to resolve application names. Use for application-level performance trending.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">run_sql(query)</td>
              <td className="px-4 py-3 font-mono text-xs">Direct Redshift</td>
              <td className="px-4 py-3">Executes arbitrary read-only SQL against the connected Redshift cluster. Used for ad-hoc queries when no pre-built tool covers the needed data. The agent is instructed to keep queries read-only (SELECT only).</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>WLM Queue Contention</h2>

      <p>
        WLM (Workload Management) assigns queries to queues with limited slot
        counts. When more queries arrive than available slots, queries wait. The{" "}
        <code>queue_time_query()</code> tool surfaces this contention:
      </p>

      <ul>
        <li>
          <strong>High queue_time / exec_time ratio</strong> — Indicates queue is
          frequently full. Consider increasing the slot count for that queue or
          creating a dedicated queue for long-running queries.
        </li>
        <li>
          <strong>Specific users or applications dominating queues</strong> — Use
          WLM query groups or user groups to route heavy users to a separate queue.
        </li>
      </ul>

      <Callout type="info" title="run_sql Safety">
        The <code>run_sql()</code> tool uses a read-only database user and rejects
        statements that are not SELECT queries. The agent&apos;s system prompt
        reinforces read-only behavior, but the database-level restriction provides
        a hard guard against accidental writes.
      </Callout>

      <h2>Disk Spill Formula</h2>

      <p>
        Both <code>query_spill()</code> and <code>top_50_queries_by_diskspill()</code>{" "}
        use the same formula to convert Redshift&apos;s block count metric to GB:
      </p>

      <div className="not-prose my-4 rounded-lg border border-border bg-muted/30 px-6 py-4 font-mono text-sm">
        spill_gb = spilled_block_count &times; 8.0 / (1024 &times; 1024)
      </div>

      <p>
        Each Redshift internal block is 8 KB. Dividing by 1,048,576 (1024 &times; 1024)
        converts KB to GB.
      </p>
    </article>
  );
}
