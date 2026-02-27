import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

function MethodBadge({ method }: { method: string }) {
  const colors: Record<string, string> = {
    GET: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    POST: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
    PUT: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20",
    PATCH: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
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

export default function EscalationPoliciesPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">API</Badge>
        <Badge variant="secondary">Escalation</Badge>
      </div>

      <h1>Escalation Policies</h1>

      <p>
        Escalation policies define a multi-stage notification workflow. When an
        alert fires and is not acknowledged within a configurable delay, the
        next stage is triggered. This ensures critical incidents reach the right
        people.
      </p>

      <h2>Endpoints</h2>

      <div className="not-prose">
        <Endpoint method="GET" path="/api/v1/escalation-policies" description="List all escalation policies for the tenant" />
        <Endpoint method="POST" path="/api/v1/escalation-policies" description="Create a new escalation policy" />
        <Endpoint method="GET" path="/api/v1/escalation-policies/{id}" description="Get a specific policy with all stages" />
        <Endpoint method="PUT" path="/api/v1/escalation-policies/{id}" description="Replace a policy and its stages" />
        <Endpoint method="DELETE" path="/api/v1/escalation-policies/{id}" description="Delete an escalation policy" />
      </div>

      <h2>Policy Schema</h2>

      <CodeBlock
        filename="EscalationPolicy Model"
        language="python"
        code={`class EscalationStage(BaseModel):
    stage_order: int                # 1, 2, 3... (ascending)
    delay_minutes: int              # Minutes to wait before this stage fires
    targets: list[EscalationTarget] # Who to notify

class EscalationTarget(BaseModel):
    type: str                       # "user" | "group" | "schedule" | "channel"
    id: str                         # UUID of target entity
    channels: list[str]             # ["email", "sms", "slack"]

class EscalationPolicyCreate(BaseModel):
    name: str
    description: Optional[str]
    stages: list[EscalationStage]   # Ordered list of stages
    repeat_interval_minutes: int = 0  # 0 = no repeat after last stage`}
      />

      <h2>Escalation Timing Logic</h2>

      <p>
        The APScheduler manages escalation timing using a dedicated job per
        active alert incident. The escalation engine works as follows:
      </p>

      <CodeBlock
        filename="Escalation State Machine"
        language="python"
        code={`# When alert fires:
# t=0:  Stage 1 fires immediately (delay_minutes=0)
#       Notification sent to stage 1 targets

# t=15: If still unacknowledged after 15 min:
#       Stage 2 fires
#       Notification sent to stage 2 targets

# t=30: If still unacknowledged after 30 min:
#       Stage 3 fires
#       Notification sent to stage 3 targets

# t=90: If repeat_interval_minutes=60 and 60 min since stage 3:
#       Cycle repeats from stage 1

# On acknowledgement: Escalation job is cancelled
# On resolution:      Escalation job is cancelled + notify resolution`}
      />

      <h2>Target Resolution</h2>

      <p>
        At notification time, the service resolves dynamic targets:
      </p>

      <ul>
        <li>
          <strong>User target</strong> — Directly maps to a user&apos;s contact
          info (email, phone)
        </li>
        <li>
          <strong>Group target</strong> — Expands to all active members of the
          group at notification time
        </li>
        <li>
          <strong>Schedule target</strong> — Resolves to the currently on-call
          user based on the schedule configuration
        </li>
        <li>
          <strong>Channel target</strong> — Sends to a configured notification
          channel (Slack webhook, email list, etc.)
        </li>
      </ul>

      <Callout type="info" title="Dynamic Resolution">
        Schedule targets are resolved at the moment of notification, not when
        the policy is created. This ensures rotations work correctly even if the
        on-call person changes between when the alert fires and when an escalation
        stage triggers.
      </Callout>

      <h2>Example: Create Policy</h2>

      <CodeBlock
        filename="POST /api/v1/escalation-policies"
        language="json"
        code={`{
  "name": "Critical Redshift Alerts",
  "description": "3-tier escalation for critical Redshift issues",
  "stages": [
    {
      "stage_order": 1,
      "delay_minutes": 0,
      "targets": [
        {
          "type": "schedule",
          "id": "on-call-dba-schedule-id",
          "channels": ["sms", "email"]
        }
      ]
    },
    {
      "stage_order": 2,
      "delay_minutes": 15,
      "targets": [
        {
          "type": "group",
          "id": "dba-team-group-id",
          "channels": ["slack"]
        }
      ]
    },
    {
      "stage_order": 3,
      "delay_minutes": 30,
      "targets": [
        {
          "type": "user",
          "id": "engineering-director-user-id",
          "channels": ["email", "sms"]
        }
      ]
    }
  ],
  "repeat_interval_minutes": 60
}`}
      />
    </article>
  );
}
