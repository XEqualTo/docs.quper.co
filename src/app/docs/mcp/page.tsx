import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function McpIntroPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">MCP</Badge>
        <Badge variant="secondary">LangChain</Badge>
        <Badge variant="secondary">GPT-4o-mini</Badge>
        <Badge variant="secondary">FastAPI</Badge>
      </div>

      <h1>Quper MCP Server</h1>

      <p>
        The Quper MCP (Model Context Protocol) Server is an AI-powered analytics
        engine that combines a <strong>LangChain agent</strong>, AWS Athena cost
        intelligence queries, Redshift performance monitoring, and a RAG
        (Retrieval-Augmented Generation) system to deliver actionable FinOps
        insights.
      </p>

      <Callout type="info" title="What is MCP?">
        MCP (Model Context Protocol) is a pattern for giving AI models access to
        structured tools that can query real data sources. The Quper MCP server
        exposes 25 tools to a LangChain agent, enabling it to answer complex
        questions by composing multiple data lookups.
      </Callout>

      <h2>Architecture Overview</h2>

      <CodeBlock
        filename="System Architecture"
        language="text"
        code={`┌─────────────────────────────────────────────────────────────┐
│                    FastAPI Server (main.py)                  │
│                                                              │
│  POST /ask ─────────────────────────────────────────────┐  │
│  GET  /health                                            │  │
│                                                          ▼  │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              LangChain Agent (agent.py)                │ │
│  │                                                        │ │
│  │  Model: GPT-4o-mini (temperature=0)                    │ │
│  │  System Prompt: AWS FinOps Analyst persona             │ │
│  │                                                        │ │
│  │  Tools (25 total):                                     │ │
│  │  ┌──────────────────┐  ┌──────────────────┐           │ │
│  │  │ Redshift Tools   │  │   CID Tools      │           │ │
│  │  │ (19 tools)       │  │   (6 tools)      │           │ │
│  │  │ → psycopg2       │  │ → boto3 Athena   │           │ │
│  │  │ → Redshift SQL   │  │ → CID SQL views  │           │ │
│  │  └──────────────────┘  └──────────────────┘           │ │
│  │  ┌──────────────────┐                                  │ │
│  │  │   RAG Tool       │                                  │ │
│  │  │ (book_qa)        │                                  │ │
│  │  │ → Milvus VectorDB│                                  │ │
│  │  │ → MiniLM-L6-v2   │                                  │ │
│  │  └──────────────────┘                                  │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘`}
      />

      <h2>Tech Stack</h2>

      <div className="not-prose grid grid-cols-1 sm:grid-cols-2 gap-3 my-6">
        {[
          { label: "AI Framework", value: "LangChain 0.1+", sub: "Agent orchestration" },
          { label: "LLM", value: "GPT-4o-mini", sub: "temperature=0, deterministic" },
          { label: "Embedding", value: "all-MiniLM-L6-v2", sub: "384-dim sentence embeddings" },
          { label: "Vector DB", value: "Milvus 2.3+", sub: "COSINE similarity search" },
          { label: "Cost DB", value: "Amazon Athena", sub: "CID/CUR query execution" },
          { label: "Perf DB", value: "Amazon Redshift", sub: "System views & query history" },
          { label: "API", value: "FastAPI + Uvicorn", sub: "/ask and /health endpoints" },
          { label: "AWS SDK", value: "boto3 1.34+", sub: "Athena, S3 access" },
        ].map((item) => (
          <div key={item.label} className="p-3 rounded-lg border border-border bg-card">
            <div className="text-xs text-muted-foreground mb-0.5">{item.label}</div>
            <div className="font-medium text-foreground text-sm">{item.value}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{item.sub}</div>
          </div>
        ))}
      </div>

      <h2>API Endpoints</h2>

      <div className="not-prose space-y-2 my-4">
        <div className="flex items-start gap-3 p-3 rounded-lg border border-border bg-card">
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-bold border bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20">POST</span>
          <div>
            <code className="text-sm text-foreground">/ask</code>
            <p className="text-sm text-muted-foreground mt-0.5">Submit a natural language analytics query to the LangChain agent</p>
          </div>
        </div>
        <div className="flex items-start gap-3 p-3 rounded-lg border border-border bg-card">
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-bold border bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20">GET</span>
          <div>
            <code className="text-sm text-foreground">/health</code>
            <p className="text-sm text-muted-foreground mt-0.5">Health check endpoint for deployment monitoring</p>
          </div>
        </div>
      </div>

      <h2>Request/Response Format</h2>

      <CodeBlock
        filename="POST /ask"
        language="json"
        code={`// Request
{
  "prompt": "What are my top 5 most expensive EC2 instance types this month?"
}

// Response
{
  "response": "## 💰 EC2 Cost Analysis\\n\\nYour top 5 most expensive EC2 instance types this month:\\n\\n| Instance Type | Monthly Cost | % of EC2 Total |\\n|---|---|---|\\n| m5.4xlarge | $12,400 | 18% |\\n..."
}`}
      />

      <h2>Tool Categories</h2>

      <div className="not-prose grid grid-cols-1 gap-3 my-6">
        {[
          {
            title: "Redshift Performance Tools",
            href: "/docs/mcp/redshift-tools",
            count: "19 tools",
            description: "Query analysis, health monitoring, storage metrics, vacuum stats, and live query tracking via Redshift system views.",
          },
          {
            title: "CID / Cost Intelligence Tools",
            href: "/docs/mcp/cid-tools",
            count: "6 tools",
            description: "AWS cost analysis via Athena CID views including EC2, RDS, S3, Compute Optimizer, and Savings Plans.",
          },
          {
            title: "RAG Knowledge Base",
            href: "/docs/mcp/rag",
            count: "1 tool",
            description: "Semantic search over Redshift documentation (7.5MB of AWS guides) using Milvus vector database.",
          },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group flex items-start justify-between gap-4 p-4 rounded-xl border border-border bg-card hover:border-primary/30 transition-all"
          >
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                  {item.title}
                </h3>
                <span className="text-xs bg-muted px-2 py-0.5 rounded-full text-muted-foreground border border-border">
                  {item.count}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">{item.description}</p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all flex-shrink-0 mt-1" />
          </Link>
        ))}
      </div>

      <h2>Environment Configuration</h2>

      <CodeBlock
        filename=".env Required Variables"
        language="bash"
        code={`# OpenAI
OPENAI_API_KEY=sk-...

# AWS Credentials
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_DEFAULT_REGION=ap-south-1

# Redshift Connection
REDSHIFT_HOST=my-cluster.abc123.us-east-1.redshift.amazonaws.com
REDSHIFT_PORT=5439
REDSHIFT_DB=dev
REDSHIFT_USER=admin
REDSHIFT_PASSWORD=...

# Athena (CID)
CID_DATABASE=cid_cur
CID_WORKGROUP=primary
CID_OUTPUT_LOCATION=s3://my-bucket/athena-results/

# Milvus Vector DB
MILVUS_HOST=localhost
MILVUS_PORT=19530
MILVUS_COLLECTION=redshift_books`}
      />

      <h2>Deployment</h2>

      <CodeBlock
        filename="Docker Compose"
        language="yaml"
        code={`version: '3.8'
services:
  vidura:
    build: .
    ports:
      - "8001:8501"
    environment:
      - OPENAI_API_KEY=\${OPENAI_API_KEY}
      - AWS_DEFAULT_REGION=\${AWS_DEFAULT_REGION}
    env_file:
      - .env`}
      />
    </article>
  );
}
