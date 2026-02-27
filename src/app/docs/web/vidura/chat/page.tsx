import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";

export default function ViduraChatPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Web</Badge>
        <Badge variant="secondary">Vidura</Badge>
        <Badge variant="secondary">Chat</Badge>
      </div>

      <h1>Chat Interface</h1>

      <p>
        The Vidura chat interface at <code>/vidura</code> provides a full-page
        conversational UI for querying the Vidura AI agent. Users can ask natural
        language questions about AWS costs, Redshift performance, and FinOps
        optimization opportunities.
      </p>

      <h2>Layout</h2>

      <p>
        The chat page uses a three-zone layout:
      </p>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Zone</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-semibold">Left Sidebar</td>
              <td className="px-4 py-3">Session list with create, rename, and delete controls. Sessions persist in localStorage. New session button at the top.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-semibold">Message Thread</td>
              <td className="px-4 py-3">Scrollable thread showing user messages (right-aligned) and Vidura responses (left-aligned). Auto-scrolls to the latest message on update.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-semibold">Input Bar</td>
              <td className="px-4 py-3">Fixed at the bottom. Textarea for query input (Shift+Enter for newline, Enter to send). Send button with loading state during agent processing.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Message Rendering</h2>

      <p>
        Vidura&apos;s responses are rendered with <strong>react-markdown</strong> and
        the <strong>remark-gfm</strong> plugin, supporting:
      </p>

      <ul>
        <li>Tables (GFM table syntax)</li>
        <li>Fenced code blocks with syntax highlighting</li>
        <li>Bold, italic, and strikethrough formatting</li>
        <li>Headers (h1–h3)</li>
        <li>Ordered and unordered lists</li>
        <li>Inline code</li>
      </ul>

      <p>
        Code blocks inside responses include a <strong>copy button</strong> that
        copies the code to the clipboard. A three-dot loading animation is shown
        while the agent is processing.
      </p>

      <h2>Session Management</h2>

      <p>
        Sessions are stored in <strong>localStorage</strong> and persist across
        browser refreshes. Each session stores:
      </p>

      <ul>
        <li>Session ID (UUID generated on creation)</li>
        <li>Session name (defaults to &quot;Session 1&quot;, user-editable)</li>
        <li>Created timestamp</li>
        <li>Message array (user + assistant messages in order)</li>
      </ul>

      <p>
        Sessions are independent — context is not shared between sessions. Each
        session maintains its own conversation history.
      </p>

      <h2>Ask Vidura Sheet (Floating Drawer)</h2>

      <p>
        Every page in the Quper dashboard includes a floating{" "}
        <strong>&quot;Ask Vidura&quot;</strong> button in the bottom-right corner. Clicking it
        opens a slide-in drawer panel (the &quot;Ask Vidura Sheet&quot;) without navigating
        away from the current page.
      </p>

      <p>The drawer provides:</p>

      <ul>
        <li>A compact version of the chat interface with full markdown rendering</li>
        <li>Access to all Vidura capabilities (CID analysis, Redshift diagnostics)</li>
        <li>
          The current page URL is included in the context sent to the agent, so
          Vidura can provide page-aware responses (e.g., if you&apos;re on the Redshift
          Query Analysis page, the agent knows you&apos;re investigating query performance)
        </li>
      </ul>

      <Callout type="info" title="Session Persistence">
        Chat sessions are stored in <code>localStorage</code> — they persist
        across browser refreshes but are tied to the browser/device. Clearing
        browser storage removes all session history. Future versions will sync
        sessions to the backend for cross-device access.
      </Callout>

      <h2>Sample Queries</h2>

      <p>
        Effective questions to ask Vidura in the chat interface:
      </p>

      <ul>
        <li>&quot;What are my top 5 most expensive EC2 instances this month?&quot;</li>
        <li>&quot;Which Redshift tables need vacuuming the most urgently?&quot;</li>
        <li>&quot;What&apos;s our current Savings Plan coverage rate and how can we improve it?&quot;</li>
        <li>&quot;Show me queries that are causing disk spill in the last 7 days&quot;</li>
        <li>&quot;Which S3 buckets could be moved to Glacier storage class?&quot;</li>
        <li>&quot;Explain what a Redshift NL join alert means and how to fix it&quot;</li>
      </ul>
    </article>
  );
}
