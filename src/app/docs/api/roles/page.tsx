import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function RolesApiPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">API</Badge>
        <Badge variant="secondary">Identity &amp; Access</Badge>
      </div>

      <h1>Roles API</h1>

      <p>
        Roles define named permission sets that can be assigned to users and groups.
        The Roles API allows you to manage both system-defined roles and custom roles
        created for your tenant. Permission strings follow the{" "}
        <code>resource:action</code> format (e.g., <code>cost_analysis:read</code>,{" "}
        <code>alerts:write</code>).
      </p>

      <h2>Endpoints</h2>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Method</th>
              <th className="px-4 py-3 text-left font-medium">Path</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
              <th className="px-4 py-3 text-left font-medium">Required Permission</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-green-600 dark:text-green-400">GET</td>
              <td className="px-4 py-3 font-mono text-xs">/roles</td>
              <td className="px-4 py-3">List all roles (system + custom) in the tenant</td>
              <td className="px-4 py-3 font-mono text-xs">iam:read</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-green-600 dark:text-green-400">GET</td>
              <td className="px-4 py-3 font-mono text-xs">/roles/{"{id}"}</td>
              <td className="px-4 py-3">Get a single role with its full permission set</td>
              <td className="px-4 py-3 font-mono text-xs">iam:read</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-blue-600 dark:text-blue-400">POST</td>
              <td className="px-4 py-3 font-mono text-xs">/roles</td>
              <td className="px-4 py-3">Create a custom role with a defined permission set</td>
              <td className="px-4 py-3 font-mono text-xs">iam:admin</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-yellow-600 dark:text-yellow-400">PUT</td>
              <td className="px-4 py-3 font-mono text-xs">/roles/{"{id}"}</td>
              <td className="px-4 py-3">Update a custom role&apos;s name or permission set</td>
              <td className="px-4 py-3 font-mono text-xs">iam:admin</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-red-600 dark:text-red-400">DELETE</td>
              <td className="px-4 py-3 font-mono text-xs">/roles/{"{id}"}</td>
              <td className="px-4 py-3">Delete a custom role (system roles cannot be deleted)</td>
              <td className="px-4 py-3 font-mono text-xs">iam:admin</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Role Object</h2>

      <CodeBlock
        filename="Role Response Object"
        language="json"
        code={`{
  "id": "role_analyst",
  "name": "Analyst",
  "permissions": [
    "cost_analysis:read",
    "redshift_health:read",
    "vidura:read"
  ],
  "is_system_role": false,
  "created_at": "2024-01-10T08:00:00Z"
}`}
      />

      <h2>Available Permission Strings</h2>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Permission</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs">cost_analysis:read</td>
              <td className="px-4 py-3">View Cost &amp; Usage dashboards and reports</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">cost_analysis:write</td>
              <td className="px-4 py-3">Modify cost analysis configurations and filters</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">redshift_health:read</td>
              <td className="px-4 py-3">View Redshift health dashboards and metrics</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">alerts:read</td>
              <td className="px-4 py-3">View alert rules, incidents, and notification channels</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">alerts:write</td>
              <td className="px-4 py-3">Create and modify alert rules and escalation policies</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">iam:read</td>
              <td className="px-4 py-3">View users, groups, and roles</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">iam:write</td>
              <td className="px-4 py-3">Create and update users and groups</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">iam:admin</td>
              <td className="px-4 py-3">Full IAM control including role management and deletion</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">vidura:read</td>
              <td className="px-4 py-3">Access Vidura AI chat and query the agent</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>System Roles</h2>

      <p>
        System roles are pre-built by Quper and cannot be modified or deleted.
        They are identified by <code>is_system_role: true</code> in the response.
      </p>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Role</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs">admin</td>
              <td className="px-4 py-3">Full access to all modules including IAM administration</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">viewer</td>
              <td className="px-4 py-3">Read-only access to Cost &amp; Usage module only</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Callout type="warning" title="System Role Deletion">
        Attempting to delete a system role (<code>is_system_role: true</code>)
        will return a <strong>403 Forbidden</strong> error. System roles can only
        be read and assigned — they cannot be modified or deleted.
      </Callout>
    </article>
  );
}
