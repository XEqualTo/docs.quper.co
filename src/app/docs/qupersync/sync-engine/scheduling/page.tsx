import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function SyncSchedulingPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">QuperSync</Badge>
        <Badge variant="secondary">Sync Engine</Badge>
      </div>

      <h1>Scheduling</h1>

      <p>
        QuperSync uses <strong>APScheduler</strong> with an{" "}
        <code>AsyncIOScheduler</code> backend to manage sync job timing. The
        scheduler runs in the same async event loop as the FastAPI server, so
        IO-bound sync operations (database queries) yield correctly and do not
        block API request handling.
      </p>

      <h2>Scheduler Configuration</h2>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Parameter</th>
              <th className="px-4 py-3 text-left font-medium">Value</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs">scheduler_type</td>
              <td className="px-4 py-3">AsyncIOScheduler</td>
              <td className="px-4 py-3">Non-blocking scheduler that integrates with Python asyncio event loop</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">default_interval</td>
              <td className="px-4 py-3">15 minutes (configurable)</td>
              <td className="px-4 py-3">Default sync frequency for all registered jobs</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">misfire_grace_time</td>
              <td className="px-4 py-3">60 seconds</td>
              <td className="px-4 py-3">If a job is overdue by more than 60 seconds, it is skipped for that cycle rather than running immediately</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">max_instances</td>
              <td className="px-4 py-3">1 per job</td>
              <td className="px-4 py-3">Prevents concurrent runs of the same sync job. If a run is still in progress when the next trigger fires, the new trigger is skipped.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">job_store</td>
              <td className="px-4 py-3">memory</td>
              <td className="px-4 py-3">Jobs are stored in memory only. They are re-registered on each server restart from the job definitions in code.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Scheduler Initialization</h2>

      <CodeBlock
        filename="scheduler/setup.py"
        language="python"
        code={`from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.interval import IntervalTrigger
from interface.scheduler.jobs import sync_cost_usage, sync_redshift_tables

scheduler = AsyncIOScheduler()

def setup_scheduler():
    scheduler.add_job(
        func=sync_cost_usage,
        trigger=IntervalTrigger(minutes=15),
        id="sync_cost_usage",
        name="Sync Cost Usage Records",
        max_instances=1,
        misfire_grace_time=60,
        replace_existing=True,
    )

    scheduler.add_job(
        func=sync_redshift_tables,
        trigger=IntervalTrigger(minutes=30),
        id="sync_redshift_tables",
        name="Sync Redshift Table Metadata",
        max_instances=1,
        misfire_grace_time=60,
        replace_existing=True,
    )

    scheduler.start()`}
      />

      <h2>Scheduler Management API</h2>

      <p>
        The interface layer exposes REST endpoints for runtime job management:
      </p>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Method</th>
              <th className="px-4 py-3 text-left font-medium">Endpoint</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-green-600 dark:text-green-400">GET</td>
              <td className="px-4 py-3 font-mono text-xs">/scheduler/jobs</td>
              <td className="px-4 py-3">List all registered jobs with their next scheduled run time and status</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-blue-600 dark:text-blue-400">POST</td>
              <td className="px-4 py-3 font-mono text-xs">/scheduler/jobs/{"{job_id}"}/pause</td>
              <td className="px-4 py-3">Pause a job — it will not run on its schedule until resumed</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-blue-600 dark:text-blue-400">POST</td>
              <td className="px-4 py-3 font-mono text-xs">/scheduler/jobs/{"{job_id}"}/resume</td>
              <td className="px-4 py-3">Resume a previously paused job</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs text-blue-600 dark:text-blue-400">POST</td>
              <td className="px-4 py-3 font-mono text-xs">/scheduler/jobs/{"{job_id}"}/trigger</td>
              <td className="px-4 py-3">Execute the job immediately, outside of its normal schedule (useful for manual syncs)</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Callout type="info" title="Async Event Loop">
        All scheduled jobs run in the same async event loop as the FastAPI server.
        IO-bound operations (Redshift queries, PostgreSQL upserts) use async-compatible
        drivers where available, or are wrapped with <code>asyncio.to_thread()</code>{" "}
        for synchronous drivers. This ensures database waits do not block API
        request handling.
      </Callout>

      <h2>Job State Persistence</h2>

      <p>
        Job state (last run time, next run time, paused/active status) is stored
        in memory only — it is lost on server restart. The sync watermark (which
        determines how far back to sync from) is persisted in the PostgreSQL{" "}
        <code>qupersync_state</code> table and survives restarts. This means
        after a restart, jobs pick up from where they left off based on the
        watermark, not from the beginning of time.
      </p>
    </article>
  );
}
