import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";

export default function ObservePage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Web</Badge>
        <Badge variant="secondary">Redshift Health</Badge>
      </div>

      <h1>Live Observation</h1>

      <p>
        The Live Observation panel provides a real-time view of cluster activity
        and health. Unlike the other Redshift Health views which analyze historical
        data, this panel queries Redshift system views for current state and
        auto-refreshes to keep the display current.
      </p>

      <h2>Live Queries</h2>

      <p>
        The Live Queries panel shows all queries currently executing on the cluster.
        Data source: <code>stv_wlm_query_state</code>, which reflects the
        current WLM state without any caching.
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
              <td className="px-4 py-3">Redshift internal query identifier</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Exec Time (s)</td>
              <td className="px-4 py-3">Seconds the query has been executing. Highlighted red if &gt; 300s.</td>
            </tr>
            <tr>
              <td className="px-4 py-3">WLM Queue</td>
              <td className="px-4 py-3">The WLM queue slot the query is occupying</td>
            </tr>
            <tr>
              <td className="px-4 py-3">User</td>
              <td className="px-4 py-3">Database user running the query</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Database</td>
              <td className="px-4 py-3">Target database for this query</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Query Text</td>
              <td className="px-4 py-3">First 120 characters of the SQL text. Click to see the full query.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p>
        The panel auto-refreshes every <strong>30 seconds</strong>. A countdown
        timer shows the next refresh. Click &quot;Refresh Now&quot; to force an immediate
        update.
      </p>

      <h2>Node Storage</h2>

      <p>
        Per-node storage utilization bars show used vs. available disk capacity
        for each cluster node. Data source:{" "}
        <code>stv_slices</code> joined with{" "}
        <code>stv_node_storage_capacity</code>.
      </p>

      <p>
        Node type is detected by matching the node&apos;s reported capacity against
        known node type capacities:
      </p>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Node Type</th>
              <th className="px-4 py-3 text-left font-medium">Capacity (MB)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs">dc1.large</td>
              <td className="px-4 py-3">190,633 MB</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">dc2.large (NVMe)</td>
              <td className="px-4 py-3">190,633 MB</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">dc2.8xlarge</td>
              <td className="px-4 py-3">760,956 MB</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">ra3.xlplus</td>
              <td className="px-4 py-3">952,455 MB</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">ra3.4xlarge</td>
              <td className="px-4 py-3">3,339,176 MB (1 partition)</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">ra3.16xlarge</td>
              <td className="px-4 py-3">3,339,176 MB (4 partitions)</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Application Performance</h2>

      <p>
        A 7-day rolling line chart showing the daily average query execution time
        per application. Data source: <code>sys_query_history</code> joined with{" "}
        <code>sys_connection_log</code> to map queries to their application names.
      </p>

      <p>
        Each line represents one application. Use the legend to toggle individual
        applications on or off. This view helps identify which application&apos;s
        queries are trending slower over time.
      </p>

      <h2>Cluster Health Score</h2>

      <p>
        A composite score (0–100) computed from three sub-scores, each weighted
        equally:
      </p>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Component</th>
              <th className="px-4 py-3 text-left font-medium">Metric Used</th>
              <th className="px-4 py-3 text-left font-medium">Healthy Threshold</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-semibold">Vacuum Health</td>
              <td className="px-4 py-3">Average unsorted % across all user tables</td>
              <td className="px-4 py-3">&lt; 10%</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-semibold">Query Health</td>
              <td className="px-4 py-3">Percentage of queries in last 24h that had disk spill</td>
              <td className="px-4 py-3">&lt; 5%</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-semibold">WLM Health</td>
              <td className="px-4 py-3">Ratio of queue wait time to total query time in last 24h</td>
              <td className="px-4 py-3">&lt; 15%</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Callout type="info" title="Auto-Refresh">
        The Cluster Health Score and Live Queries panel auto-refresh every 30
        seconds. The Node Storage and Application Performance charts refresh
        on page load only (manual refresh required for updated data).
      </Callout>
    </article>
  );
}
