import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function ViduraArchitecturePage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Vidura</Badge>
        <Badge variant="secondary">Architecture</Badge>
      </div>

      <h1>Architecture</h1>

      <p>
        Vidura is a LangChain ReAct agent backed by GPT-4o-mini and deployed as a
        FastAPI service. It provides 26 tools across three categories: Redshift
        performance tools, AWS Cost Intelligence Dashboard (CID) tools, and a RAG
        tool for Redshift documentation lookups.
      </p>

      <h2>System Diagram</h2>

      <CodeBlock
        filename="Vidura System Architecture"
        language="text"
        code={`┌─────────────────────────────────────────────────────────────┐
│                   Quper Web Frontend                         │
│           POST /api/vidura → FastAPI /ask                    │
└─────────────────────────┬───────────────────────────────────┘
                          │ HTTP (JSON)
┌─────────────────────────▼───────────────────────────────────┐
│              FastAPI Server (main.py)                        │
│  POST /ask ──► LangChain ReAct Agent (GPT-4o-mini, temp=0)  │
│                                                              │
│  ┌────────────────────┐  ┌────────────────────┐             │
│  │  Redshift Tools    │  │    CID Tools        │             │
│  │  (19 tools)        │  │    (6 tools)        │             │
│  │  psycopg2 driver   │  │    boto3 Athena      │             │
│  └────────────────────┘  └────────────────────┘             │
│  ┌────────────────────┐                                      │
│  │   RAG Tool (1)     │                                      │
│  │   Milvus + MiniLM  │                                      │
│  └────────────────────┘                                      │
└──────────────┬──────────────────────┬───────────────────────┘
               │ psycopg2             │ boto3
┌──────────────▼──────┐  ┌───────────▼─────────────────────┐
│  Amazon Redshift    │  │  AWS Athena (CID Views)          │
│  (cluster metrics,  │  │  (s3://cid-data/cudos/kpi/...)   │
│   system tables)    │  │                                  │
└─────────────────────┘  └─────────────────────────────────┘`}
      />

      <h2>Component Breakdown</h2>

      <h3>FastAPI Server</h3>

      <p>
        The entry point is a FastAPI application (<code>main.py</code>) that
        exposes a single POST endpoint at <code>/ask</code>. It accepts a JSON
        body with a <code>prompt</code> field, invokes the LangChain agent, and
        returns the final response. The agent is run in a thread pool (
        <code>asyncio.to_thread</code>) to avoid blocking the async event loop
        during synchronous tool execution.
      </p>

      <h3>LangChain ReAct Agent</h3>

      <p>
        The agent uses LangChain&apos;s <code>create_tool_calling_agent</code> with
        GPT-4o-mini as the reasoning model (<code>temperature=0</code> for
        deterministic analytical outputs). The ReAct pattern alternates between:
      </p>

      <ul>
        <li><strong>Thought</strong> — The LLM reasons about what information is needed</li>
        <li><strong>Action</strong> — A tool is selected and called with arguments</li>
        <li><strong>Observation</strong> — The tool result is fed back to the LLM</li>
        <li>This cycle repeats until the LLM produces a Final Answer</li>
      </ul>

      <h3>Redshift Tools (19 tools)</h3>

      <p>
        Python functions decorated with LangChain&apos;s <code>@tool</code> decorator.
        Each tool connects to Redshift via <strong>psycopg2</strong> and executes
        a targeted SQL query against Redshift system views. Tools are organized into
        three categories: query performance, health monitoring, and storage analysis.
        See the Redshift Tools section for full tool documentation.
      </p>

      <h3>CID Tools (6 tools)</h3>

      <p>
        Tools that query AWS Cost Intelligence Dashboard (CID) views via{" "}
        <strong>boto3 Athena</strong> client. The CID data lives in S3 as Parquet
        files; Athena provides SQL access. The <code>list_cid_views()</code> tool
        discovers available views at runtime, and <code>query_cid_view()</code>{" "}
        executes parameterized queries against them.
      </p>

      <h3>RAG Tool — Milvus + MiniLM</h3>

      <p>
        A single <code>book_qa(question)</code> tool that performs semantic search
        over pre-embedded Redshift documentation. The knowledge base contains
        ~7,500 chunks from two source documents, embedded with{" "}
        <code>all-MiniLM-L6-v2</code> (384 dimensions) and stored in Milvus with
        an IVF_FLAT index. The tool retrieves the top-k relevant chunks and returns
        them as context for the agent to synthesize an answer.
      </p>

      <Callout type="info" title="Temperature = 0">
        The agent is configured with <code>temperature=0</code> (fully
        deterministic). For analytical tasks — identifying savings opportunities,
        diagnosing performance issues, calculating metrics — deterministic outputs
        are essential so users can trust and reproduce the analysis. Creative
        variation is not desirable in a FinOps context.
      </Callout>
    </article>
  );
}
