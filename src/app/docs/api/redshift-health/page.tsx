import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function RedshiftHealthApiPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">API</Badge>
        <Badge variant="secondary">FinOps</Badge>
      </div>

      <h1>Redshift Health API</h1>

      <p>
        The Redshift Health API provides REST endpoints that proxy Redshift
        performance data sourced from the Vidura agent service. All endpoints
        connect to the Redshift cluster defined by the authenticated user&apos;s{" "}
        <code>env_id</code> JWT claim. Data is fetched live from Redshift system
        views on each request — there is no caching layer.
      </p>

      <h2>Endpoints</h2>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Method</th>
              <th className="px-4 py-3 text-left font-medium">Path</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
              <th className="px-4 py-3 text-left font-medium">Redshift Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-green-600 dark:text-green-400">GET</td>
              <td className="px-4 py-3 font-mono text-xs">/redshift/cluster</td>
              <td className="px-4 py-3">Node details and total storage capacity</td>
              <td className="px-4 py-3 font-mono text-xs">stv_slices, stv_node_storage_capacity</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-green-600 dark:text-green-400">GET</td>
              <td className="px-4 py-3 font-mono text-xs">/redshift/queries/slow</td>
              <td className="px-4 py-3">Long-running queries currently executing (&gt;5 min)</td>
              <td className="px-4 py-3 font-mono text-xs">stv_wlm_query_state</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-green-600 dark:text-green-400">GET</td>
              <td className="px-4 py-3 font-mono text-xs">/redshift/queries/spill</td>
              <td className="px-4 py-3">Top queries by total disk spill volume</td>
              <td className="px-4 py-3 font-mono text-xs">sys_query_detail</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-green-600 dark:text-green-400">GET</td>
              <td className="px-4 py-3 font-mono text-xs">/redshift/tables/vacuum</td>
              <td className="px-4 py-3">Tables requiring vacuum ranked by unsorted percentage</td>
              <td className="px-4 py-3 font-mono text-xs">svv_table_info, stl_vacuum</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-green-600 dark:text-green-400">GET</td>
              <td className="px-4 py-3 font-mono text-xs">/redshift/tables/alerts</td>
              <td className="px-4 py-3">Recent performance alert events per table (last 7 days)</td>
              <td className="px-4 py-3 font-mono text-xs">stl_alert_event_log</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-green-600 dark:text-green-400">GET</td>
              <td className="px-4 py-3 font-mono text-xs">/redshift/storage</td>
              <td className="px-4 py-3">Storage utilization breakdown by table (size, row count, distribution)</td>
              <td className="px-4 py-3 font-mono text-xs">svv_table_info</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Example: Slow Queries Response</h2>

      <CodeBlock
        filename="GET /redshift/queries/slow"
        language="json"
        code={`{
  "queries": [
    {
      "query_id": 1234567,
      "exec_time_seconds": 847,
      "user_name": "etl_user",
      "database": "quper_db",
      "wlm_queue": "default",
      "query_text": "SELECT account_id, SUM(effective_cost) FROM cost_usage..."
    }
  ],
  "generated_at": "2024-03-01T15:00:00Z"
}`}
      />

      <h2>Example: Storage Response</h2>

      <CodeBlock
        filename="GET /redshift/storage"
        language="json"
        code={`{
  "tables": [
    {
      "schema": "quper_prod",
      "table_name": "cost_usage_raw",
      "size_mb": 45312,
      "tbl_rows": 128000000,
      "unsorted_pct": 4.2,
      "pct_ghost_rows": 0.8,
      "dist_style": "KEY",
      "sortkey1": "usage_date"
    }
  ]
}`}
      />

      <Callout type="info" title="Environment Context">
        All Redshift Health endpoints automatically connect to the Redshift cluster
        configured for the authenticated user&apos;s active environment (
        <code>env_id</code> from JWT). There is no need to specify the cluster or
        schema in the request — it is resolved server-side from the token.
      </Callout>

      <h2>Response Latency</h2>

      <p>
        These endpoints query Redshift system views directly on each request.
        Response times depend on cluster load and the complexity of the system
        view queries. Typical latency is 500ms–3s. If the Redshift cluster is
        paused or unreachable, the endpoint returns{" "}
        <code>503 Service Unavailable</code> with a descriptive error message.
      </p>
    </article>
  );
}
