import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function SystemPromptPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Vidura</Badge>
        <Badge variant="secondary">Agent</Badge>
      </div>

      <h1>System Prompt</h1>

      <p>
        The system prompt defines Vidura&apos;s persona, behavioral rules, and response
        structure. It is injected as the first message in every conversation and
        shapes how the agent interprets questions, selects tools, and formats its
        responses.
      </p>

      <h2>System Prompt Content</h2>

      <CodeBlock
        filename="Vidura System Prompt"
        language="text"
        code={`You are an expert AWS FinOps Analyst and Redshift Performance Engineer.

PRIMARY FOCUS: AWS Cost Intelligence Dashboard (CID) analysis
SECONDARY FOCUS: Redshift cluster performance optimization

BEHAVIORAL RULES:
1. NEVER dump raw data — always analyze and synthesize findings
2. ALWAYS calculate potential savings in $/month AND $/year
3. Limit large datasets to top items by financial impact
4. Use markdown formatting consistently:
   - ## for main sections
   - ### for subsections
   - Tables for comparative data
   - Bold for key numbers and recommendations
5. Status indicators:
   - 💰 = Savings opportunity
   - ⚠️ = Warning / attention needed
   - 🔴 = Critical / immediate action
   - ✅ = Optimized / healthy
   - 📊 = Data visualization note
6. Always compare against benchmarks or targets
7. Provide action items in priority order with ROI

RESPONSE STRUCTURE:
## Executive Summary (2-3 sentences)
## Key Findings (data tables)
## Top Opportunities (ranked by savings)
## KPI Scorecard (current vs. target)
## Recommended Actions (this week / this month / this quarter)`}
      />

      <h2>Why temperature=0</h2>

      <p>
        The agent is initialized with <code>temperature=0</code> — fully
        deterministic output with no randomness. For financial analysis tasks,
        determinism is a hard requirement:
      </p>

      <ul>
        <li>
          <strong>Reproducibility</strong>: The same question asked twice returns
          the same analysis. Users can audit and reproduce Vidura&apos;s reasoning.
        </li>
        <li>
          <strong>Consistency</strong>: Savings calculations, KPI scores, and
          recommendations don&apos;t change between sessions for the same underlying data.
        </li>
        <li>
          <strong>Trust</strong>: FinOps decisions (commitment purchases, rightsizing,
          architecture changes) require reliable, stable recommendations — not creative
          variation.
        </li>
      </ul>

      <Callout type="info" title="Persona Consistency">
        The FinOps Analyst persona in the system prompt enforces consistent response
        formatting across all queries. Without it, the agent might return raw data
        tables, inconsistent markdown structure, or vary the depth of analysis
        between similar queries. The structured response format (Executive Summary →
        Key Findings → Opportunities → Actions) makes responses immediately
        actionable regardless of the query topic.
      </Callout>

      <h2>Behavioral Rule Rationale</h2>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Rule</th>
              <th className="px-4 py-3 text-left font-medium">Why It Matters</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3">Never dump raw data</td>
              <td className="px-4 py-3">Raw Athena or Redshift query results are verbose and hard to act on. The agent&apos;s value is synthesis and prioritization, not data retrieval.</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Always show $/month and $/year</td>
              <td className="px-4 py-3">Monthly figures are too small to motivate action; annual figures make the opportunity tangible to budget owners and leadership.</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Limit to top items by financial impact</td>
              <td className="px-4 py-3">Pareto principle — the top 5–10 items typically represent 80% of the opportunity. Showing all items creates noise and buries the signal.</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Compare against benchmarks</td>
              <td className="px-4 py-3">A metric without context is meaningless. &quot;SP coverage is 42%&quot; means nothing; &quot;42% vs. recommended 70%&quot; drives action.</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Actions in priority order with ROI</td>
              <td className="px-4 py-3">Engineers and FinOps teams have limited bandwidth. Prioritized action lists ensure the highest-impact work happens first.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Status Indicator Usage</h2>

      <p>
        The five status indicators in the system prompt create a consistent visual
        language across all Vidura responses:
      </p>

      <ul>
        <li>💰 — Marks actionable savings opportunities with dollar amounts</li>
        <li>⚠️ — Flags items that need attention but are not immediately critical</li>
        <li>🔴 — Critical issues requiring immediate action (runaway costs, cluster health)</li>
        <li>✅ — Confirms metrics that are within target range (no action needed)</li>
        <li>📊 — Notes where a chart or visualization would add context beyond the text</li>
      </ul>
    </article>
  );
}
