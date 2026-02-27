import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function MonitoringPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Web</Badge>
        <Badge variant="secondary">Monitoring</Badge>
        <Badge variant="secondary">Alerting</Badge>
      </div>

      <h1>Monitoring & Alerting</h1>

      <p>
        The Monitoring module provides real-time observability and incident
        management for Redshift clusters. It supports rule-based alert
        detection, multi-stage escalation, on-call scheduling, and multi-channel
        notifications.
      </p>

      <p>
        Route prefix: <code>/monitoring</code>
      </p>

      <h2>Module Structure</h2>

      <CodeBlock
        filename="Route Tree"
        language="text"
        code={`/monitoring
├── /alert-rules               → Create & manage alert conditions
├── /alerts                    → Real-time alert dashboard
├── /escalation-policies       → Multi-stage escalation workflows
├── /notification-channels     → Email, SMS, Slack, webhook setup
├── /schedules                 → On-call schedule management
└── /settings                  → Monitoring system configuration`}
      />

      <h2>Alert Rules</h2>

      <p>
        Alert rules define the conditions under which an alert is triggered.
        Each rule specifies:
      </p>

      <ul>
        <li>
          <strong>Metric</strong> — The Redshift system metric to monitor (e.g.,
          query runtime, disk spill rate, CPU utilization)
        </li>
        <li>
          <strong>Condition</strong> — Comparison operator and threshold value
          (e.g., <code>query_runtime &gt; 300s</code>)
        </li>
        <li>
          <strong>Evaluation window</strong> — How many consecutive evaluation
          cycles must breach the threshold before triggering
        </li>
        <li>
          <strong>Severity</strong> — Critical, High, Medium, or Low
        </li>
        <li>
          <strong>Escalation policy</strong> — Which policy handles notification
          routing when this rule fires
        </li>
      </ul>

      <h3>Alert States</h3>

      <div className="not-prose overflow-x-auto my-4">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="text-left p-3 font-semibold border-b border-border">State</th>
              <th className="text-left p-3 font-semibold border-b border-border">Description</th>
              <th className="text-left p-3 font-semibold border-b border-border">Action</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Triggered", "Alert condition breached, notifications sent", "Investigate"],
              ["Acknowledged", "A team member has claimed the incident", "Working on it"],
              ["Resolved", "Condition no longer breached or manually closed", "Post-mortem"],
              ["Suppressed", "Alert silenced during maintenance window", "Wait"],
            ].map(([state, desc, action]) => (
              <tr key={state} className="border-b border-border">
                <td className="p-3 font-medium text-foreground">{state}</td>
                <td className="p-3 text-muted-foreground">{desc}</td>
                <td className="p-3 text-muted-foreground">{action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Escalation Policies</h2>

      <p>
        Escalation policies define a multi-stage notification workflow that
        triggers when an alert is not acknowledged within a configurable time
        window.
      </p>

      <CodeBlock
        filename="Escalation Policy Example"
        language="json"
        code={`{
  "name": "Critical Database Alerts",
  "stages": [
    {
      "stage": 1,
      "delay_minutes": 0,
      "targets": ["on-call-dba@example.com"],
      "channels": ["email", "sms"]
    },
    {
      "stage": 2,
      "delay_minutes": 15,
      "targets": ["dba-team-channel"],
      "channels": ["slack"]
    },
    {
      "stage": 3,
      "delay_minutes": 30,
      "targets": ["engineering-director@example.com"],
      "channels": ["email", "phone"]
    }
  ],
  "repeat_interval_minutes": 60
}`}
      />

      <p>
        Each stage fires if the alert remains unacknowledged after the specified
        delay. The APScheduler in the backend manages escalation timing.
      </p>

      <h2>Notification Channels</h2>

      <p>
        The platform supports four notification channel types:
      </p>

      <div className="not-prose overflow-x-auto my-4">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="text-left p-3 font-semibold border-b border-border">Channel</th>
              <th className="text-left p-3 font-semibold border-b border-border">Configuration</th>
              <th className="text-left p-3 font-semibold border-b border-border">Use Case</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Email", "SMTP server, from address, recipient list", "Async notifications, audit trail"],
              ["SMS", "Phone numbers via SMS gateway", "Urgent paging for critical alerts"],
              ["Slack", "Webhook URL, channel name", "Team-wide awareness, ChatOps"],
              ["Webhook", "Custom HTTP endpoint, headers, payload template", "Integration with PagerDuty, OpsGenie, etc."],
            ].map(([channel, config, useCase]) => (
              <tr key={channel} className="border-b border-border">
                <td className="p-3 font-medium text-foreground">{channel}</td>
                <td className="p-3 text-muted-foreground text-xs">{config}</td>
                <td className="p-3 text-muted-foreground">{useCase}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>On-Call Schedules</h2>

      <p>
        The Schedules view manages rotation-based on-call assignments. Features:
      </p>

      <ul>
        <li>
          <strong>Rotation types</strong> — Daily, weekly, or custom shift
          rotations
        </li>
        <li>
          <strong>Overrides</strong> — Temporary substitutions for vacations or
          emergencies
        </li>
        <li>
          <strong>Calendar view</strong> — Visual schedule editor using
          react-day-picker
        </li>
        <li>
          <strong>API integration</strong> — Escalation policies reference
          schedules to route to the current on-call person
        </li>
      </ul>

      <Callout type="info" title="Schedule Resolution">
        When an escalation policy targets an on-call schedule, the API
        dynamically resolves the current on-call user at the time of the alert.
        If no one is on-call, the alert falls back to the escalation
        policy&apos;s default recipient.
      </Callout>

      <h2>Alerts Dashboard</h2>

      <p>
        The main alerts view shows all active and historical alerts in a
        filterable DataTable. Columns include:
      </p>

      <ul>
        <li>Alert name and rule that fired it</li>
        <li>Severity badge (Critical / High / Medium / Low)</li>
        <li>Status badge with color coding</li>
        <li>Triggered time and duration</li>
        <li>Assigned responder (post-acknowledgement)</li>
        <li>Quick actions: Acknowledge, Resolve, Suppress</li>
      </ul>
    </article>
  );
}
