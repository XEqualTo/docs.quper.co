import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";

export default function NotificationsPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Web</Badge>
        <Badge variant="secondary">Monitoring</Badge>
      </div>

      <h1>Notification Channels</h1>

      <p>
        Notification channels define where alert notifications are sent when an
        escalation policy triggers. Channels are configured once and reused across
        multiple escalation policies and levels. The Notification Channels page at{" "}
        <code>/monitoring/notifications</code> provides setup forms for each
        channel type.
      </p>

      <h2>Channel Type Setup</h2>

      <h3>Slack</h3>

      <p>
        Slack notifications are delivered via an incoming webhook or an OAuth app
        installation:
      </p>

      <ul>
        <li>
          <strong>Webhook URL</strong>: Paste a Slack incoming webhook URL
          (format: <code>https://hooks.slack.com/services/...</code>)
        </li>
        <li>
          <strong>Channel Name</strong>: The Slack channel where notifications are
          posted (e.g., <code>#ops-alerts</code>). Must match the channel configured
          in the webhook app.
        </li>
        <li>
          <strong>Message Format</strong>: Alert messages include severity emoji,
          rule name, metric value vs. threshold, and a link to the Quper alert detail page.
        </li>
      </ul>

      <h3>Email</h3>

      <ul>
        <li>
          <strong>Recipients</strong>: Comma-separated list of email addresses.
          Supports distribution lists.
        </li>
        <li>
          <strong>Subject Template</strong>: Customizable subject line. Available
          variables: <code>&#123;&#123;severity&#125;&#125;</code>,{" "}
          <code>&#123;&#123;rule_name&#125;&#125;</code>,{" "}
          <code>&#123;&#123;metric_value&#125;&#125;</code>.
        </li>
        <li>
          <strong>Delivery</strong>: Sent via SendGrid API or SMTP depending on
          tenant configuration in Settings.
        </li>
      </ul>

      <h3>PagerDuty</h3>

      <ul>
        <li>
          <strong>Integration Key</strong>: The PagerDuty service integration key
          (Events API v2). Create a new integration from your PagerDuty service
          page and copy the Routing Key.
        </li>
        <li>
          <strong>Severity Mapping</strong>: Maps Quper severity levels to PagerDuty
          severities. Default: <code>critical → critical</code>,{" "}
          <code>warning → warning</code>, <code>info → info</code>.
        </li>
        <li>
          Acknowledgments in PagerDuty are synced back to Quper via a PagerDuty
          webhook configured in Settings.
        </li>
      </ul>

      <h3>Webhook (Custom HTTP)</h3>

      <ul>
        <li>
          <strong>URL</strong>: The HTTP endpoint that receives the alert payload.
          Must be publicly reachable from the Quper API server.
        </li>
        <li>
          <strong>Custom Headers</strong>: Key-value pairs for authentication headers
          (e.g., <code>Authorization: Bearer ...</code> for internal services).
        </li>
        <li>
          <strong>Method</strong>: POST or PUT.
        </li>
        <li>
          Payload is a JSON object containing: <code>alert_id</code>,{" "}
          <code>rule_name</code>, <code>severity</code>, <code>metric_value</code>,{" "}
          <code>threshold_value</code>, <code>fired_at</code>.
        </li>
      </ul>

      <h2>Testing a Channel</h2>

      <p>
        Every channel card includes a <strong>Send Test</strong> button. Clicking it
        dispatches a test notification payload to verify the configuration is correct
        before the channel is used in a live escalation. The UI shows a success
        confirmation or the error returned by the downstream service.
      </p>

      <h2>Channel Management</h2>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Action</th>
              <th className="px-4 py-3 text-left font-medium">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3">Create</td>
              <td className="px-4 py-3">Click &quot;Add Channel&quot;, select type, fill the setup form</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Edit</td>
              <td className="px-4 py-3">Update webhook URLs, recipients, or integration keys at any time. Changes take effect immediately.</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Delete</td>
              <td className="px-4 py-3">Blocked if the channel is referenced by any escalation policy level. Remove from policies first.</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Test</td>
              <td className="px-4 py-3">Always test a channel after creation or configuration changes to confirm delivery</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Callout type="info" title="Channels are Shared">
        Notification channels are shared across all escalation policies in the
        tenant. Updating a channel&apos;s configuration (e.g., changing a webhook URL)
        affects all escalation levels that reference it.
      </Callout>
    </article>
  );
}
