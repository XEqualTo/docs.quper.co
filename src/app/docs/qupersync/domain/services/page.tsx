import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function DomainServicesPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">QuperSync</Badge>
        <Badge variant="secondary">Domain Layer</Badge>
      </div>

      <h1>Domain Services</h1>

      <p>
        Domain services coordinate entities and repositories to implement the core
        sync workflows. They contain business logic that doesn&apos;t belong to a
        single entity — orchestration, decision making, and cross-entity validation.
        Domain services never import from the infrastructure layer; they work
        exclusively with abstract repository interfaces.
      </p>

      <h2>SyncService</h2>

      <p>
        <code>SyncService</code> is the primary orchestrator of the
        Extract-Transform-Load cycle for a single sync job.
      </p>

      <CodeBlock
        filename="domain/services/sync_service.py"
        language="python"
        code={`from dataclasses import dataclass
from domain.repositories.source import RedshiftSourceRepository
from domain.repositories.target import CostUsageRepository

@dataclass
class SyncResult:
    rows_extracted: int
    rows_upserted: int
    errors: int
    success: bool

class SyncService:
    def __init__(
        self,
        source: RedshiftSourceRepository,
        target: CostUsageRepository,
    ):
        self.source = source
        self.target = target

    async def run_incremental_sync(
        self, table_name: str, watermark_column: str
    ) -> SyncResult:
        last_sync = await self.target.get_last_sync_time(table_name)

        extracted = 0
        upserted = 0
        errors = 0

        for batch in self.source.extract_incremental(
            table_name, watermark_column, last_sync, batch_size=1000
        ):
            try:
                entities = [CostUsageRecord.from_dict(row) for row in batch]
                count = await self.target.upsert_batch(entities)
                extracted += len(batch)
                upserted += count
            except Exception as e:
                errors += 1
                # Log and continue to next batch

        if errors == 0:
            await self.target.update_sync_watermark(table_name, now())

        return SyncResult(extracted, upserted, errors, errors == 0)`}
      />

      <h2>WatermarkService</h2>

      <p>
        <code>WatermarkService</code> manages incremental sync state — it
        determines whether the next sync run should be full or incremental, and
        tracks the high-water mark for each table.
      </p>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Decision</th>
              <th className="px-4 py-3 text-left font-medium">Condition</th>
              <th className="px-4 py-3 text-left font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-semibold">Full sync</td>
              <td className="px-4 py-3">No watermark exists in <code>qupersync_state</code> for this table</td>
              <td className="px-4 py-3">Run full extraction (no WHERE clause)</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-semibold">Full sync</td>
              <td className="px-4 py-3">More than 24 hours since the last full sync</td>
              <td className="px-4 py-3">Run full extraction to catch any backfills or corrections in the source</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-semibold">Incremental sync</td>
              <td className="px-4 py-3">Watermark exists and was updated less than 24 hours ago</td>
              <td className="px-4 py-3">Run incremental extraction filtered by watermark</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>ValidationService</h2>

      <p>
        <code>ValidationService</code> runs pre-flight checks before a sync job
        begins. This catches configuration errors early before any data is moved.
      </p>

      <CodeBlock
        filename="domain/services/validation.py"
        language="python"
        code={`@dataclass
class ValidationResult:
    passed: bool
    checks: list[dict]  # [{name, passed, message}]

class ValidationService:
    async def validate_sync_config(
        self,
        source: RedshiftSourceRepository,
        target: CostUsageRepository,
        table_name: str,
    ) -> ValidationResult:
        checks = []

        # Check 1: Source table exists
        exists = await source.table_exists(table_name)
        checks.append({
            "name": "source_table_exists",
            "passed": exists,
            "message": f"Table {table_name} {'found' if exists else 'NOT FOUND'} in Redshift"
        })

        # Check 2: Watermark column exists
        # Check 3: Target schema matches source schema
        # Check 4: Required columns present in source
        # ... additional checks

        return ValidationResult(
            passed=all(c["passed"] for c in checks),
            checks=checks
        )`}
      />

      <h2>Sync Statistics Tracking</h2>

      <p>
        Each <code>SyncResult</code> returned by <code>SyncService</code> includes:
      </p>

      <ul>
        <li><strong>rows_extracted</strong> — Total rows read from Redshift across all batches</li>
        <li><strong>rows_upserted</strong> — Total rows successfully written to PostgreSQL</li>
        <li><strong>errors</strong> — Number of batches that failed (after retries)</li>
        <li><strong>success</strong> — True only if errors == 0 (watermark is updated)</li>
      </ul>

      <p>
        Sync results are logged to the application log and accessible via the
        <code>GET /scheduler/jobs</code> API endpoint for the most recent run.
      </p>

      <Callout type="info" title="Testability by Design">
        Domain services never import from the infrastructure layer directly — they
        only work with abstract repository interfaces. This means they can be
        tested with simple mock repositories that implement the abstract interface
        using in-memory dictionaries or lists, without any Redshift or PostgreSQL
        connections. The full sync workflow can be validated in milliseconds in a
        unit test.
      </Callout>
    </article>
  );
}
