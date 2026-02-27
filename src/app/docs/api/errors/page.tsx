import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function ApiErrorsPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">API</Badge>
        <Badge variant="secondary">Error Handling</Badge>
      </div>

      <h1>Error Handling</h1>

      <p>
        All Quper API errors return a consistent JSON response structure. The
        primary field is <code>detail</code>, which contains either a string
        message or an array of validation error objects depending on the error
        type.
      </p>

      <h2>Error Response Format</h2>

      <CodeBlock
        filename="Standard Error Response"
        language="json"
        code={`{
  "detail": "Resource not found: user with id 'abc-123' does not exist"
}`}
      />

      <p>
        For FastAPI request body validation errors (HTTP 422), the{" "}
        <code>detail</code> field is an array of objects, each identifying the
        specific field that failed validation:
      </p>

      <CodeBlock
        filename="422 Validation Error Response"
        language="json"
        code={`{
  "detail": [
    {
      "loc": ["body", "email"],
      "msg": "value is not a valid email address",
      "type": "value_error.email"
    },
    {
      "loc": ["body", "role_id"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}`}
      />

      <h2>HTTP Status Code Reference</h2>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Status Code</th>
              <th className="px-4 py-3 text-left font-medium">Name</th>
              <th className="px-4 py-3 text-left font-medium">When It Occurs</th>
              <th className="px-4 py-3 text-left font-medium">Resolution</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs">400</td>
              <td className="px-4 py-3">Bad Request</td>
              <td className="px-4 py-3">Request is malformed or contains invalid parameter values that pass type validation but fail business logic checks</td>
              <td className="px-4 py-3">Check the <code>detail</code> message and correct the request</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">401</td>
              <td className="px-4 py-3">Unauthorized</td>
              <td className="px-4 py-3">Missing Authorization header, expired token, or invalid token signature</td>
              <td className="px-4 py-3">Re-authenticate via Auth0 and retry with a fresh token</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">403</td>
              <td className="px-4 py-3">Forbidden</td>
              <td className="px-4 py-3">Token is valid but the authenticated user lacks the required permission for this operation (e.g., write access for a viewer role)</td>
              <td className="px-4 py-3">Contact your admin to update your role or permissions</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">404</td>
              <td className="px-4 py-3">Not Found</td>
              <td className="px-4 py-3">The requested resource (user, group, role, environment) does not exist within the authenticated tenant</td>
              <td className="px-4 py-3">Verify the resource ID and tenant context in your JWT</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">422</td>
              <td className="px-4 py-3">Unprocessable Entity</td>
              <td className="px-4 py-3">Request body failed FastAPI / Pydantic schema validation — missing required fields or incorrect types</td>
              <td className="px-4 py-3">Check the array of errors in <code>detail</code> for field-level failures</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">500</td>
              <td className="px-4 py-3">Internal Server Error</td>
              <td className="px-4 py-3">Unexpected server-side error (database connection failure, unhandled exception)</td>
              <td className="px-4 py-3">Retry the request; if it persists, check service health or contact support</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Handling Errors in Client Code</h2>

      <CodeBlock
        filename="TypeScript — Error Handling Example"
        language="typescript"
        code={[
          "async function apiRequest<T>(url: string, options?: RequestInit): Promise<T> {",
          "  const response = await fetch(url, {",
          "    ...options,",
          "    headers: {",
          '      "Authorization": `Bearer ${token}`,',
          '      "Content-Type": "application/json",',
          "      ...options?.headers,",
          "    },",
          "  });",
          "",
          "  if (!response.ok) {",
          "    const error = await response.json();",
          "    const message = Array.isArray(error.detail)",
          "      ? error.detail.map((e) => `${e.loc.join('.')}: ${e.msg}`).join(', ')",
          "      : error.detail ?? 'Unknown error';",
          "    throw new Error(`API ${response.status}: ${message}`);",
          "  }",
          "",
          "  return response.json();",
          "}",
        ].join("\n")}
      />

      <Callout type="warning" title="422 vs 400">
        FastAPI returns <strong>422 Unprocessable Entity</strong> for request body
        schema violations (wrong types, missing required fields). HTTP{" "}
        <strong>400 Bad Request</strong> is used for business logic failures that
        pass schema validation (e.g., referencing a non-existent role_id when
        creating a user). Always inspect the <code>detail</code> field structure
        to distinguish between the two.
      </Callout>

      <h2>Retry Behavior</h2>

      <p>
        The API does not enforce hard rate limits in the current version. However,
        Redshift-backed endpoints (FinOps queries, health checks) may return{" "}
        <code>503 Service Unavailable</code> if the Redshift cluster is paused or
        unreachable. Implement exponential backoff for 5xx errors. Client errors
        (4xx) should not be retried without first correcting the request.
      </p>
    </article>
  );
}
