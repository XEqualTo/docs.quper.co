import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function ApiAlertsPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">API</Badge>
        <Badge variant="secondary">Alert Management</Badge>
      </div>

      <h1>Alerts API</h1>

      <p>
        Alert instances represent fired alerts — they are distinct from{" "}
        <strong>alert rules</strong>, which define the conditions that trigger
        them. When a rule&apos;s condition is met, the alert engine creates an
        Alert instance with the observed metric value and threshold details.
      </p>

      <h2>Endpoints</h2>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Method</th>
              <th className="px-4 py-3 text-left font-medium">Path</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-green-600 dark:text-green-400">GET</td>
              <td className="px-4 py-3 font-mono text-xs">/alerts</td>
              <td className="px-4 py-3">List fired alerts. Filterable by <code>status</code> and <code>rule_id</code>.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-green-600 dark:text-green-400">GET</td>
              <td className="px-4 py-3 font-mono text-xs">/alerts/{"{id}"}</td>
              <td className="px-4 py-3">Get a single alert instance with full detail</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-yellow-600 dark:text-yellow-400">PATCH</td>
              <td className="px-4 py-3 font-mono text-xs">/alerts/{"{id}"}/acknowledge</td>
              <td className="px-4 py-3">Acknowledge the alert — halts escalation progression</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-yellow-600 dark:text-yellow-400">PATCH</td>
              <td className="px-4 py-3 font-mono text-xs">/alerts/{"{id}"}/resolve</td>
              <td className="px-4 py-3">Mark the alert as resolved — closes the incident if open</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Query Parameters for GET /alerts</h2>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Parameter</th>
              <th className="px-4 py-3 text-left font-medium">Type</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs">status</td>
              <td className="px-4 py-3">string</td>
              <td className="px-4 py-3">Filter by status: <code>firing</code>, <code>acknowledged</code>, or <code>resolved</code></td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">rule_id</td>
              <td className="px-4 py-3">string</td>
              <td className="px-4 py-3">Filter to alerts fired by a specific rule</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">severity</td>
              <td className="px-4 py-3">string</td>
              <td className="px-4 py-3">Filter by severity: <code>info</code>, <code>warning</code>, or <code>critical</code></td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">limit</td>
              <td className="px-4 py-3">integer</td>
              <td className="px-4 py-3">Maximum number of results to return (default: 50, max: 500)</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Alert Object</h2>

      <CodeBlock
        filename="Alert Response Object"
        language="json"
        code={`{
  "id": "alert_8f3a2c1b",
  "rule_id": "rule_high_query_time",
  "fired_at": "2024-03-01T14:32:00Z",
  "resolved_at": null,
  "status": "firing",
  "severity": "critical",
  "metric_value": 847.3,
  "threshold_value": 300.0,
  "metric_name": "avg_query_duration_seconds",
  "message": "Average query duration 847.3s exceeds threshold of 300s"
}`}
      />

      <h2>Alert Lifecycle</h2>

      <p>
        An alert transitions through the following states after it is fired:
      </p>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Status</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
              <th className="px-4 py-3 text-left font-medium">Next Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs">firing</td>
              <td className="px-4 py-3">Alert is active. Escalation policy is running.</td>
              <td className="px-4 py-3">Acknowledge or resolve</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">acknowledged</td>
              <td className="px-4 py-3">Alert has been seen by a team member. Escalation paused.</td>
              <td className="px-4 py-3">Resolve when root cause is fixed</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">resolved</td>
              <td className="px-4 py-3">Alert is closed. Incident is also closed if one was created.</td>
              <td className="px-4 py-3">No further action required</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Callout type="info" title="Alert Rules vs Alert Instances">
        This API manages <strong>alert instances</strong> (fired events). To
        configure the conditions that trigger alerts — including metric selection,
        thresholds, evaluation windows, and severity — use the Alert Rules section
        of the Monitoring UI or the alert-rules API endpoints.
      </Callout>
    </article>
  );
}
