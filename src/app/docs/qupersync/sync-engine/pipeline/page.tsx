import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";

export default function PipelinePage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">QuperSync</Badge>
        <Badge variant="secondary">Sync Engine</Badge>
      </div>

      <h1>Data Pipeline</h1>

      <p>
        The QuperSync data pipeline moves records from Amazon Redshift to PostgreSQL
        in six sequential steps. Each step has a clearly defined input, output, and
        failure mode. The pipeline is designed to be resumable — a failure at any
        step does not corrupt previously synced data.
      </p>

      <h2>Pipeline Steps</h2>

      <div className="not-prose my-6 space-y-4">

        <div className="rounded-lg border border-border bg-card p-5">
          <div className="flex items-center gap-3 mb-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">1</span>
            <h3 className="font-semibold text-foreground">Connection</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-2">
            <code>redshift-connector</code> establishes a connection to the Redshift
            cluster using credentials from environment variables. Connection parameters
            are loaded at job startup and pooled per sync job to avoid re-connecting
            on every batch.
          </p>
          <p className="text-xs font-mono text-muted-foreground">
            Env vars: REDSHIFT_HOST, REDSHIFT_DB, REDSHIFT_USER, REDSHIFT_PASSWORD, REDSHIFT_PORT
          </p>
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <div className="flex items-center gap-3 mb-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">2</span>
            <h3 className="font-semibold text-foreground">Extraction</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-2">
            The extraction query is executed on Redshift. For incremental syncs, the
            WHERE clause filters by the watermark column:
          </p>
          <p className="text-xs font-mono bg-muted rounded px-3 py-2">
            SELECT * FROM source_table WHERE updated_at &gt; &apos;2024-03-01 00:00:00&apos;
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Results are streamed in batches using <code>cursor.fetchmany(batch_size)</code>
            (default 1,000 rows per batch) to bound memory usage.
          </p>
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <div className="flex items-center gap-3 mb-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">3</span>
            <h3 className="font-semibold text-foreground">Type Mapping</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-2">
            Redshift column types are converted to Python-native types before
            entity creation:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-3 py-2 text-left font-medium">Redshift Type</th>
                  <th className="px-3 py-2 text-left font-medium">Python Type</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr><td className="px-3 py-2 font-mono">VARCHAR / TEXT</td><td className="px-3 py-2 font-mono">str</td></tr>
                <tr><td className="px-3 py-2 font-mono">INTEGER / BIGINT</td><td className="px-3 py-2 font-mono">int</td></tr>
                <tr><td className="px-3 py-2 font-mono">NUMERIC / DECIMAL</td><td className="px-3 py-2 font-mono">float</td></tr>
                <tr><td className="px-3 py-2 font-mono">BOOLEAN</td><td className="px-3 py-2 font-mono">bool</td></tr>
                <tr><td className="px-3 py-2 font-mono">TIMESTAMP / DATE</td><td className="px-3 py-2 font-mono">datetime</td></tr>
                <tr><td className="px-3 py-2 font-mono">NULL (any type)</td><td className="px-3 py-2 font-mono">None</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <div className="flex items-center gap-3 mb-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">4</span>
            <h3 className="font-semibold text-foreground">Entity Creation</h3>
          </div>
          <p className="text-sm text-muted-foreground">
            Each mapped row dict is passed to the domain Entity class constructor.
            The entity validates required fields (raises <code>ValidationError</code>{" "}
            for missing required columns) and applies business rules (NULL coercion,
            value normalization). Invalid rows are logged and skipped — they do not
            abort the batch.
          </p>
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <div className="flex items-center gap-3 mb-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">5</span>
            <h3 className="font-semibold text-foreground">Repository Upsert</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-2">
            The entity is passed to the PostgreSQL repository&apos;s{" "}
            <code>upsert_batch()</code> method, which generates and executes:
          </p>
          <p className="text-xs font-mono bg-muted rounded px-3 py-2">
            INSERT INTO target (pk, col1, col2) VALUES (%s, %s, %s), ...
            ON CONFLICT (pk) DO UPDATE SET col1 = EXCLUDED.col1, col2 = EXCLUDED.col2
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            The entire batch is wrapped in a single transaction. If any row in the
            batch fails, the whole batch is rolled back and retried.
          </p>
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <div className="flex items-center gap-3 mb-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">6</span>
            <h3 className="font-semibold text-foreground">Watermark Update</h3>
          </div>
          <p className="text-sm text-muted-foreground">
            After all batches complete successfully, the{" "}
            <code>WatermarkService</code> updates the <code>last_sync_time</code>{" "}
            in the <code>qupersync_state</code> table. The next scheduled sync run
            will use this value as the starting point for incremental extraction. If
            any batch failed, the watermark is NOT updated — the next run will
            re-process from the previous watermark.
          </p>
        </div>

      </div>

      <Callout type="info" title="Pipeline Resumability">
        The watermark is only advanced after a fully successful sync. If a run
        fails partway through, the next run starts from the same watermark — it
        will re-process some rows that were already synced, but the upsert pattern
        makes this harmless. No data is lost or duplicated.
      </Callout>
    </article>
  );
}
