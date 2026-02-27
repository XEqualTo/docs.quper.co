import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function EscalationPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Web</Badge>
        <Badge variant="secondary">Monitoring</Badge>
      </div>

      <h1>Escalation Policies</h1>

      <p>
        Escalation policies define what happens when a fired alert is not
        acknowledged within a set time. Policies are composed of ordered levels —
        each level specifies who to notify and how long to wait before escalating
        to the next level.
      </p>

      <h2>Policy List</h2>

      <p>
        The policy list at <code>/monitoring/escalation</code> shows all configured
        policies. Each row displays: policy name, number of escalation levels,
        repeat setting, and the count of alert rules referencing this policy.
      </p>

      <h2>Creating an Escalation Policy</h2>

      <p>
        Click &quot;New Policy&quot; to launch the step-by-step policy wizard:
      </p>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Step</th>
              <th className="px-4 py-3 text-left font-medium">Field</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3">1 — Basics</td>
              <td className="px-4 py-3">Name</td>
              <td className="px-4 py-3">Policy name (e.g., &quot;Critical Ops&quot;, &quot;FinOps Weekly&quot;)</td>
            </tr>
            <tr>
              <td className="px-4 py-3">1 — Basics</td>
              <td className="px-4 py-3">Repeat</td>
              <td className="px-4 py-3">If checked, the escalation restarts from Level 1 after reaching the final level without acknowledgment</td>
            </tr>
            <tr>
              <td className="px-4 py-3">2 — Levels</td>
              <td className="px-4 py-3">Notification Channels</td>
              <td className="px-4 py-3">Multi-select of configured channels to notify at this level</td>
            </tr>
            <tr>
              <td className="px-4 py-3">2 — Levels</td>
              <td className="px-4 py-3">Delay (minutes)</td>
              <td className="px-4 py-3">How long to wait at this level before escalating to the next level if unacknowledged</td>
            </tr>
            <tr>
              <td className="px-4 py-3">2 — Levels</td>
              <td className="px-4 py-3">On-Call Schedule</td>
              <td className="px-4 py-3">Optional. If selected, the currently on-call user is added as a notification target for this level.</td>
            </tr>
            <tr>
              <td className="px-4 py-3">3 — Review</td>
              <td className="px-4 py-3">Timeline Preview</td>
              <td className="px-4 py-3">Visual timeline showing the escalation sequence and total time to final level</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p>
        Use the &quot;+ Add Level&quot; button to add additional escalation levels. Levels
        are ordered and drag-reorderable in the wizard UI.
      </p>

      <h2>Example Policy Configuration</h2>

      <CodeBlock
        filename="Example: 3-Level Critical Ops Policy"
        language="text"
        code={`Policy: "Critical Ops"
Repeat: true

Level 1 (immediate)
  Channels: Slack #ops-alerts
  Wait: 15 minutes

Level 2 (T+15 min if unacknowledged)
  Channels: PagerDuty, Email to on-call
  On-Call Schedule: Primary Ops Rotation
  Wait: 30 minutes

Level 3 (T+45 min if still unacknowledged)
  Channels: PagerDuty, Email to ops-manager@company.com
  On-Call Schedule: Manager Escalation
  Wait: 60 minutes (then repeat from Level 1)`}
      />

      <h2>Editing and Deleting Policies</h2>

      <p>
        Click the edit icon on any policy to open it in the wizard for modification.
        Deleting a policy is blocked if any alert rule currently references it.
        Reassign those rules to a different policy first, then delete.
      </p>

      <Callout type="warning" title="Acknowledgment Halts Escalation">
        Acknowledging an alert (via the API, Monitoring UI, or PagerDuty webhook)
        immediately pauses escalation at the current level. The escalation engine
        will not advance to the next level once an acknowledgment is recorded, even
        if the delay period has not yet elapsed.
      </Callout>
    </article>
  );
}
