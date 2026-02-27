import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

function MethodBadge({ method }: { method: string }) {
  const colors: Record<string, string> = {
    GET: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    POST: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
    DELETE: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-bold border ${colors[method] ?? ""}`}>
      {method}
    </span>
  );
}

function Endpoint({
  method,
  path,
  description,
}: {
  method: string;
  path: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg border border-border bg-card my-2">
      <MethodBadge method={method} />
      <div>
        <code className="text-sm text-foreground">{path}</code>
        <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
      </div>
    </div>
  );
}

export default function QuperSyncApiPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">QuperSync</Badge>
        <Badge variant="secondary">API Endpoints</Badge>
        <Badge variant="secondary">FastAPI</Badge>
      </div>

      <h1>QuperSync API Endpoints</h1>

      <p>
        QuperSync exposes a REST API for managing sync jobs, triggering on-demand
        syncs, and inspecting sync history. The API is implemented with FastAPI
        and runs on the same process as the scheduler.
      </p>

      <h2>Sync Management</h2>

      <div className="not-prose">
        <Endpoint method="GET" path="/api/v1/sync/status" description="Get the current status of all registered sync jobs including last run time, next scheduled run, and row counts" />
        <Endpoint method="POST" path="/api/v1/sync/trigger" description="Trigger an immediate on-demand sync for a specific job or all jobs" />
        <Endpoint method="GET" path="/api/v1/sync/jobs" description="List all registered sync jobs with their configurations and schedule intervals" />
        <Endpoint method="POST" path="/api/v1/sync/jobs/{job_id}/pause" description="Pause a specific sync job (APScheduler pause)" />
        <Endpoint method="POST" path="/api/v1/sync/jobs/{job_id}/resume" description="Resume a paused sync job" />
      </div>

      <h2>Sync History</h2>

      <div className="not-prose">
        <Endpoint method="GET" path="/api/v1/sync/history" description="List sync log entries with optional filtering by job, date range, and status" />
        <Endpoint method="GET" path="/api/v1/sync/history/{log_id}" description="Get detailed information about a specific sync run including error details" />
        <Endpoint method="DELETE" path="/api/v1/sync/history" description="Purge sync history older than a specified number of days" />
      </div>

      <h2>Health & Monitoring</h2>

      <div className="not-prose">
        <Endpoint method="GET" path="/health" description="Service health check — verifies both Redshift and PostgreSQL connectivity" />
        <Endpoint method="GET" path="/metrics" description="Prometheus-format metrics for sync job duration, row counts, and error rates" />
      </div>

      <h2>Trigger On-Demand Sync</h2>

      <CodeBlock
        filename="POST /api/v1/sync/trigger"
        language="json"
        code={`// Request — trigger all jobs
{}

// Request — trigger specific job
{
  "job_id": "table_stats_sync"
}

// Response
{
  "success": true,
  "triggered_jobs": ["table_stats_sync"],
  "message": "Sync triggered successfully"
}`}
      />

      <h2>Sync Status Response</h2>

      <CodeBlock
        filename="GET /api/v1/sync/status"
        language="json"
        code={`{
  "status": "running",
  "scheduler_timezone": "US/Pacific",
  "jobs": [
    {
      "job_id": "table_stats_sync",
      "name": "Table Statistics Sync",
      "status": "active",
      "last_run": "2024-01-15T10:00:04.231Z",
      "next_run": "2024-01-15T10:05:00.000Z",
      "interval_seconds": 300,
      "last_result": {
        "rows_extracted": 1247,
        "rows_upserted": 1247,
        "duration_ms": 4231,
        "status": "success"
      }
    },
    {
      "job_id": "query_history_sync",
      "name": "Query History Sync (7d)",
      "status": "active",
      "last_run": "2024-01-15T10:00:12.891Z",
      "next_run": "2024-01-15T10:05:00.000Z",
      "interval_seconds": 300,
      "last_result": {
        "rows_extracted": 8432,
        "rows_upserted": 8432,
        "duration_ms": 12891,
        "status": "success"
      }
    }
  ]
}`}
      />

      <h2>Server-Sent Events for Real-Time Updates</h2>

      <p>
        QuperSync uses <code>sse-starlette</code> to stream sync progress
        events in real-time:
      </p>

      <CodeBlock
        filename="GET /api/v1/sync/stream"
        language="python"
        code={`from sse_starlette.sse import EventSourceResponse

@router.get("/sync/stream")
async def sync_event_stream(request: Request):
    async def event_generator():
        while True:
            if await request.is_disconnected():
                break
            # Emit sync status update every 5 seconds
            status = await get_sync_status()
            yield {
                "event": "sync_update",
                "data": json.dumps(status)
            }
            await asyncio.sleep(5)

    return EventSourceResponse(event_generator())`}
      />

      <Callout type="info" title="Web UI Integration">
        The web dashboard uses Server-Sent Events to display real-time sync
        status indicators without polling. The connection is established when
        the admin views the QuperSync status page.
      </Callout>
    </article>
  );
}
