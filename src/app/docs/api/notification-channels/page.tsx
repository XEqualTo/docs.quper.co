import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function NotificationChannelsApiPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">API</Badge>
        <Badge variant="secondary">Escalation</Badge>
      </div>

      <h1>Notification Channels API</h1>

      <p>
        Notification channels define where alert notifications are delivered.
        Channels are reusable across multiple escalation policies and escalation
        levels. Quper supports Slack, email, PagerDuty, and generic webhook
        channels.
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
              <td className="px-4 py-3 font-mono text-xs">/notification-channels</td>
              <td className="px-4 py-3">List all configured notification channels</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-blue-600 dark:text-blue-400">POST</td>
              <td className="px-4 py-3 font-mono text-xs">/notification-channels</td>
              <td className="px-4 py-3">Create a new notification channel</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-yellow-600 dark:text-yellow-400">PUT</td>
              <td className="px-4 py-3 font-mono text-xs">/notification-channels/{"{id}"}</td>
              <td className="px-4 py-3">Update an existing channel&apos;s configuration</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-red-600 dark:text-red-400">DELETE</td>
              <td className="px-4 py-3 font-mono text-xs">/notification-channels/{"{id}"}</td>
              <td className="px-4 py-3">Delete a channel (fails if referenced by an escalation policy)</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-blue-600 dark:text-blue-400">POST</td>
              <td className="px-4 py-3 font-mono text-xs">/notification-channels/{"{id}"}/test</td>
              <td className="px-4 py-3">Send a test notification to verify the channel configuration</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Channel Types</h2>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Type</th>
              <th className="px-4 py-3 text-left font-medium">Required Config Fields</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs">slack</td>
              <td className="px-4 py-3 font-mono text-xs">webhook_url, channel_name</td>
              <td className="px-4 py-3">Posts alert messages to a Slack channel via incoming webhook</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">email</td>
              <td className="px-4 py-3 font-mono text-xs">recipients, subject_template</td>
              <td className="px-4 py-3">Sends alert email to one or more recipients. <code>recipients</code> is an array of email addresses.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">pagerduty</td>
              <td className="px-4 py-3 font-mono text-xs">integration_key, severity_mapping</td>
              <td className="px-4 py-3">Creates PagerDuty incidents via Events API v2. <code>severity_mapping</code> maps Quper severity levels to PagerDuty severities.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">webhook</td>
              <td className="px-4 py-3 font-mono text-xs">url, headers, method</td>
              <td className="px-4 py-3">Posts alert payload to any HTTP endpoint. <code>headers</code> is a key-value dict for custom auth headers. <code>method</code> is POST or PUT.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Channel Object Examples</h2>

      <CodeBlock
        filename="Slack Channel"
        language="json"
        code={`{
  "id": "ch_slack_ops",
  "name": "Ops Slack Channel",
  "type": "slack",
  "config": {
    "webhook_url": "https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXX",
    "channel_name": "#ops-alerts"
  }
}`}
      />

      <CodeBlock
        filename="PagerDuty Channel"
        language="json"
        code={`{
  "id": "ch_pagerduty_critical",
  "name": "PagerDuty Critical",
  "type": "pagerduty",
  "config": {
    "integration_key": "r3c1e1v3m3",
    "severity_mapping": {
      "critical": "critical",
      "warning": "warning",
      "info": "info"
    }
  }
}`}
      />

      <Callout type="info" title="Testing Channels">
        Use the <code>POST /notification-channels/{"{id}"}/test</code> endpoint
        before assigning a channel to an escalation policy. The test sends a sample
        alert payload and returns success or error details from the downstream
        service.
      </Callout>
    </article>
  );
}
