import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function McpWorkflowPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">MCP</Badge>
        <Badge variant="secondary">Workflow</Badge>
        <Badge variant="secondary">LangChain</Badge>
      </div>

      <h1>MCP Workflow</h1>

      <p>
        This page describes the complete request lifecycle for a query submitted
        to the Quper MCP server — from user input to structured analytics
        response.
      </p>

      <h2>Step-by-Step Flow</h2>

      <h3>Step 1 — API Request</h3>

      <p>
        The Vidura web interface sends a <code>POST /ask</code> request with
        the user&apos;s natural language prompt:
      </p>

      <CodeBlock
        language="json"
        code={`POST /ask
{
  "prompt": "Which tables need vacuuming most urgently?"
}`}
      />

      <h3>Step 2 — LangChain Agent Invocation</h3>

      <p>
        FastAPI calls <code>ask_agent(prompt)</code> which invokes the
        LangChain agent with the full conversation context:
      </p>

      <CodeBlock
        language="python"
        code={`async def ask_agent(prompt: str) -> str:
    result = agent.invoke({
        "messages": [
            {"role": "user", "content": prompt}
        ]
    })
    # Extract final text response from agent output
    return result["messages"][-1].content`}
      />

      <h3>Step 3 — Tool Selection</h3>

      <p>
        The GPT-4o-mini model analyzes the prompt and determines which tools to
        call. For the vacuum query above, it would select:
      </p>

      <ol>
        <li>
          <strong>vacuum_stats()</strong> — Get top tables by unsorted percentage
          and reclaimable space
        </li>
        <li>
          <strong>table_info()</strong> — Enrich results with row counts and
          last vacuum timestamps
        </li>
      </ol>

      <Callout type="note" title="Tool Chaining">
        The LangChain agent can call multiple tools in sequence, using the
        output of one tool to inform the next query. For example, after getting
        the top tables from <code>vacuum_stats()</code>, it might call{" "}
        <code>table_storage_summary()</code> to add storage context.
      </Callout>

      <h3>Step 4 — Tool Execution</h3>

      <p>
        Each tool executes its SQL query against Redshift and returns formatted
        results:
      </p>

      <CodeBlock
        filename="vacuum_stats() Execution"
        language="python"
        code={`def vacuum_stats() -> str:
    conn = get_redshift_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT
            t.schema, t.table,
            t.unsorted_pct,
            v.reclaimable_rows,
            v.reclaimable_space_gb,
            v.last_vacuum_date
        FROM svv_table_info t
        LEFT JOIN (
            SELECT tbl, reclaimable_rows,
                   impacted_blocks / 1024.0 AS reclaimable_space_gb,
                   MAX(endtime)::DATE AS last_vacuum_date
            FROM stl_vacuum
            GROUP BY tbl, reclaimable_rows, impacted_blocks
        ) v ON t.table_id = v.tbl
        WHERE t.unsorted_pct > 5
        ORDER BY t.unsorted_pct DESC
        LIMIT 5
    """)
    rows = cur.fetchall()
    return format_as_markdown_table(rows, cur.description)`}
      />

      <h3>Step 5 — Response Synthesis</h3>

      <p>
        The agent synthesizes tool outputs into a structured markdown response
        following the FinOps persona guidelines:
      </p>

      <CodeBlock
        filename="Example Agent Response"
        language="markdown"
        code={`## 🔧 Vacuum Priority Analysis

Based on current cluster state, here are the tables requiring immediate vacuum attention:

### Tables by Urgency Score

| Table | Unsorted % | Est. Reclaimable | Last Vacuum |
|-------|-----------|------------------|-------------|
| public.orders | 42.3% | 18.4 GB | 14 days ago |
| analytics.events | 38.1% | 12.2 GB | 21 days ago |
| reporting.sessions | 27.9% | 8.7 GB | 9 days ago |

### 🎯 Recommended Actions

**Immediate (Today):**
1. \`VACUUM public.orders BOOST;\` — 42% unsorted, 18GB recoverable
   - Estimated duration: ~45 min
   - Scheduling recommendation: Weekday off-peak (2–5 AM UTC)

**This Week:**
2. \`VACUUM analytics.events;\` — 38% unsorted, 12GB recoverable`}
      />

      <h3>Step 6 — Response Delivery</h3>

      <p>
        The FastAPI handler returns the markdown string as JSON, which the web
        frontend renders using <code>react-markdown</code> with GitHub Flavored
        Markdown support.
      </p>

      <h2>Agent Decision Flow</h2>

      <CodeBlock
        filename="ReAct Loop (Reason + Act)"
        language="text"
        code={`User Prompt: "Which tables need vacuuming most urgently?"

[Reasoning]
  → Vacuum urgency depends on: unsorted %, reclaimable space, last vacuum date
  → I should call vacuum_stats() first for a ranked list

[Action]
  → Call: vacuum_stats()

[Observation]
  → Got top 5 tables with unsorted_pct, reclaimable_space_gb, last_vacuum_date

[Reasoning]
  → I have enough data to give a prioritized recommendation
  → I should also check if any have active vacuum jobs running

[Action]
  → Call: long_running_queries()
  → Filter for queries matching VACUUM pattern

[Observation]
  → No active vacuum jobs found

[Final Response]
  → Synthesize both results into actionable markdown response`}
      />

      <h2>Query Parameter Substitution</h2>

      <p>
        CID Athena queries use Python&apos;s <code>string.Template</code> for safe
        parameter substitution:
      </p>

      <CodeBlock
        filename="SQL Template Substitution"
        language="python"
        code={[
          "from string import Template",
          "",
          "# SQL template with ${variable} syntax (Python's string.Template format)",
          'sql_template = Template("""',
          "    SELECT line_item_usage_account_id,",
          "           SUM(line_item_blended_cost) AS total_cost",
          "    FROM ${cur2_database}.${cur2_table_name}",
          "    WHERE line_item_usage_start_date",
          "          BETWEEN DATE '${start_date}' AND DATE '${end_date}'",
          "    GROUP BY 1",
          '    ORDER BY 2 DESC',
          '""")',
          "",
          "# Safe substitution (unknown keys left as-is, no KeyError)",
          "params = {",
          "    'cur2_database': 'cid_cur',",
          "    'cur2_table_name': 'cur2',",
          "    'start_date': '2024-01-01',",
          "    'end_date': '2024-01-31',",
          "}",
          "final_sql = sql_template.safe_substitute(params)",
        ].join("\n")}
      />

      <h2>Error Handling</h2>

      <p>
        Each tool wraps its execution in try/except and returns a structured
        error string instead of raising, so the agent can handle failures
        gracefully:
      </p>

      <CodeBlock
        language="python"
        code={`def some_tool(param: str) -> str:
    try:
        conn = get_redshift_connection()
        # ... execute query
        return format_result(rows)
    except psycopg2.OperationalError as e:
        return f"❌ Database connection error: {str(e)}"
    except Exception as e:
        return f"❌ Unexpected error: {str(e)}"`}
      />
    </article>
  );
}
