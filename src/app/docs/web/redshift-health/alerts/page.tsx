import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";

export default function RedshiftAlertsPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Web</Badge>
        <Badge variant="secondary">Redshift Health</Badge>
      </div>

      <h1>Redshift Alerts Management</h1>

      <p>
        The Redshift Alerts page surfaces active performance alerts from
        Redshift&apos;s internal alert event log. These are distinct from the platform
        monitoring alerts — they come directly from the Redshift query optimizer
        and indicate conditions that degraded query execution performance.
      </p>

      <h2>Alert Source</h2>

      <p>
        All Redshift performance alerts are read from{" "}
        <code>stl_alert_event_log</code>, a Redshift system table that records
        optimizer-detected performance events. The dashboard shows events from the
        last 7 days, grouped by table.
      </p>

      <h2>Alert Types (Bitmask Decoding)</h2>

      <p>
        Each alert event has a bitmask field that indicates which alert conditions
        were detected. The UI decodes this bitmask and displays human-readable type
        labels:
      </p>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Bit</th>
              <th className="px-4 py-3 text-left font-medium">Type Name</th>
              <th className="px-4 py-3 text-left font-medium">What It Means</th>
              <th className="px-4 py-3 text-left font-medium">Recommended Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs">Bit 0 (1)</td>
              <td className="px-4 py-3 font-semibold">Sortkey</td>
              <td className="px-4 py-3">Data was not stored in sort key order, requiring a full table scan</td>
              <td className="px-4 py-3">Run VACUUM SORT ONLY on the table</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">Bit 1 (2)</td>
              <td className="px-4 py-3 font-semibold">Deletes</td>
              <td className="px-4 py-3">High ratio of deleted (ghost) rows causing scan overhead</td>
              <td className="px-4 py-3">Run VACUUM DELETE ONLY to reclaim space</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">Bit 2 (4)</td>
              <td className="px-4 py-3 font-semibold">NL (Nested Loop)</td>
              <td className="px-4 py-3">A nested loop join was performed — usually indicates a missing or incorrect join predicate</td>
              <td className="px-4 py-3">Review the query join conditions and add the missing predicate</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">Bit 3 (8)</td>
              <td className="px-4 py-3 font-semibold">Dist</td>
              <td className="px-4 py-3">Distribution key mismatch caused data movement across nodes (redistribute)</td>
              <td className="px-4 py-3">Align distribution keys between joined tables</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">Bit 4 (16)</td>
              <td className="px-4 py-3 font-semibold">Broadcast</td>
              <td className="px-4 py-3">A large table was broadcast to all nodes — typically occurs when one join table has no key</td>
              <td className="px-4 py-3">Add a distribution key to the broadcast table or use DISTSTYLE EVEN</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">Bit 5 (32)</td>
              <td className="px-4 py-3 font-semibold">Stats</td>
              <td className="px-4 py-3">Table statistics were stale, causing the query optimizer to generate a suboptimal plan</td>
              <td className="px-4 py-3">Run ANALYZE on the table to update statistics</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Alert History Table</h2>

      <p>
        The main view shows a table of all tables that generated alerts in the last
        7 days, with one row per table:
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
              <td className="px-4 py-3">Table Name</td>
              <td className="px-4 py-3">Schema-qualified Redshift table name</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Alert Types</td>
              <td className="px-4 py-3">Badges for each active alert type decoded from the bitmask</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Occurrence Count</td>
              <td className="px-4 py-3">Total number of alert events in the 7-day window</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Last Seen</td>
              <td className="px-4 py-3">Timestamp of the most recent alert event</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Recommended Action</td>
              <td className="px-4 py-3">Context-aware suggestion based on the detected alert types</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Callout type="info" title="Sorting by Frequency">
        Sort the alert table by &quot;Occurrence Count&quot; descending to prioritize the
        tables generating the most optimizer warnings. High-frequency alerts on
        large tables have the greatest performance impact and should be addressed
        first.
      </Callout>

      <h2>Filtering and Time Range</h2>

      <p>
        The time range picker allows filtering alert history from 1 day to 30 days.
        The alert type filter lets you focus on a specific alert category (e.g.,
        show only &quot;Stats&quot; alerts to find all tables needing ANALYZE).
      </p>
    </article>
  );
}
