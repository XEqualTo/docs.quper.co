import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function ApiIncidentsPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">API</Badge>
        <Badge variant="secondary">Alert Management</Badge>
      </div>

      <h1>Alert Incidents API</h1>

      <p>
        Incidents are created automatically by the alert escalation engine when a
        fired alert is not acknowledged within the configured timeout at the first
        escalation level. Each incident tracks the escalation progression and who
        is currently responsible for responding.
      </p>

      <Callout type="warning" title="Auto-Created Only">
        Incidents cannot be manually created via the API. They are created
        exclusively by the alert escalation engine when a <code>firing</code>{" "}
        alert progresses through an escalation policy.
      </Callout>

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
              <td className="px-4 py-3 font-mono text-xs">/incidents</td>
              <td className="px-4 py-3">List all incidents, optionally filtered by status or alert_id</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-green-600 dark:text-green-400">GET</td>
              <td className="px-4 py-3 font-mono text-xs">/incidents/{"{id}"}</td>
              <td className="px-4 py-3">Get full incident detail including escalation history</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-yellow-600 dark:text-yellow-400">PATCH</td>
              <td className="px-4 py-3 font-mono text-xs">/incidents/{"{id}"}/acknowledge</td>
              <td className="px-4 py-3">Acknowledge the incident — stops further escalation</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Incident Object</h2>

      <CodeBlock
        filename="Incident Response Object"
        language="json"
        code={`{
  "id": "inc_7a4b2e9f",
  "alert_id": "alert_8f3a2c1b",
  "escalation_policy_id": "pol_critical_ops",
  "current_level": 2,
  "escalated_at": "2024-03-01T14:47:00Z",
  "assigned_to": "550e8400-e29b-41d4-a716-446655440000",
  "status": "escalating",
  "acknowledged_at": null,
  "resolved_at": null
}`}
      />

      <h2>Incident Fields Reference</h2>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Field</th>
              <th className="px-4 py-3 text-left font-medium">Type</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs">id</td>
              <td className="px-4 py-3">string</td>
              <td className="px-4 py-3">Unique incident identifier</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">alert_id</td>
              <td className="px-4 py-3">string</td>
              <td className="px-4 py-3">The alert instance that triggered this incident</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">escalation_policy_id</td>
              <td className="px-4 py-3">string</td>
              <td className="px-4 py-3">The escalation policy governing notification progression</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">current_level</td>
              <td className="px-4 py-3">integer (1–N)</td>
              <td className="px-4 py-3">The escalation level currently active. Advances if no acknowledgment before the level&apos;s timeout.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">escalated_at</td>
              <td className="px-4 py-3">string (ISO 8601)</td>
              <td className="px-4 py-3">Timestamp when the incident was escalated to the current level</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">assigned_to</td>
              <td className="px-4 py-3">string (user_id)</td>
              <td className="px-4 py-3">The user currently assigned to this incident at the current escalation level (from on-call schedule)</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">status</td>
              <td className="px-4 py-3">string</td>
              <td className="px-4 py-3">One of: <code>escalating</code>, <code>acknowledged</code>, <code>resolved</code></td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Escalation Progression</h2>

      <p>
        The escalation engine advances the incident&apos;s <code>current_level</code>{" "}
        if no acknowledgment is received within the configured{" "}
        <code>delay_minutes</code> for that level. When the maximum level is reached
        and still unacknowledged, the incident remains at the final level and
        continues notifying the assigned channel.
      </p>

      <CodeBlock
        filename="Example Escalation Timeline"
        language="text"
        code={`T+00:00  Alert fires → Incident created at Level 1
         → Slack notification sent to #ops-alerts

T+15:00  No acknowledgment → Escalate to Level 2
         → PagerDuty + email sent to on-call engineer

T+45:00  No acknowledgment → Escalate to Level 3
         → Phone call to on-call manager

T+60:00  Acknowledged by on-call manager → Escalation stops`}
      />
    </article>
  );
}
