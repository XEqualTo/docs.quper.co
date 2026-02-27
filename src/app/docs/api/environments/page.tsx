import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function EnvironmentsApiPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">API</Badge>
        <Badge variant="secondary">Identity &amp; Access</Badge>
      </div>

      <h1>Environments API</h1>

      <p>
        Environments represent isolated tenant workspaces, each mapping to a
        distinct Redshift schema. Data isolation is enforced at the environment
        level — all FinOps queries and Redshift health checks are scoped to the
        environment embedded in the authenticated user&apos;s JWT.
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
              <td className="px-4 py-3 font-mono text-xs">/environments</td>
              <td className="px-4 py-3">List all environments available to the tenant</td>
              <td className="px-4 py-3 font-mono text-xs">iam:read</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-green-600 dark:text-green-400">GET</td>
              <td className="px-4 py-3 font-mono text-xs">/environments/{"{id}"}</td>
              <td className="px-4 py-3">Get environment details including connection config</td>
              <td className="px-4 py-3 font-mono text-xs">iam:read</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-blue-600 dark:text-blue-400">POST</td>
              <td className="px-4 py-3 font-mono text-xs">/environments</td>
              <td className="px-4 py-3">Create a new environment with Redshift connection details</td>
              <td className="px-4 py-3 font-mono text-xs">iam:admin</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-yellow-600 dark:text-yellow-400">PUT</td>
              <td className="px-4 py-3 font-mono text-xs">/environments/{"{id}"}</td>
              <td className="px-4 py-3">Update environment name or connection parameters</td>
              <td className="px-4 py-3 font-mono text-xs">iam:admin</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Environment Object</h2>

      <CodeBlock
        filename="Environment Response Object"
        language="json"
        code={`{
  "id": "env_prod_us_east",
  "name": "Production US-East",
  "redshift_host": "quper-cluster.abc123.us-east-1.redshift.amazonaws.com",
  "redshift_db": "quper_db",
  "redshift_schema": "quper_prod",
  "aws_region": "us-east-1",
  "created_at": "2024-01-05T10:00:00Z"
}`}
      />

      <h2>Environment Fields Reference</h2>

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
              <td className="px-4 py-3">Unique identifier embedded in user JWTs as <code>env_id</code></td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">name</td>
              <td className="px-4 py-3">string</td>
              <td className="px-4 py-3">Human-readable environment label shown in the UI switcher</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">redshift_host</td>
              <td className="px-4 py-3">string</td>
              <td className="px-4 py-3">Redshift cluster endpoint hostname</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">redshift_db</td>
              <td className="px-4 py-3">string</td>
              <td className="px-4 py-3">Name of the Redshift database to connect to</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">redshift_schema</td>
              <td className="px-4 py-3">string</td>
              <td className="px-4 py-3">Redshift schema used for this environment. All queries are prefixed with this schema to enforce data isolation.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">aws_region</td>
              <td className="px-4 py-3">string</td>
              <td className="px-4 py-3">AWS region where the Redshift cluster is deployed (e.g., <code>us-east-1</code>)</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">created_at</td>
              <td className="px-4 py-3">string (ISO 8601)</td>
              <td className="px-4 py-3">Timestamp when the environment was created</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Callout type="info" title="Environment ID in JWT">
        The <code>env_id</code> claim in the user&apos;s JWT determines which
        environment is active for all API calls. The Redshift schema corresponding
        to that environment is automatically applied to every data query. Users can
        switch environments via the UI, which re-issues a JWT with the new{" "}
        <code>env_id</code>.
      </Callout>

      <h2>Data Isolation</h2>

      <p>
        Each environment maps to a unique <code>redshift_schema</code>. All SQL
        queries executed by the API and the Vidura agent are scoped to this schema:
      </p>

      <CodeBlock
        filename="Schema-Scoped Query Example"
        language="sql"
        code={`-- All queries are automatically prefixed with the environment schema
SELECT * FROM quper_prod.cost_usage_view
WHERE account_id = 'acme-prod'
  AND usage_date >= CURRENT_DATE - 30;`}
      />
    </article>
  );
}
