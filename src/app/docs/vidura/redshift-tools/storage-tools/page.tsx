import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";

export default function StorageToolsPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Vidura</Badge>
        <Badge variant="secondary">Redshift Tools</Badge>
      </div>

      <h1>Storage Analysis Tools</h1>

      <p>
        The storage analysis tools give Vidura the ability to diagnose disk usage,
        vacuum health, and data distribution across the Redshift cluster. These 7
        tools form the storage subset of the 19 Redshift tools.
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
              <td className="px-4 py-3 font-mono text-xs">vacuum_stats()</td>
              <td className="px-4 py-3 font-mono text-xs">svv_table_info + stl_vacuum</td>
              <td className="px-4 py-3">Returns the top 5 tables by unsorted_pct. Includes reclaimable space estimate, last vacuum timestamp, and ghost row percentage. Use when asked about vacuum scheduling priorities.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">reclaimed_space()</td>
              <td className="px-4 py-3 font-mono text-xs">stl_vacuum</td>
              <td className="px-4 py-3">Returns top 5 tables by reclaimable disk space. Formula: reclaimable_gb = impacted_blocks / 1024.0. Use when asked about disk space reclamation opportunities.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">table_storage_summary()</td>
              <td className="px-4 py-3 font-mono text-xs">svv_table_info + stl_vacuum</td>
              <td className="px-4 py-3">Large table storage analysis for tables with more than 1 million rows. Shows total size, distribution skew ratio, and vacuum history. Useful for identifying candidates for redistribution or archiving.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">column_stats()</td>
              <td className="px-4 py-3 font-mono text-xs">quper.column_stats</td>
              <td className="px-4 py-3">Returns column-level statistics including NULL percentage, distinct value count, and data type distribution per column. Sourced from Quper&apos;s pre-computed statistics table rather than direct system views.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">volume_stats()</td>
              <td className="px-4 py-3 font-mono text-xs">stl_insert + stl_delete (CTE chain)</td>
              <td className="px-4 py-3">Returns DML volume since last ANALYZE per table: rows inserted, rows deleted, and net row change. Built as a CTE chain that joins stl_insert and stl_delete with the last analyze timestamp.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">sort_key_and_encoding_details()</td>
              <td className="px-4 py-3 font-mono text-xs">svv_table_info + pg_attribute + svv_columns</td>
              <td className="px-4 py-3">Returns column-level encoding type and sort key position for all columns in a table. Use when diagnosing compression efficiency or verifying sort key configuration.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">table_scan_stats()</td>
              <td className="px-4 py-3 font-mono text-xs">quper.table_scan_stats</td>
              <td className="px-4 py-3">Returns table scan frequency and total bytes scanned from Quper-maintained scan statistics. Identifies hot tables (frequently scanned) and cold tables (rarely accessed). Use for storage tiering decisions.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Key Formulas</h2>

      <Callout type="info" title="Ghost Row Percentage Formula">
        Ghost rows are rows marked for deletion but not yet reclaimed by VACUUM.
        They consume storage and inflate scan costs.
        <br /><br />
        <strong>Ghost Row % = (tbl_rows &minus; estimated_visible_rows) / NULLIF(tbl_rows, 1) &times; 100</strong>
        <br /><br />
        Tables with Ghost Row % above 30% should have <code>VACUUM DELETE ONLY</code>{" "}
        run as soon as possible.
      </Callout>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Metric</th>
              <th className="px-4 py-3 text-left font-medium">Formula</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-semibold">Reclaimable Space (GB)</td>
              <td className="px-4 py-3 font-mono text-xs">impacted_blocks / 1024.0</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-semibold">Ghost Row %</td>
              <td className="px-4 py-3 font-mono text-xs">(tbl_rows - estimated_visible_rows) / NULLIF(tbl_rows, 1) * 100</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-semibold">Distribution Skew</td>
              <td className="px-4 py-3 font-mono text-xs">MAX(slice_rows) / NULLIF(AVG(slice_rows), 0)</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Vacuum Priority Guidance</h2>

      <p>
        When Vidura recommends vacuum operations, it uses the following priority
        order based on output from <code>vacuum_stats()</code>:
      </p>

      <ol>
        <li>
          <strong>VACUUM SORT ONLY</strong> — Tables with unsorted_pct &gt; 20%.
          Restores sort key order for better zone map effectiveness. Does not
          reclaim space.
        </li>
        <li>
          <strong>VACUUM DELETE ONLY</strong> — Tables with ghost_rows_pct &gt; 30%.
          Reclaims space without resorting. Faster than a full VACUUM.
        </li>
        <li>
          <strong>VACUUM FULL</strong> — Tables with both high unsorted_pct and
          high ghost_rows_pct. Reclaims space and restores sort order in one pass.
          Most expensive — schedule during low-traffic windows.
        </li>
        <li>
          <strong>ANALYZE</strong> — Tables with stale statistics (last ANALYZE
          &gt; 7 days and significant DML since last run). Updates optimizer
          statistics without a full vacuum.
        </li>
      </ol>
    </article>
  );
}
