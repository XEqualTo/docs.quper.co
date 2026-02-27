import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";

export default function IamGroupsPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Web</Badge>
        <Badge variant="secondary">IAM</Badge>
      </div>

      <h1>Groups &amp; Roles</h1>

      <p>
        The Groups &amp; Roles page at <code>/iam/groups-roles</code> uses a
        two-panel layout to manage both group membership and role definitions
        from a single screen. Groups aggregate users under a shared role; roles
        define the permission sets that govern what users can do.
      </p>

      <h2>Groups Panel</h2>

      <p>
        The left panel lists all groups in the tenant with key metrics at a glance:
      </p>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Element</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3">Group Name</td>
              <td className="px-4 py-3">Click to expand the group and view member list</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Member Count</td>
              <td className="px-4 py-3">Number of active users in the group</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Role Badge</td>
              <td className="px-4 py-3">The role assigned to this group — all members inherit these permissions</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Member List</td>
              <td className="px-4 py-3">Expandable list of group members with their email addresses</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>Create / Edit Group</h3>

      <p>
        The &quot;New Group&quot; button and the edit icon on each group open a modal with:
      </p>

      <ul>
        <li><strong>Name</strong> — Required. Unique within the tenant.</li>
        <li><strong>Description</strong> — Optional text describing the group&apos;s purpose.</li>
        <li><strong>Role</strong> — Required dropdown. Determines the permission set for all group members.</li>
        <li><strong>Members</strong> — Multi-select user picker. Changes take effect immediately.</li>
      </ul>

      <h2>Roles Panel</h2>

      <p>
        The right panel displays both system roles (pre-built, read-only) and
        custom roles (created by your team). Each role card shows:
      </p>

      <ul>
        <li>Role name and type badge (System / Custom)</li>
        <li>List of permission strings (e.g., <code>cost_analysis:read</code>, <code>alerts:write</code>)</li>
        <li>Count of users and groups assigned to this role</li>
      </ul>

      <h3>Creating a Custom Role</h3>

      <p>
        Click &quot;New Role&quot; to open the role builder. Select permissions from the
        checklist grouped by module:
      </p>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Module</th>
              <th className="px-4 py-3 text-left font-medium">Available Permissions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3">Cost &amp; Usage</td>
              <td className="px-4 py-3 font-mono text-xs">cost_analysis:read, cost_analysis:write</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Redshift Health</td>
              <td className="px-4 py-3 font-mono text-xs">redshift_health:read</td>
            </tr>
            <tr>
              <td className="px-4 py-3">IAM</td>
              <td className="px-4 py-3 font-mono text-xs">iam:read, iam:write, iam:admin</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Monitoring</td>
              <td className="px-4 py-3 font-mono text-xs">alerts:read, alerts:write</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Vidura AI</td>
              <td className="px-4 py-3 font-mono text-xs">vidura:read</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>Cloning a Role</h3>

      <p>
        The &quot;Clone&quot; action on any role (including system roles) creates a new
        custom role with the same permission set. This is the recommended way to
        create roles that are minor variations of a system role.
      </p>

      <h2>Permission Model Summary</h2>

      <p>
        A user&apos;s effective permissions are the union of the most permissive
        level across all sources:
      </p>

      <ul>
        <li>User-level assignment (highest priority)</li>
        <li>All group memberships (union of group role permissions)</li>
        <li>Directly assigned role</li>
        <li>Global tenant defaults (lowest priority)</li>
      </ul>

      <Callout type="info" title="System Roles Are Read-Only">
        The built-in <strong>Admin</strong> and <strong>Viewer</strong> system roles
        cannot be edited or deleted. To customize a system role, clone it first and
        edit the clone.
      </Callout>
    </article>
  );
}
