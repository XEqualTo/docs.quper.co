import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";

export default function SyncEnginePage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">QuperSync</Badge>
        <Badge variant="secondary">Sync Engine</Badge>
      </div>

      <h1>Sync Engine</h1>

      <p>
        The QuperSync sync engine orchestrates data movement from Amazon Redshift
        to PostgreSQL in three phases: Extract, Transform, and Load. The engine is
        designed to be idempotent — re-running a sync after a failure produces
        the same result without duplicating data.
      </p>

      <h2>Three-Phase Architecture</h2>

      <h3>Phase 1 — Extract</h3>

      <p>
        Data is extracted from Redshift using the <code>redshift-connector</code>{" "}
        Python driver (ODBC-based). The extraction query is configurable per sync
        job:
      </p>

      <ul>
        <li>
          <strong>Full extraction</strong>: <code>SELECT * FROM source_table</code>{" "}
          — fetches all rows. Used for initial loads or tables where incremental
          sync is not supported.
        </li>
        <li>
          <strong>Incremental extraction</strong>: Adds a WHERE clause filtering
          by a watermark column (typically <code>updated_at</code> or{" "}
          <code>created_at</code>): <code>WHERE updated_at &gt; last_sync_time</code>.
          Only new or modified rows are fetched.
        </li>
      </ul>

      <p>
        Results are fetched in batches using <code>cursor.fetchmany(batch_size)</code>{" "}
        rather than loading all rows into memory at once. This bounds memory usage
        regardless of table size.
      </p>

      <h3>Phase 2 — Transform</h3>

      <p>
        Each row dict from Redshift is mapped to a domain Entity object. The
        transformation layer handles:
      </p>

      <ul>
        <li>
          <strong>Type mapping</strong>: Redshift types are converted to Python
          native types (VARCHAR → str, NUMERIC → float, TIMESTAMP → datetime, etc.)
        </li>
        <li>
          <strong>NULL coercion</strong>: NULL values from Redshift are preserved
          as Python <code>None</code> and propagated to PostgreSQL as SQL NULL
        </li>
        <li>
          <strong>Business rules</strong>: Entity constructors validate required
          fields and apply any business-specific transformations (e.g., currency
          normalization, date truncation)
        </li>
      </ul>

      <h3>Phase 3 — Load</h3>

      <p>
        Entities are written to PostgreSQL using an upsert pattern:
      </p>

      <div className="not-prose my-4 rounded-lg border border-border bg-muted/30 px-6 py-4 font-mono text-sm">
        INSERT INTO target_table (col1, col2, ...) VALUES (%s, %s, ...)
        ON CONFLICT (primary_key) DO UPDATE SET col1 = EXCLUDED.col1, col2 = EXCLUDED.col2, ...
      </div>

      <p>
        This is idempotent: running the same load twice produces one row in the
        target table, not two. If the row already exists, it is updated with the
        latest values.
      </p>

      <h2>Performance Configuration</h2>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Parameter</th>
              <th className="px-4 py-3 text-left font-medium">Default</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs">batch_size</td>
              <td className="px-4 py-3">1,000 rows</td>
              <td className="px-4 py-3">Number of rows fetched from Redshift and inserted to PostgreSQL per batch</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">commit_per_batch</td>
              <td className="px-4 py-3">true</td>
              <td className="px-4 py-3">Each batch is committed as its own transaction. Failed batches roll back without affecting previously committed batches.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">max_retries</td>
              <td className="px-4 py-3">3</td>
              <td className="px-4 py-3">Number of retry attempts for a failed batch before marking the sync job as failed</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Error Handling</h2>

      <p>
        Errors during a batch do not abort the entire sync. The engine:
      </p>

      <ol>
        <li>Rolls back the failed batch transaction</li>
        <li>Logs the error with the batch offset</li>
        <li>Retries up to <code>max_retries</code> times with exponential backoff</li>
        <li>
          If all retries fail, records the failure in the <code>qupersync_state</code>{" "}
          table and advances to the next batch
        </li>
        <li>
          The watermark is only updated after a fully successful sync — a partial
          failure will re-process failed rows on the next scheduled run
        </li>
      </ol>

      <Callout type="info" title="Idempotency Guarantee">
        Because the load phase uses <code>ON CONFLICT DO UPDATE</code>, re-running
        a sync after a partial failure is always safe. Previously-synced rows will
        be updated (no-op if unchanged), and only the failed rows will be newly
        inserted. There is no risk of duplicate data in the target PostgreSQL tables.
      </Callout>
    </article>
  );
}
