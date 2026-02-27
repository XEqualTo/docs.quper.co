import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function IAMPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Web</Badge>
        <Badge variant="secondary">IAM</Badge>
        <Badge variant="secondary">RBAC</Badge>
      </div>

      <h1>Identity & Access Management</h1>

      <p>
        The IAM module provides multi-tenant role-based access control (RBAC)
        for the Quper platform. It manages users, groups, roles, environments,
        and fine-grained permissions across all modules.
      </p>

      <p>
        Route prefix: <code>/identity-and-access-management</code>
      </p>

      <h2>Module Structure</h2>

      <CodeBlock
        filename="Route Tree"
        language="text"
        code={`/identity-and-access-management
├── /user-management           → User CRUD & profile management
├── /groups                    → Group creation & membership
├── /roles                     → Role hierarchy & definitions
├── /environments              → Environment/tenant management
└── /permissions
    ├── /general               → Global permission settings
    └── /user-permissions      → Per-user permission overrides`}
      />

      <h2>User Management</h2>

      <p>
        Provides full CRUD operations for platform users within the active
        tenant:
      </p>

      <ul>
        <li>
          <strong>Create users</strong> — Invite by email with role assignment
          at creation time
        </li>
        <li>
          <strong>Edit profiles</strong> — Update display name, contact info,
          and role assignments
        </li>
        <li>
          <strong>Deactivate users</strong> — Soft-delete preserves audit trail
          while revoking access
        </li>
        <li>
          <strong>Bulk operations</strong> — Select multiple users for role
          assignment or deactivation
        </li>
      </ul>

      <h2>Groups</h2>

      <p>
        Groups allow permission sets to be applied to multiple users
        collectively. Group management supports:
      </p>

      <ul>
        <li>Creating named groups with descriptions</li>
        <li>Adding/removing users from groups via member management UI</li>
        <li>Assigning roles to groups (roles cascade to all group members)</li>
        <li>Group-level permission overrides</li>
      </ul>

      <h2>Roles</h2>

      <p>
        Roles define a collection of permissions. The platform ships with
        built-in roles and supports custom role creation:
      </p>

      <div className="not-prose overflow-x-auto my-4">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="text-left p-3 font-semibold border-b border-border">
                Role
              </th>
              <th className="text-left p-3 font-semibold border-b border-border">
                Access Level
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              [
                "Admin",
                "Full platform access including IAM management",
              ],
              [
                "Editor",
                "Read/write to all analytics modules, no IAM access",
              ],
              [
                "Viewer",
                "Read-only access to all analytics modules",
              ],
              [
                "FinOps Analyst",
                "Full access to Cost & Usage module only",
              ],
              [
                "DBA",
                "Full access to Redshift Health module only",
              ],
              [
                "On-Call",
                "Read access to Monitoring module, can acknowledge alerts",
              ],
            ].map(([role, access]) => (
              <tr key={role} className="border-b border-border">
                <td className="p-3 font-medium text-foreground">{role}</td>
                <td className="p-3 text-muted-foreground">{access}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Environments</h2>

      <p>
        Environments represent logical tenants or workspace boundaries. Each
        environment has its own:
      </p>

      <ul>
        <li>Redshift cluster connection credentials</li>
        <li>Cost and usage data scope</li>
        <li>User membership (users can belong to multiple environments)</li>
        <li>Alert rule configurations</li>
      </ul>

      <Callout type="info" title="Multi-tenancy">
        Quper uses environment-level isolation. All API requests include the
        active environment ID, and the backend enforces data separation at the
        query level.
      </Callout>

      <h2>Permissions</h2>

      <h3>General Permissions</h3>

      <p>
        Global permission settings that apply to all users not covered by more
        specific role or user-level overrides. This follows a hierarchical
        override pattern:
      </p>

      <CodeBlock
        filename="Permission Resolution Order"
        language="text"
        code={`1. User-level override (highest priority)
2. Group-level permission
3. Role-level permission
4. General (global) permission (lowest priority)`}
      />

      <h3>User Permissions</h3>

      <p>
        Fine-grained per-user permission overrides that take precedence over
        role and group assignments. Use cases include:
      </p>

      <ul>
        <li>Granting temporary elevated access to a specific user</li>
        <li>Restricting a user&apos;s access to specific modules even if their role allows it</li>
        <li>Compliance-driven access restrictions</li>
      </ul>
    </article>
  );
}
