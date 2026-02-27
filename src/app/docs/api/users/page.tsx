import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function UsersApiPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">API</Badge>
        <Badge variant="secondary">Identity &amp; Access</Badge>
      </div>

      <h1>Users API</h1>

      <p>
        The Users API provides CRUD operations for managing platform users within
        a tenant. All endpoints are scoped to the authenticated user&apos;s{" "}
        <code>tenant_id</code> from the JWT — cross-tenant access is not possible.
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
              <td className="px-4 py-3 font-mono text-xs">/users</td>
              <td className="px-4 py-3">List all users in the tenant (paginated)</td>
              <td className="px-4 py-3 font-mono text-xs">iam:read</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-green-600 dark:text-green-400">GET</td>
              <td className="px-4 py-3 font-mono text-xs">/users/{"{id}"}</td>
              <td className="px-4 py-3">Get a single user by ID</td>
              <td className="px-4 py-3 font-mono text-xs">iam:read</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-blue-600 dark:text-blue-400">POST</td>
              <td className="px-4 py-3 font-mono text-xs">/users</td>
              <td className="px-4 py-3">Create a new user (sends Auth0 invite)</td>
              <td className="px-4 py-3 font-mono text-xs">iam:write</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-yellow-600 dark:text-yellow-400">PUT</td>
              <td className="px-4 py-3 font-mono text-xs">/users/{"{id}"}</td>
              <td className="px-4 py-3">Update user profile, role, or group membership</td>
              <td className="px-4 py-3 font-mono text-xs">iam:write</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-red-600 dark:text-red-400">DELETE</td>
              <td className="px-4 py-3 font-mono text-xs">/users/{"{id}"}</td>
              <td className="px-4 py-3">Deactivate and remove user from tenant</td>
              <td className="px-4 py-3 font-mono text-xs">iam:admin</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>User Object</h2>

      <CodeBlock
        filename="User Response Object"
        language="json"
        code={`{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "jane.doe@acme.com",
  "name": "Jane Doe",
  "role_id": "role_analyst",
  "group_ids": ["grp_data_team", "grp_finops"],
  "created_at": "2024-01-15T09:30:00Z",
  "last_login": "2024-03-01T14:22:00Z",
  "is_active": true
}`}
      />

      <h2>Create User Request Body</h2>

      <CodeBlock
        filename="POST /users — Request Body"
        language="json"
        code={`{
  "email": "new.user@acme.com",
  "name": "New User",
  "role_id": "role_analyst",
  "group_ids": ["grp_data_team"]
}`}
      />

      <h2>User Fields Reference</h2>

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
              <td className="px-4 py-3">string (UUID)</td>
              <td className="px-4 py-3">Unique identifier for the user</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">email</td>
              <td className="px-4 py-3">string</td>
              <td className="px-4 py-3">User&apos;s email address. Must be unique within the tenant. Used for Auth0 invite.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">name</td>
              <td className="px-4 py-3">string</td>
              <td className="px-4 py-3">Display name shown in the UI</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">role_id</td>
              <td className="px-4 py-3">string</td>
              <td className="px-4 py-3">The role assigned directly to this user. Used as the base permission set.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">group_ids</td>
              <td className="px-4 py-3">string[]</td>
              <td className="px-4 py-3">Array of group IDs the user belongs to. Groups may grant additional permissions.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">created_at</td>
              <td className="px-4 py-3">string (ISO 8601)</td>
              <td className="px-4 py-3">Timestamp when the user was created</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">is_active</td>
              <td className="px-4 py-3">boolean</td>
              <td className="px-4 py-3">Whether the user can log in. Set to false to deactivate without deleting.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Permission Resolution</h2>

      <p>
        A user&apos;s effective permissions are resolved in the following priority
        order (highest to lowest):
      </p>

      <ol>
        <li>
          <strong>User-level overrides</strong> — explicit permissions set directly
          on the user record. These always take precedence.
        </li>
        <li>
          <strong>Group permissions</strong> — the union of permissions from all
          groups the user belongs to.
        </li>
        <li>
          <strong>Role permissions</strong> — the permission set defined by the
          user&apos;s assigned <code>role_id</code>.
        </li>
        <li>
          <strong>Global defaults</strong> — tenant-level default permissions
          applied to all users without a specific role.
        </li>
      </ol>

      <Callout type="info" title="Permission Resolution">
        User-level overrides take precedence over group permissions, which take
        precedence over role permissions. This means a user can be granted or
        restricted from specific permissions independently of their group or role
        assignment.
      </Callout>
    </article>
  );
}
