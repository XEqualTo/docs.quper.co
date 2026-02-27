import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function SchedulesApiPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">API</Badge>
        <Badge variant="secondary">Escalation</Badge>
      </div>

      <h1>On-Call Schedules API</h1>

      <p>
        On-call schedules define who is responsible for responding to escalated
        incidents at any point in time. Escalation policies reference schedules
        to determine notification targets at each escalation level. Schedules
        support rotation layers and temporary overrides for vacations or swaps.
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
              <td className="px-4 py-3 font-mono text-xs">/schedules</td>
              <td className="px-4 py-3">List all on-call schedules for the tenant</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-blue-600 dark:text-blue-400">POST</td>
              <td className="px-4 py-3 font-mono text-xs">/schedules</td>
              <td className="px-4 py-3">Create a new on-call schedule with rotation layers</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-yellow-600 dark:text-yellow-400">PUT</td>
              <td className="px-4 py-3 font-mono text-xs">/schedules/{"{id}"}</td>
              <td className="px-4 py-3">Update schedule layers, timezone, or overrides</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-red-600 dark:text-red-400">DELETE</td>
              <td className="px-4 py-3 font-mono text-xs">/schedules/{"{id}"}</td>
              <td className="px-4 py-3">Delete a schedule (fails if referenced by escalation policy)</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-green-600 dark:text-green-400">GET</td>
              <td className="px-4 py-3 font-mono text-xs">/schedules/{"{id}"}/current-oncall</td>
              <td className="px-4 py-3">Get the user currently on-call for this schedule</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Schedule Object</h2>

      <CodeBlock
        filename="Schedule Response Object"
        language="json"
        code={`{
  "id": "sched_ops_primary",
  "name": "Primary On-Call Rotation",
  "timezone": "America/New_York",
  "layers": [
    {
      "user_ids": ["user_alice", "user_bob", "user_charlie"],
      "rotation_type": "weekly",
      "start_time": "2024-01-01T09:00:00"
    }
  ],
  "overrides": [
    {
      "user_id": "user_dave",
      "start": "2024-03-10T00:00:00Z",
      "end": "2024-03-17T00:00:00Z",
      "reason": "Alice on vacation"
    }
  ]
}`}
      />

      <h2>Schedule Fields Reference</h2>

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
              <td className="px-4 py-3 font-mono text-xs">timezone</td>
              <td className="px-4 py-3">string (IANA)</td>
              <td className="px-4 py-3">Timezone for interpreting rotation start times (e.g., <code>America/New_York</code>)</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">layers</td>
              <td className="px-4 py-3">array</td>
              <td className="px-4 py-3">Ordered rotation layers. Each layer defines a pool of users and rotation frequency.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">layers[].user_ids</td>
              <td className="px-4 py-3">string[]</td>
              <td className="px-4 py-3">Ordered list of user IDs in the rotation pool</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">layers[].rotation_type</td>
              <td className="px-4 py-3">string</td>
              <td className="px-4 py-3">Either <code>daily</code> or <code>weekly</code></td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">layers[].start_time</td>
              <td className="px-4 py-3">string (ISO 8601)</td>
              <td className="px-4 py-3">The anchor datetime for calculating rotation position</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">overrides</td>
              <td className="px-4 py-3">array</td>
              <td className="px-4 py-3">Temporary on-call assignments that override the rotation for a time range</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Current On-Call Response</h2>

      <CodeBlock
        filename="GET /schedules/{id}/current-oncall"
        language="json"
        code={`{
  "schedule_id": "sched_ops_primary",
  "current_oncall": {
    "user_id": "user_bob",
    "name": "Bob Smith",
    "email": "bob@acme.com",
    "on_call_since": "2024-03-04T09:00:00-05:00",
    "on_call_until": "2024-03-11T09:00:00-05:00",
    "source": "layer"
  }
}`}
      />

      <Callout type="info" title="Override Priority">
        When an override is active, the <code>source</code> field in the
        current-oncall response will be <code>&quot;override&quot;</code> instead of{" "}
        <code>&quot;layer&quot;</code>. Overrides always take precedence over the
        rotation schedule.
      </Callout>
    </article>
  );
}
