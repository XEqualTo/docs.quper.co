import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";

export default function IamUsersPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Web</Badge>
        <Badge variant="secondary">IAM</Badge>
      </div>

      <h1>User Management</h1>

      <p>
        The User Management page at <code>/iam/users</code> provides a full UI
        for managing platform users within your tenant. Access is restricted to
        users with the <code>iam:write</code> permission (Admin and Manager roles
        by default).
      </p>

      <h2>User Table</h2>

      <p>
        The main view is a paginated, searchable table of all users in the tenant.
        Columns displayed in each row:
      </p>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Column</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3">Name</td>
              <td className="px-4 py-3">User&apos;s display name with avatar initials</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Email</td>
              <td className="px-4 py-3">Verified email address used for Auth0 login</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Role</td>
              <td className="px-4 py-3">Badge showing the user&apos;s directly assigned role</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Groups</td>
              <td className="px-4 py-3">Count of groups the user belongs to. Click to expand list.</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Last Login</td>
              <td className="px-4 py-3">Relative timestamp of the user&apos;s last Auth0 authentication</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Status</td>
              <td className="px-4 py-3">Active (green) or Inactive (grey) badge. Inactive users cannot log in.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Search and Filtering</h2>

      <p>
        The search bar filters users by name or email in real time (client-side
        filtering of the loaded page). Pagination is set to 25 users per page with
        server-side pagination for tenants with large user counts.
      </p>

      <h2>Create User</h2>

      <p>
        The &quot;Invite User&quot; button opens a modal form with:
      </p>

      <ul>
        <li><strong>Email</strong> — Required. Must be unique in the tenant. Auth0 sends an invitation email.</li>
        <li><strong>Name</strong> — Display name for the platform UI.</li>
        <li><strong>Role</strong> — Dropdown of available roles. Required.</li>
        <li><strong>Groups</strong> — Optional multi-select. User is added to the selected groups immediately.</li>
      </ul>

      <h2>Edit User</h2>

      <p>
        Clicking a user row opens the edit panel (slide-in drawer) showing:
      </p>

      <ul>
        <li>Profile fields (name, email — email is read-only after creation)</li>
        <li>Role assignment dropdown</li>
        <li>Group membership checkboxes</li>
        <li>Deactivate button (Admin only) — sets <code>is_active: false</code> without deleting the user</li>
      </ul>

      <h2>Effective Permissions Panel</h2>

      <p>
        The bottom section of the user detail drawer shows a computed{" "}
        <strong>Effective Permissions</strong> panel. This resolves the user&apos;s
        final permission set by merging:
      </p>

      <ol>
        <li>User-level overrides</li>
        <li>Union of all group permissions</li>
        <li>Role-level permissions</li>
        <li>Global tenant defaults</li>
      </ol>

      <p>
        Each permission entry shows its source (user, group name, or role name) so
        admins can trace where each permission comes from.
      </p>

      <Callout type="warning" title="Admin-Only Access">
        The User Management UI is only accessible to users with the{" "}
        <code>iam:read</code> permission. Creating, editing, or deactivating users
        requires <code>iam:write</code>. Deleting users and managing roles requires{" "}
        <code>iam:admin</code>.
      </Callout>
    </article>
  );
}
