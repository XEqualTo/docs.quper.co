import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

const tools = [
  {
    name: "run_sql(query)",
    category: "General",
    source: "Direct Redshift",
    description: "Execute arbitrary read-only SQL directly on Redshift. Used by the agent for ad-hoc queries not covered by other tools.",
  },
  {
    name: "alert_logs()",
    category: "Monitoring",
    source: "quper.alert_logs",
    description: "Returns the 5 most recent entries from the Quper alert log table. Shows which alerts have fired recently.",
  },
  {
    name: "application_names()",
    category: "General",
    source: "quper.applications",
    description: "Lists all registered application names for the cluster, used to filter query analysis by application.",
  },
  {
    name: "column_stats()",
    category: "Storage",
    source: "quper.column_stats",
    description: "Returns column-level statistics including NULL percentage, distinct value count, and data type distribution.",
  },
  {
    name: "daily_app_average()",
    category: "Performance",
    source: "sys_query_history + sys_connection_log",
    description: "Computes the daily average query execution time per application using a 7-day rolling window with a JOIN between query history and connection logs.",
  },
  {
    name: "freshness_stats()",
    category: "Health",
    source: "svv_table_info + stl_analyze",
    description: "Shows the last ANALYZE timestamp per table. Flags tables not analyzed in >7 days as stale.",
  },
  {
    name: "long_running_queries()",
    category: "Performance",
    source: "stv_wlm_query_state",
    description: "Returns currently executing queries with exec_time > 300 seconds (5 minutes). Includes WLM queue, user, and query text.",
  },
  {
    name: "node_details()",
    category: "Infrastructure",
    source: "stv_slices + stv_node_storage_capacity",
    description: "Cluster node hardware specifications. Node type is determined by matching storage capacity against known capacity thresholds for DC1, DC2, DS2, and RA3 nodes.",
  },
  {
    name: "query_spill()",
    category: "Performance",
    source: "sys_query_detail",
    description: "Top 10 queries by disk spill volume. Spill size is computed as: (spilled_block_count × 8.0) / (1024 × 1024) GB.",
  },
  {
    name: "queue_time_query()",
    category: "Performance",
    source: "sys_query_history",
    description: "Queries where queue_time > 0, indicating WLM contention. Shows queue wait time vs. execution time for each query.",
  },
  {
    name: "table_storage_summary()",
    category: "Storage",
    source: "svv_table_info + stl_vacuum",
    description: "Large table storage analysis. Only returns tables with >1M rows. Shows size, distribution skew, and vacuum history.",
  },
  {
    name: "reclaimed_space()",
    category: "Storage",
    source: "stl_vacuum",
    description: "Top 5 tables by reclaimable space post-vacuum. Formula: reclaimable_gb = impacted_blocks / 1024.0 (each block = 1 MB).",
  },
  {
    name: "sort_key_and_encoding_details()",
    category: "Optimization",
    source: "svv_table_info + pg_attribute + svv_columns",
    description: "Column-level encoding and sort key details for all tables. Used to identify compression opportunities and sort key effectiveness.",
  },
  {
    name: "table_scan_stats()",
    category: "Performance",
    source: "quper.table_scan_stats",
    description: "Table scan frequency and size statistics from the Quper-maintained stats table.",
  },
  {
    name: "table_alerts()",
    category: "Monitoring",
    source: "stl_alert_event_log",
    description: "Alert events from the past 7 days per table. Alert types encoded as bitmask (Sortkey=1, Deletes=2, NL=4, Dist=8, Broadcast=16, Stats=32).",
  },
  {
    name: "table_info()",
    category: "Metadata",
    source: "10+ system views",
    description: "Comprehensive table metadata joining svv_table_info, stl_vacuum, stl_alert_event_log, pg_attribute, and more. The most data-rich tool in the suite.",
  },
  {
    name: "top_50_queries_by_runtime()",
    category: "Performance",
    source: "stl_query (7-day window)",
    description: "Queries aggregated by MD5 fingerprint, ordered by average runtime. Shows execution count, avg/max runtime, and compile overhead.",
  },
  {
    name: "top_50_queries_by_diskspill()",
    category: "Performance",
    source: "stl_query (7-day window)",
    description: "Same as top_50_queries_by_runtime but ordered by total disk spill volume instead of runtime.",
  },
  {
    name: "vacuum_stats()",
    category: "Maintenance",
    source: "svv_table_info + stl_vacuum",
    description: "Top 5 tables by unsorted_pct. Includes reclaimable space estimate and last vacuum date for vacuum prioritization.",
  },
  {
    name: "volume_stats()",
    category: "Storage",
    source: "CTE: stl_insert + stl_delete + table stats",
    description: "DML volume since last ANALYZE per table using a CTE chain. Shows inserts, deletes, and net row change to guide ANALYZE scheduling.",
  },
  {
    name: "book_qa(query)",
    category: "RAG",
    source: "Milvus Vector DB",
    description: "Semantic search over AWS Redshift documentation (Developer Guide + Management Guide). Returns relevant text chunks for the query.",
  },
];

const categories = [...new Set(tools.map(t => t.category))];

export default function RedshiftToolsPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">MCP</Badge>
        <Badge variant="secondary">Redshift Tools</Badge>
        <Badge variant="secondary">19 Tools</Badge>
      </div>

      <h1>Redshift Performance Tools</h1>

      <p>
        The MCP server exposes 19 specialized tools for querying Amazon Redshift
        system tables and views. These tools are called by the LangChain agent
        to gather performance data, storage metrics, and query analysis.
      </p>

      <Callout type="note" title="Connection">
        All Redshift tools use a <code>psycopg2</code> connection (synchronous)
        wrapped in <code>anyio.to_thread.run_sync()</code> to avoid blocking
        the async FastAPI event loop.
      </Callout>

      <h2>Mathematical Foundations</h2>

      <h3>Storage Calculations</h3>

      <CodeBlock
        filename="Storage Math"
        language="python"
        code={`# Block to GB conversion (Redshift blocks = 8 KB each)
spill_gb = (spilled_block_count * 8.0) / (1024 * 1024)

# Vacuum reclaimable space (each impacted_block = 1 MB)
reclaimable_gb = impacted_blocks / 1024.0

# Storage utilization percentage
storage_pct = (1.0 * used_mb / capacity_mb) * 100

# Estimated deleted row size
deleted_size_gb = (est_deleted_rows * 4) / 1024.0 / 1024.0
# Assumes 4 bytes average per deleted row`}
      />

      <h3>Ghost Row Percentage</h3>

      <CodeBlock
        filename="Ghost Row Formula"
        language="sql"
        code={`-- Ghost rows = rows marked for deletion but not yet vacuumed
pct_rows_marked_for_deletion =
  (tbl_rows - estimated_visible_rows)
  / NVL(tbl_rows, 1) * 100
-- NVL prevents division by zero on empty tables`}
      />

      <h3>Node Type Detection</h3>

      <CodeBlock
        filename="Node Type Detection Logic"
        language="sql"
        code={`CASE
  WHEN capacity = 190633 AND NOT is_nvme THEN 'dc1.large'
      -- 176 GB traditional SSD
  WHEN capacity = 380319              THEN 'dc1.8xlarge'
      -- 352 GB traditional SSD
  WHEN capacity = 190633 AND is_nvme  THEN 'dc2.large'
      -- 160 GB NVMe SSD
  WHEN capacity = 760956              THEN 'dc2.8xlarge'
      -- 640 GB NVMe SSD
  WHEN capacity = 726296              THEN 'dc2.8xlarge'
      -- Alternative dc2.8xlarge config
  WHEN capacity = 952455 AND part_count = 1 THEN 'ra3.xlplus'
      -- 32 TB managed storage
  WHEN capacity = 3339176 AND part_count = 1 THEN 'ra3.4xlarge'
      -- 128 TB managed storage
  WHEN capacity = 3339176 AND part_count = 4 THEN 'ra3.16xlarge'
      -- 128 TB per node, 4 partitions
END AS node_type`}
      />

      <h3>Alert Event Bitmask</h3>

      <CodeBlock
        filename="Alert Bitmask Encoding"
        language="sql"
        code={`-- Each bit position encodes a distinct alert type
-- Event integer stores multiple simultaneous alerts compactly

DECODE(event & 1,  1, 'Sortkey ',   '') ||  -- Bit 0: Sort key issue
DECODE(event & 2,  2, 'Deletes ',   '') ||  -- Bit 1: High delete rows
DECODE(event & 4,  4, 'NL ',        '') ||  -- Bit 2: Nested loop join
DECODE(event & 8,  8, 'Dist ',      '') ||  -- Bit 3: Distribution mismatch
DECODE(event & 16, 16,'Broadcast ', '') ||  -- Bit 4: Large broadcast
DECODE(event & 32, 32,'Stats',      '')     -- Bit 5: Stale statistics

-- Example: event=37 (binary 100101)
-- = Sortkey (1) + Deletes (4) + Stats (32) = 'Sortkey Deletes Stats'`}
      />

      <h2>Tool Reference</h2>

      {categories.map((category) => (
        <div key={category}>
          <h3>{category}</h3>
          <div className="not-prose space-y-2 my-3">
            {tools.filter(t => t.category === category).map((tool) => (
              <div key={tool.name} className="p-4 rounded-lg border border-border bg-card">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <code className="text-sm text-primary font-mono">{tool.name}</code>
                  <span className="text-xs bg-muted px-2 py-0.5 rounded text-muted-foreground border border-border flex-shrink-0">
                    {tool.source}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">{tool.description}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </article>
  );
}
