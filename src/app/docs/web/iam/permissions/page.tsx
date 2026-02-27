import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";

export default function IamPermissionsPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Web</Badge>
        <Badge variant="secondary">IAM</Badge>
      </div>

      <h1>Permissions</h1>

      <p>
        The Permissions page provides a matrix view showing which roles have access
        to which modules. Permission strings follow the{" "}
        <code>module:action</code> format where action is one of{" "}
        <code>read</code>, <code>write</code>, or <code>admin</code>.
      </p>

      <h2>Permission Matrix</h2>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Module</th>
              <th className="px-4 py-3 text-center font-medium">Admin</th>
              <th className="px-4 py-3 text-center font-medium">Manager</th>
              <th className="px-4 py-3 text-center font-medium">Analyst</th>
              <th className="px-4 py-3 text-center font-medium">Viewer</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-medium">Cost &amp; Usage</td>
              <td className="px-4 py-3 text-center font-mono text-xs">read + write</td>
              <td className="px-4 py-3 text-center font-mono text-xs">read + write</td>
              <td className="px-4 py-3 text-center font-mono text-xs">read</td>
              <td className="px-4 py-3 text-center font-mono text-xs">read</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-medium">Redshift Health</td>
              <td className="px-4 py-3 text-center font-mono text-xs">read + write</td>
              <td className="px-4 py-3 text-center font-mono text-xs">read + write</td>
              <td className="px-4 py-3 text-center font-mono text-xs">read</td>
              <td className="px-4 py-3 text-center text-muted-foreground">—</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-medium">IAM</td>
              <td className="px-4 py-3 text-center font-mono text-xs">read + write + admin</td>
              <td className="px-4 py-3 text-center font-mono text-xs">read</td>
              <td className="px-4 py-3 text-center text-muted-foreground">—</td>
              <td className="px-4 py-3 text-center text-muted-foreground">—</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-medium">Monitoring</td>
              <td className="px-4 py-3 text-center font-mono text-xs">read + write</td>
              <td className="px-4 py-3 text-center font-mono text-xs">read + write</td>
              <td className="px-4 py-3 text-center font-mono text-xs">read</td>
              <td className="px-4 py-3 text-center text-muted-foreground">—</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-medium">Vidura AI</td>
              <td className="px-4 py-3 text-center font-mono text-xs">read</td>
              <td className="px-4 py-3 text-center font-mono text-xs">read</td>
              <td className="px-4 py-3 text-center font-mono text-xs">read</td>
              <td className="px-4 py-3 text-center text-muted-foreground">—</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-medium">Settings</td>
              <td className="px-4 py-3 text-center font-mono text-xs">read + write + admin</td>
              <td className="px-4 py-3 text-center font-mono text-xs">read + write</td>
              <td className="px-4 py-3 text-center text-muted-foreground">—</td>
              <td className="px-4 py-3 text-center text-muted-foreground">—</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Permission Strings Reference</h2>

      <p>
        Each cell in the matrix above corresponds to one or more permission strings:
      </p>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Permission String</th>
              <th className="px-4 py-3 text-left font-medium">What It Grants</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs">cost_analysis:read</td>
              <td className="px-4 py-3">View Cost &amp; Usage dashboards, unit cost, optimization views</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">cost_analysis:write</td>
              <td className="px-4 py-3">Modify cost analysis configuration, filters, and alert thresholds</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">redshift_health:read</td>
              <td className="px-4 py-3">View all Redshift Health dashboards: table analysis, query analysis, alerts, live observation</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">iam:read</td>
              <td className="px-4 py-3">View users, groups, roles, and the permission matrix</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">iam:write</td>
              <td className="px-4 py-3">Create and update users and groups</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">iam:admin</td>
              <td className="px-4 py-3">Full IAM control: manage custom roles, delete users, manage environments</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">alerts:read</td>
              <td className="px-4 py-3">View alert rules, fired alerts, incidents, and notification channels</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">alerts:write</td>
              <td className="px-4 py-3">Create and modify alert rules, escalation policies, and channels</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">vidura:read</td>
              <td className="px-4 py-3">Access Vidura AI chat, create and view chat sessions, use the &quot;Ask Vidura&quot; drawer</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Permission Resolution Order</h2>

      <p>
        When a user makes a request, the API resolves their effective permissions
        using the following priority order (highest to lowest):
      </p>

      <ol>
        <li><strong>User override</strong> — Permissions explicitly set on the individual user record</li>
        <li><strong>Group permissions</strong> — Union of all permissions from every group the user belongs to</li>
        <li><strong>Role permissions</strong> — The permission set defined by the user&apos;s assigned role</li>
        <li><strong>Global default</strong> — Tenant-level permissions applied to all authenticated users</li>
      </ol>

      <Callout type="info" title="Most Permissive Wins">
        Permission resolution uses a most-permissive-wins approach within the same
        tier. If a user belongs to two groups where one grants <code>read</code> and
        the other grants <code>write</code>, the user receives <code>write</code>{" "}
        (the union of both).
      </Callout>
    </article>
  );
}
