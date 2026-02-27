import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function GroupsApiPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">API</Badge>
        <Badge variant="secondary">Identity &amp; Access</Badge>
      </div>

      <h1>Groups API</h1>

      <p>
        Groups enable multi-tenant RBAC by aggregating users under a shared role.
        When a user is added to a group, they inherit the group&apos;s permissions
        in addition to their own role-level permissions. A user in multiple groups
        receives the <strong>union</strong> of all group permissions.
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
              <td className="px-4 py-3 font-mono text-xs">/groups</td>
              <td className="px-4 py-3">List all groups in the tenant</td>
              <td className="px-4 py-3 font-mono text-xs">iam:read</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-green-600 dark:text-green-400">GET</td>
              <td className="px-4 py-3 font-mono text-xs">/groups/{"{id}"}</td>
              <td className="px-4 py-3">Get a single group with its members</td>
              <td className="px-4 py-3 font-mono text-xs">iam:read</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-blue-600 dark:text-blue-400">POST</td>
              <td className="px-4 py-3 font-mono text-xs">/groups</td>
              <td className="px-4 py-3">Create a new group</td>
              <td className="px-4 py-3 font-mono text-xs">iam:write</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-yellow-600 dark:text-yellow-400">PUT</td>
              <td className="px-4 py-3 font-mono text-xs">/groups/{"{id}"}</td>
              <td className="px-4 py-3">Update group name, description, role, or members</td>
              <td className="px-4 py-3 font-mono text-xs">iam:write</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-red-600 dark:text-red-400">DELETE</td>
              <td className="px-4 py-3 font-mono text-xs">/groups/{"{id}"}</td>
              <td className="px-4 py-3">Delete a group (members retain their individual roles)</td>
              <td className="px-4 py-3 font-mono text-xs">iam:admin</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Group Object</h2>

      <CodeBlock
        filename="Group Response Object"
        language="json"
        code={`{
  "id": "grp_data_team",
  "name": "Data Team",
  "description": "Analytics and data engineering team with read access to all FinOps modules",
  "role_id": "role_analyst",
  "member_count": 12,
  "created_at": "2024-01-10T08:00:00Z"
}`}
      />

      <h2>Group Fields Reference</h2>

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
              <td className="px-4 py-3">Unique identifier for the group</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">name</td>
              <td className="px-4 py-3">string</td>
              <td className="px-4 py-3">Human-readable group name shown in the IAM UI</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">description</td>
              <td className="px-4 py-3">string</td>
              <td className="px-4 py-3">Optional description of the group&apos;s purpose</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">role_id</td>
              <td className="px-4 py-3">string</td>
              <td className="px-4 py-3">The role applied to all members of this group. All members inherit this role&apos;s permission set.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">member_count</td>
              <td className="px-4 py-3">integer</td>
              <td className="px-4 py-3">Read-only count of active users in the group</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Permission Inheritance</h2>

      <p>
        Groups aggregate users under a common role. The group&apos;s{" "}
        <code>role_id</code> defines the permission set applied to all members:
      </p>

      <ul>
        <li>All members of a group inherit the group&apos;s role permissions.</li>
        <li>
          A user in <strong>multiple groups</strong> receives the union of all
          group permissions — the most permissive set wins.
        </li>
        <li>
          User-level permission overrides always take precedence over group
          permissions.
        </li>
      </ul>

      <Callout type="info" title="Deleting a Group">
        Deleting a group removes the group membership from all members but does not
        delete the users or change their individual role assignments. Users lose the
        group&apos;s permissions but retain permissions from their own role and other
        group memberships.
      </Callout>
    </article>
  );
}
