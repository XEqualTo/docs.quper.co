import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function ApiAuthenticationPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">API</Badge>
        <Badge variant="secondary">Authentication</Badge>
      </div>

      <h1>Authentication</h1>

      <p>
        The Quper API uses <strong>Bearer JWT tokens</strong> issued by Auth0
        for all authentication. Every request to the API must include a valid
        token in the <code>Authorization</code> header. Tokens are obtained via
        the Auth0 login flow and carry embedded claims that drive multi-tenant
        data isolation.
      </p>

      <h2>Request Header</h2>

      <p>
        Include the token as a Bearer credential in the{" "}
        <code>Authorization</code> header on every API request:
      </p>

      <CodeBlock
        filename="HTTP Request Header"
        language="http"
        code={`GET /api/v1/users HTTP/1.1
Host: api.quper.co
Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json`}
      />

      <h2>Obtaining a Token</h2>

      <p>
        Tokens are issued through the Auth0 authorization flow. The Quper web
        frontend handles token acquisition automatically via the Auth0 SDK and
        attaches the token to all outgoing API requests. For direct API access
        (scripts, integrations), use the Auth0 Client Credentials or Resource
        Owner Password flows with your tenant&apos;s Auth0 domain.
      </p>

      <CodeBlock
        filename="Auth0 Token Request (Client Credentials)"
        language="bash"
        code={`curl -X POST https://YOUR_AUTH0_DOMAIN/oauth/token \\
  -H "Content-Type: application/json" \\
  -d '{
    "client_id": "YOUR_CLIENT_ID",
    "client_secret": "YOUR_CLIENT_SECRET",
    "audience": "https://api.quper.co",
    "grant_type": "client_credentials"
  }'`}
      />

      <h2>JWT Token Claims</h2>

      <p>
        The JWT payload contains standard Auth0 claims plus Quper-specific
        custom claims. The API reads these claims on every request to determine
        the authenticated user&apos;s identity and scope.
      </p>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Claim</th>
              <th className="px-4 py-3 text-left font-medium">Type</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs">sub</td>
              <td className="px-4 py-3">string</td>
              <td className="px-4 py-3">Auth0 user ID (e.g., <code>auth0|abc123</code>)</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">user_id</td>
              <td className="px-4 py-3">string (UUID)</td>
              <td className="px-4 py-3">Internal Quper user ID used for permission lookups</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">tenant_id</td>
              <td className="px-4 py-3">string (UUID)</td>
              <td className="px-4 py-3">Tenant identifier — all data queries are scoped to this tenant</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">env_id</td>
              <td className="px-4 py-3">string (UUID)</td>
              <td className="px-4 py-3">Active environment ID — determines which Redshift schema is queried</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">roles</td>
              <td className="px-4 py-3">string[]</td>
              <td className="px-4 py-3">Array of role names assigned to the user (e.g., <code>["admin"]</code>)</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">email</td>
              <td className="px-4 py-3">string</td>
              <td className="px-4 py-3">Verified email address from Auth0</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">exp</td>
              <td className="px-4 py-3">number (Unix timestamp)</td>
              <td className="px-4 py-3">Token expiration time — tokens are valid for 24 hours by default</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Token Validation</h2>

      <p>
        The FastAPI backend validates tokens on every request using Auth0&apos;s
        JWKS endpoint. The validation checks:
      </p>
      <ul>
        <li>Token signature using Auth0&apos;s public RSA key</li>
        <li>Token expiration (<code>exp</code> claim)</li>
        <li>Audience (<code>aud</code> must match <code>https://api.quper.co</code>)</li>
        <li>Issuer (<code>iss</code> must match your Auth0 domain)</li>
      </ul>

      <h2>Error Responses</h2>

      <p>
        Authentication failures return standard HTTP error codes before any
        business logic is executed:
      </p>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Status</th>
              <th className="px-4 py-3 text-left font-medium">Cause</th>
              <th className="px-4 py-3 text-left font-medium">Resolution</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs">401 Unauthorized</td>
              <td className="px-4 py-3">Missing, expired, or invalid token</td>
              <td className="px-4 py-3">Re-authenticate via Auth0 to get a fresh token</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">403 Forbidden</td>
              <td className="px-4 py-3">Valid token but insufficient permissions for the requested resource</td>
              <td className="px-4 py-3">Contact your tenant admin to adjust your role or permissions</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Callout type="info" title="Token Lifetime">
        Tokens expire after 24 hours by default. The Quper frontend automatically
        refreshes tokens using Auth0&apos;s silent authentication before expiry.
        For long-running scripts, implement token refresh logic or use a service
        account with client credentials.
      </Callout>
    </article>
  );
}
