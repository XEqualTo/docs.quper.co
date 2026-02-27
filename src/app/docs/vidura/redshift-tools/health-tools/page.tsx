import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";

export default function HealthToolsPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Vidura</Badge>
        <Badge variant="secondary">Redshift Tools</Badge>
      </div>

      <h1>Health Monitoring Tools</h1>

      <p>
        The health monitoring tools give Vidura visibility into the operational
        state of the Redshift cluster — table freshness, optimizer alerts, node
        hardware, and application registration. These 5 tools form the health
        monitoring subset of the 19 Redshift tools.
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
              <td className="px-4 py-3 font-mono text-xs">freshness_stats()</td>
              <td className="px-4 py-3 font-mono text-xs">svv_table_info + stl_analyze</td>
              <td className="px-4 py-3">Returns the last ANALYZE timestamp per table. Tables not analyzed in more than 7 days are flagged with a stale_stats indicator. Use when asked about table statistics freshness or optimizer plan quality.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">table_alerts()</td>
              <td className="px-4 py-3 font-mono text-xs">stl_alert_event_log</td>
              <td className="px-4 py-3">Returns alert events from the past 7 days grouped by table. The alert type bitmask is decoded into human-readable names: Sortkey (1), Deletes (2), NL (4), Dist (8), Broadcast (16), Stats (32).</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">alert_logs()</td>
              <td className="px-4 py-3 font-mono text-xs">quper.alert_logs</td>
              <td className="px-4 py-3">Returns the 5 most recent entries from the Quper application alert log table. Use when asked about recent platform alerts or system events.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">node_details()</td>
              <td className="px-4 py-3 font-mono text-xs">stv_slices + stv_node_storage_capacity</td>
              <td className="px-4 py-3">Returns hardware specs for each cluster node including node ID, slice count, total capacity, and used capacity. Node type is inferred by matching the reported capacity against the known node type capacity table.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">application_names()</td>
              <td className="px-4 py-3 font-mono text-xs">quper.applications</td>
              <td className="px-4 py-3">Returns all registered application names in the Quper metadata table. Used to populate filter dropdowns for query analysis tools that accept an application_name parameter.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Node Type Detection Table</h2>

      <p>
        The <code>node_details()</code> tool infers the node type by matching the
        reported storage capacity against known thresholds. The complete lookup
        table used by the tool:
      </p>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Node Type</th>
              <th className="px-4 py-3 text-left font-medium">Capacity (MB)</th>
              <th className="px-4 py-3 text-left font-medium">Storage Type</th>
              <th className="px-4 py-3 text-left font-medium">Partitions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs">dc1.large</td>
              <td className="px-4 py-3">190,633</td>
              <td className="px-4 py-3">SSD</td>
              <td className="px-4 py-3">2</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">dc2.large</td>
              <td className="px-4 py-3">190,633</td>
              <td className="px-4 py-3">NVMe SSD</td>
              <td className="px-4 py-3">2</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">dc2.8xlarge</td>
              <td className="px-4 py-3">760,956</td>
              <td className="px-4 py-3">NVMe SSD</td>
              <td className="px-4 py-3">16</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">ra3.xlplus</td>
              <td className="px-4 py-3">952,455</td>
              <td className="px-4 py-3">Managed Storage (S3)</td>
              <td className="px-4 py-3">4</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">ra3.4xlarge</td>
              <td className="px-4 py-3">3,339,176</td>
              <td className="px-4 py-3">Managed Storage (S3)</td>
              <td className="px-4 py-3">4 (1 per node)</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">ra3.16xlarge</td>
              <td className="px-4 py-3">3,339,176</td>
              <td className="px-4 py-3">Managed Storage (S3)</td>
              <td className="px-4 py-3">16 (4 per node)</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Alert Bitmask Decoding</h2>

      <p>
        The <code>table_alerts()</code> tool decodes the <code>event_type</code>{" "}
        bitmask from <code>stl_alert_event_log</code> using bitwise AND:
      </p>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Bit Value</th>
              <th className="px-4 py-3 text-left font-medium">Alert Name</th>
              <th className="px-4 py-3 text-left font-medium">Detected When</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs">1</td>
              <td className="px-4 py-3">Sortkey</td>
              <td className="px-4 py-3">event_type &amp; 1 != 0</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">2</td>
              <td className="px-4 py-3">Deletes</td>
              <td className="px-4 py-3">event_type &amp; 2 != 0</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">4</td>
              <td className="px-4 py-3">NL (Nested Loop)</td>
              <td className="px-4 py-3">event_type &amp; 4 != 0</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">8</td>
              <td className="px-4 py-3">Dist</td>
              <td className="px-4 py-3">event_type &amp; 8 != 0</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">16</td>
              <td className="px-4 py-3">Broadcast</td>
              <td className="px-4 py-3">event_type &amp; 16 != 0</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">32</td>
              <td className="px-4 py-3">Stats</td>
              <td className="px-4 py-3">event_type &amp; 32 != 0</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Callout type="info" title="Bitmask Combinations">
        A single query can trigger multiple alert types simultaneously. For example,
        an event_type of 40 means both Dist (8) and Stats (32) were detected in
        the same query execution. The tool decodes all active bits and returns all
        matching alert names.
      </Callout>
    </article>
  );
}
