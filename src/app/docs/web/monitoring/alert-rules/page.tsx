import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";

export default function MonitoringAlertRulesPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Web</Badge>
        <Badge variant="secondary">Monitoring</Badge>
      </div>

      <h1>Alert Rules</h1>

      <p>
        Alert rules define the conditions that trigger alerts. When a rule&apos;s
        condition is met during a scheduled evaluation cycle, an Alert instance is
        created and the configured escalation policy begins. Rules can be toggled
        active or inactive without being deleted.
      </p>

      <h2>Rule List</h2>

      <p>
        The alert rules list at <code>/monitoring/alert-rules</code> shows all
        configured rules with:
      </p>

      <ul>
        <li>Rule name and description</li>
        <li>Metric being monitored with current value</li>
        <li>Active / Inactive toggle — disabling a rule halts evaluation without deleting it</li>
        <li>Severity badge (info / warning / critical)</li>
        <li>Last triggered timestamp</li>
        <li>Associated escalation policy name</li>
      </ul>

      <h2>Rule Configuration Fields</h2>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Field</th>
              <th className="px-4 py-3 text-left font-medium">Options / Format</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-medium">Name</td>
              <td className="px-4 py-3">string</td>
              <td className="px-4 py-3">Human-readable rule identifier shown in alert notifications</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-medium">Metric</td>
              <td className="px-4 py-3">dropdown</td>
              <td className="px-4 py-3">The metric to monitor. Populated from a catalog of available FinOps and Redshift metrics.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-medium">Condition</td>
              <td className="px-4 py-3"><code>&gt;</code>, <code>&lt;</code>, <code>==</code>, <code>!=</code></td>
              <td className="px-4 py-3">The comparison operator applied between the metric value and threshold</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-medium">Threshold</td>
              <td className="px-4 py-3">number</td>
              <td className="px-4 py-3">The value the metric is compared against to determine if the condition is met</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-medium">Evaluation Window</td>
              <td className="px-4 py-3">5 / 15 / 30 / 60 min</td>
              <td className="px-4 py-3">The time window over which the metric is aggregated before comparison</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-medium">Severity</td>
              <td className="px-4 py-3">info / warning / critical</td>
              <td className="px-4 py-3">Determines the urgency level used in notification messages and escalation priority</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-medium">Notification Channel</td>
              <td className="px-4 py-3">dropdown (multi-select)</td>
              <td className="px-4 py-3">Channels notified at the first escalation level when the rule fires</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-medium">Escalation Policy</td>
              <td className="px-4 py-3">dropdown</td>
              <td className="px-4 py-3">The escalation policy that governs notification progression if the alert is not acknowledged</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Available Metrics</h2>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Metric</th>
              <th className="px-4 py-3 text-left font-medium">Source</th>
              <th className="px-4 py-3 text-left font-medium">Typical Threshold</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs">avg_query_duration_seconds</td>
              <td className="px-4 py-3">stv_wlm_query_state</td>
              <td className="px-4 py-3">300s (5 minutes)</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">disk_spill_gb</td>
              <td className="px-4 py-3">sys_query_detail</td>
              <td className="px-4 py-3">10 GB</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">daily_cost_usd</td>
              <td className="px-4 py-3">CID cost views</td>
              <td className="px-4 py-3">Tenant-specific</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">unsorted_pct</td>
              <td className="px-4 py-3">svv_table_info</td>
              <td className="px-4 py-3">20%</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">ghost_rows_pct</td>
              <td className="px-4 py-3">svv_table_info</td>
              <td className="px-4 py-3">30%</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Evaluation Cycle</h2>

      <p>
        Rule evaluation runs on a scheduled background job. Each evaluation cycle:
      </p>

      <ol>
        <li>Fetches the current metric value from the appropriate data source</li>
        <li>Compares the value against the threshold using the configured condition</li>
        <li>If the condition is met, creates an Alert instance with <code>status: firing</code></li>
        <li>Triggers the first level of the configured escalation policy</li>
        <li>If the condition is no longer met in a subsequent cycle, the alert is auto-resolved</li>
      </ol>

      <Callout type="info" title="Duplicate Prevention">
        If an alert rule fires and an active Alert instance already exists for that
        rule (status: <code>firing</code> or <code>acknowledged</code>), no
        duplicate alert is created. A new alert is only created after the previous
        one is resolved.
      </Callout>
    </article>
  );
}
