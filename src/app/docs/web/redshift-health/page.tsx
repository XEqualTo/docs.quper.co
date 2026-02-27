import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function RedshiftHealthPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Web</Badge>
        <Badge variant="secondary">Redshift</Badge>
        <Badge variant="secondary">Monitoring</Badge>
      </div>

      <h1>Redshift Health Monitoring</h1>

      <p>
        The Redshift Health module provides a comprehensive view of Amazon
        Redshift cluster performance, storage health, query execution, and
        historical trends. Data is sourced from Redshift system views (
        <code>stv_*</code>, <code>svv_*</code>, <code>sys_*</code>,{" "}
        <code>stl_*</code>) via the QuperSync service.
      </p>

      <p>
        Route prefix: <code>/redshift-health</code>
      </p>

      <h2>Module Structure</h2>

      <CodeBlock
        filename="Route Tree"
        language="text"
        code={`/redshift-health
├── /                          → Cluster Overview
├── /table-analysis
│   ├── /node-details          → Hardware & node specs
│   ├── /table-info            → Table metadata & statistics
│   └── /table-alerts          → Table-level alert events
├── /query-analysis
│   ├── /top-50-runtime        → Longest running queries
│   ├── /query-spill           → Memory spill detection
│   ├── /disk-spill            → Disk I/O spill metrics
│   └── /query-time            → Query execution breakdown
├── /alerts
│   ├── /create                → Alert rule creation
│   ├── /logs                  → Historical alert records
│   └── /config                → Alert settings
├── /live-health
│   └── /longest-running       → Real-time query monitoring
└── /observe
    ├── /vacuum-stats          → Vacuum reclaim analysis
    ├── /volume-stats          → Storage volume analysis
    ├── /sort-key-encoding     → Column optimization details
    ├── /freshness-stats       → Data freshness metrics
    └── /reclaimed-space       → Space reclamation opportunities`}
      />

      <h2>Cluster Overview</h2>

      <p>
        The main entry point shows a health summary across all clusters
        associated with the active tenant. It surfaces:
      </p>

      <ul>
        <li>
          <strong>Node count & type</strong> — Total nodes, node type (RA3,
          DC2, DS2, DC1), and Serverless indicator
        </li>
        <li>
          <strong>Storage utilization</strong> — Used vs. total storage with
          percentage gauge charts
        </li>
        <li>
          <strong>Active queries</strong> — Count of currently executing
          queries from <code>stv_wlm_query_state</code>
        </li>
        <li>
          <strong>WLM queue depth</strong> — Queued vs. executing query counts
          per queue
        </li>
        <li>
          <strong>Recent alerts</strong> — Last 5 alert events from{" "}
          <code>quper.alert_logs</code>
        </li>
      </ul>

      <h2>Table Analysis</h2>

      <h3>Node Details</h3>

      <p>
        Displays hardware specifications for each cluster node. Node type is
        determined by matching storage capacity values from{" "}
        <code>stv_node_storage_capacity</code> against known capacity thresholds:
      </p>

      <CodeBlock
        filename="Node Type Detection Logic"
        language="sql"
        code={`-- From tools.py node_details() query
CASE
  WHEN capacity = 190633 AND NOT is_nvme THEN 'dc1.large'     -- 176 GB SSD
  WHEN capacity = 380319              THEN 'dc1.8xlarge'       -- 352 GB SSD
  WHEN capacity = 190633 AND is_nvme  THEN 'dc2.large'        -- 160 GB NVMe
  WHEN capacity = 760956              THEN 'dc2.8xlarge'       -- 640 GB NVMe
  WHEN capacity = 952455 AND part_count = 1 THEN 'ra3.xlplus' -- 32 TB Managed
  WHEN capacity = 3339176 AND part_count = 1 THEN 'ra3.4xlarge'
  WHEN capacity = 3339176 AND part_count = 4 THEN 'ra3.16xlarge'
END AS node_type`}
      />

      <p>
        Additional node metrics include: slice count, NVMe availability, storage
        used (GB), and storage capacity (GB). Storage utilization is computed as:
      </p>

      <CodeBlock
        language="sql"
        code={`storage_utilization_pct = (1.0 * used / capacity) * 100
-- Normalized to NUMERIC(8,4) for precision`}
      />

      <h3>Table Info</h3>

      <p>
        A comprehensive metadata view that joins 10+ Redshift system tables into
        a single DataTable. Key columns include:
      </p>

      <div className="not-prose overflow-x-auto my-4">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="text-left p-3 font-semibold border-b border-border">
                Column
              </th>
              <th className="text-left p-3 font-semibold border-b border-border">
                Source
              </th>
              <th className="text-left p-3 font-semibold border-b border-border">
                Description
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              ["table_name", "svv_table_info", "Fully qualified table name"],
              ["tbl_rows", "svv_table_info", "Estimated visible row count"],
              [
                "unsorted_pct",
                "svv_table_info",
                "% rows not in sort key order",
              ],
              ["pct_skew_across_slices", "svv_table_info", "Data skew %"],
              ["sort_key1", "svv_table_info", "Primary sort key column"],
              [
                "diststyle",
                "svv_table_info",
                "EVEN / KEY / ALL / AUTO",
              ],
              ["vacuum_status", "stl_vacuum", "Last vacuum operation type"],
              ["last_vacuum_time", "stl_vacuum", "Timestamp of last vacuum"],
              [
                "pct_rows_marked_for_deletion",
                "Computed",
                "Ghost row percentage",
              ],
              [
                "alert_flags",
                "stl_alert_event_log",
                "Bitmask of active alert types",
              ],
            ].map(([col, src, desc]) => (
              <tr key={col} className="border-b border-border">
                <td className="p-3 font-mono text-xs text-primary">{col}</td>
                <td className="p-3 text-xs text-muted-foreground">{src}</td>
                <td className="p-3 text-sm text-muted-foreground">{desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p>
        The <strong>ghost row percentage</strong> is computed as:
      </p>

      <CodeBlock
        language="sql"
        code={`pct_rows_marked_for_deletion =
  (tbl_rows - estimated_visible_rows) / NVL(tbl_rows, 1) * 100`}
      />

      <h3>Table Alerts</h3>

      <p>
        Shows alert events from the past 7 days sourced from{" "}
        <code>stl_alert_event_log</code>. Alert types are encoded as a bitmask
        and decoded using bitwise AND operations:
      </p>

      <CodeBlock
        filename="Alert Bitmask Decoding"
        language="sql"
        code={`-- Each bit represents a distinct alert category
event & 1  = 1  → 'Sortkey'    -- Poor sort key usage
event & 2  = 2  → 'Deletes'    -- High delete rows
event & 4  = 4  → 'NL'         -- Nested loop join detected
event & 8  = 8  → 'Dist'       -- Distribution mismatch
event & 16 = 16 → 'Broadcast'  -- Large broadcast operation
event & 32 = 32 → 'Stats'      -- Statistics out of date

-- Decoded string:
DECODE(event & 1, 1, 'Sortkey ', '') ||
DECODE(event & 2, 2, 'Deletes ', '') ||
...`}
      />

      <h2>Query Analysis</h2>

      <h3>Top 50 Queries by Runtime</h3>

      <p>
        Aggregates query execution data from the past 7 days using MD5-based
        query fingerprinting to group similar queries:
      </p>

      <CodeBlock
        filename="Query Aggregation Pattern"
        language="sql"
        code={`SELECT
  MD5(normalized_query_text) AS query_hash,
  MAX(query_id)              AS sample_query_id,
  COUNT(*)                   AS execution_count,
  AVG(runtime_minutes)       AS avg_runtime_min,
  MAX(runtime_minutes)       AS max_runtime_min,
  SUM(total_compile_time)    AS total_compile_ms
FROM sys_query_history
WHERE start_date >= CURRENT_DATE - 7
  AND status = 'success'
GROUP BY query_hash
ORDER BY avg_runtime_min DESC
LIMIT 50`}
      />

      <p>
        Time is stored in microseconds in <code>sys_query_history</code> and
        converted:
      </p>

      <CodeBlock
        language="sql"
        code={`runtime_minutes = execution_time / 1e6 / 60`}
      />

      <h3>Query Spill Detection</h3>

      <p>
        Identifies queries that exceeded in-memory buffers and spilled to
        managed storage. Spill metrics come from <code>sys_query_detail</code>:
      </p>

      <CodeBlock
        language="sql"
        code={`-- Spill size calculation
blocks_spilled_gb = (spilled_block_count * 8.0) / (1024 * 1024)
-- Each Redshift block = 8 KB
-- Formula: blocks × 8 KB / 1,048,576 = GB`}
      />

      <Callout type="warning" title="Performance Impact">
        Queries with high spill rates indicate insufficient WLM memory
        allocation. Consider increasing the memory percentage for the affected
        query queue or optimizing the query to reduce intermediate result sizes.
      </Callout>

      <h3>Queue Time Analysis</h3>

      <p>
        Filters <code>sys_query_history</code> for queries where{" "}
        <code>queue_time &gt; 0</code> to identify workloads experiencing WLM
        contention. The view shows:
      </p>

      <ul>
        <li>Queue name (WLM service class)</li>
        <li>Queue wait time in seconds</li>
        <li>Execution time vs. queue time ratio</li>
        <li>User/application that submitted the query</li>
      </ul>

      <h2>Live Health Monitoring</h2>

      <p>
        Real-time view of currently executing queries using{" "}
        <code>stv_wlm_query_state</code>. Filters for queries with{" "}
        <code>exec_time &gt; 300</code> seconds (5 minutes). Updates on page
        refresh.
      </p>

      <h2>Observe</h2>

      <h3>Vacuum Stats</h3>

      <p>
        Tracks vacuum history and reclaimable space. The top 5 tables by
        unsorted percentage are surfaced to guide vacuum prioritization:
      </p>

      <CodeBlock
        language="sql"
        code={`-- Reclaimable space estimation
reclaimed_space_gb = impacted_blocks / 1024.0
-- Each impacted block = 1 MB in Redshift

-- Estimated deleted row size
estimated_deleted_size_gb =
  estimated_deleted_rows * 4 / 1024.0 / 1024.0
-- Assumes average 4 bytes per deleted row`}
      />

      <h3>Volume Stats</h3>

      <p>
        DML volume analysis using a CTE chain that joins{" "}
        <code>stl_insert</code>, <code>stl_delete</code>, and table statistics
        to compute net row changes since the last ANALYZE:
      </p>

      <CodeBlock
        filename="Volume Stats CTE Pattern"
        language="sql"
        code={`WITH last_analyze AS (
  SELECT table_id, MAX(endtime) AS analyzed_at
  FROM stl_analyze GROUP BY table_id
),
dml_since_analyze AS (
  SELECT tbl,
    SUM(inserted_rows) AS inserts,
    SUM(deleted_rows)  AS deletes
  FROM (
    SELECT tbl, rows AS inserted_rows, 0 AS deleted_rows
    FROM stl_insert WHERE starttime > (SELECT analyzed_at FROM last_analyze ...)
    UNION ALL
    SELECT tbl, 0, rows FROM stl_delete WHERE ...
  )
  GROUP BY tbl
)
SELECT
  t.name,
  d.inserts,
  d.deletes,
  d.inserts - d.deletes AS net_change
FROM svv_table_info t
JOIN dml_since_analyze d ON t.table_id = d.tbl`}
      />

      <h3>Sort Key & Encoding Details</h3>

      <p>
        Joins <code>svv_table_info</code>, <code>pg_attribute</code>, and{" "}
        <code>svv_columns</code> to show column-level encoding and sort key
        configuration for optimization guidance.
      </p>

      <h3>Freshness Stats</h3>

      <p>
        Tracks the last ANALYZE timestamp per table by joining{" "}
        <code>svv_table_info</code> with <code>stl_analyze</code>. Tables not
        analyzed in the past 7 days are flagged as stale.
      </p>
    </article>
  );
}
