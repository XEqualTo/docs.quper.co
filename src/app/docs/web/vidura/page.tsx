import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function ViduraPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Web</Badge>
        <Badge variant="secondary">AI</Badge>
        <Badge variant="secondary">Chat</Badge>
      </div>

      <h1>Vidura AI</h1>

      <p>
        Vidura is an AI-powered analytics chat interface embedded in the Quper
        dashboard. It allows users to ask natural language questions about their
        Redshift clusters, AWS costs, and optimization opportunities, receiving
        structured markdown responses powered by the Vidura service&apos;s LangChain
        agent.
      </p>

      <p>
        Route: <code>/vidura</code>
      </p>

      <h2>Architecture</h2>

      <CodeBlock
        filename="Vidura Data Flow"
        language="text"
        code={`User (browser)
  → POST /api/vidura (Next.js route handler)
  → Vidura Service POST /ask
  → LangChain Agent (GPT-4o-mini)
    → Tool selection & execution
    → Redshift queries / Athena queries / RAG lookup
  → Markdown response
  → react-markdown rendering in browser`}
      />

      <h2>Chat Interface Features</h2>

      <ul>
        <li>
          <strong>Multi-session support</strong> — Users can create, name,
          switch between, and delete multiple chat sessions, all persisted to{" "}
          <code>localStorage</code>
        </li>
        <li>
          <strong>Markdown rendering</strong> — Responses are rendered via{" "}
          <code>react-markdown</code> with <code>remark-gfm</code> for tables,
          code blocks, and GitHub-flavored markdown
        </li>
        <li>
          <strong>Message history</strong> — Full conversation history with
          timestamps is preserved per session
        </li>
        <li>
          <strong>Streaming indicator</strong> — Loading state shown while the
          Vidura agent processes the query
        </li>
        <li>
          <strong>Ask Vidura Sheet</strong> — A slide-in drawer component (
          <code>AskViduraSheet.tsx</code>) accessible from any dashboard page
          via a floating button, allowing contextual questions without leaving
          the current view
        </li>
      </ul>

      <h2>Session Management</h2>

      <CodeBlock
        filename="Session Storage Schema"
        language="typescript"
        code={`type ViduraSession = {
  id: string;           // UUID
  name: string;         // User-defined session name
  createdAt: string;    // ISO timestamp
  messages: ViduraMessage[];
};

type ViduraMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;      // Markdown string
  timestamp: string;    // ISO timestamp
};

// Stored in localStorage as:
// key: 'vidura_sessions'
// value: JSON.stringify(ViduraSession[])`}
      />

      <h2>API Route</h2>

      <p>
        The Next.js API route at <code>/api/vidura</code> acts as a proxy to the
        Vidura service. It:
      </p>

      <ol>
        <li>Validates the authenticated session token from cookies</li>
        <li>Extracts the tenant context (environment ID, schema)</li>
        <li>Forwards the prompt to the Vidura <code>/ask</code> endpoint</li>
        <li>Returns the response to the client</li>
      </ol>

      <Callout type="info" title="Authentication">
        All Vidura requests require an authenticated session. The JWT token is
        read from the cookie set during login and validated by Auth0 before
        proxying to the Vidura service.
      </Callout>

      <h2>Example Queries</h2>

      <p>Users can ask Vidura questions such as:</p>

      <ul>
        <li>
          &quot;What are my top 5 most expensive EC2 instances this month?&quot;
        </li>
        <li>
          &quot;Which queries are causing the most disk spill in our Redshift
          cluster?&quot;
        </li>
        <li>
          &quot;How can I optimize the sort keys on our largest tables?&quot;
        </li>
        <li>
          &quot;Show me our AWS spend trends over the last 3 months.&quot;
        </li>
        <li>&quot;What tables need vacuuming most urgently?&quot;</li>
      </ul>
    </article>
  );
}
