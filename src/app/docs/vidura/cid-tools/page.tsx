import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function CidToolsPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Vidura</Badge>
        <Badge variant="secondary">CID Tools</Badge>
        <Badge variant="secondary">Athena</Badge>
        <Badge variant="secondary">AWS Cost</Badge>
      </div>

      <h1>CID / Cost Intelligence Tools</h1>

      <p>
        The CID (Cost Intelligence Dashboard) tools provide AWS cost analysis
        via Amazon Athena. They query pre-built CID views in the{" "}
        <code>cid_cur</code> Athena database derived from the AWS Cost and Usage
        Report (CUR).
      </p>

      <h2>Tool Listing</h2>

      <div className="not-prose space-y-3 my-4">
        {[
          {
            name: "check_aws_connection()",
            description: "Verifies AWS credentials and Athena connectivity. Runs a lightweight test query and returns connection status.",
            safety: null,
          },
          {
            name: "list_cid_views()",
            description: "Discovers all available CID views in the configured Athena database. Returns view names, schemas, and descriptions from the query registry.",
            safety: null,
          },
          {
            name: "query_cid_view(view_name, limit)",
            description: "Queries a specific CID view directly. View names are sanitized to prevent SQL injection (removes quotes, semicolons). Limit capped at 1000 rows.",
            safety: "SQL injection prevention: sanitizes view_name (removes quotes, semicolons). Row limit capped at 1000.",
          },
          {
            name: "describe_cid_view(view_name)",
            description: "Returns the schema (columns and data types) for a specific CID view using DESCRIBE TABLE. Helps the agent understand available fields before querying.",
            safety: null,
          },
          {
            name: "run_athena_sql(sql_query)",
            description: "Executes custom SQL against Athena. Restricted to SELECT, SHOW, and DESCRIBE statements only. Prevents destructive operations.",
            safety: "Query type enforcement: only SELECT, SHOW, DESCRIBE allowed. Other statement types return an error.",
          },
          {
            name: "get_cost_analysis_help()",
            description: "Returns a help string listing all available CID commands and example queries. Used by the agent to orient new users.",
            safety: null,
          },
        ].map((tool) => (
          <div key={tool.name} className="p-4 rounded-lg border border-border bg-card">
            <code className="text-sm text-primary font-mono block mb-2">{tool.name}</code>
            <p className="text-sm text-muted-foreground mb-2">{tool.description}</p>
            {tool.safety && (
              <div className="flex items-start gap-2 text-xs text-yellow-700 dark:text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 rounded px-2.5 py-1.5">
                <span className="font-medium flex-shrink-0">Security:</span>
                <span>{tool.safety}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      <h2>Athena Integration</h2>

      <p>
        The <code>AthenaUtils</code> class manages Athena query execution with
        polling:
      </p>

      <CodeBlock
        filename="AthenaUtils.execute_query()"
        language="python"
        code={`class AthenaUtils:
    def execute_query(
        self,
        sql_query: str,
        database: str,      # e.g., "cid_cur"
        workgroup: str,     # e.g., "primary"
        output_location: str  # S3 bucket for results
    ) -> str:  # Returns QueryExecutionId

        response = self.client.start_query_execution(
            QueryString=sql_query,
            QueryExecutionContext={'Database': database},
            WorkGroup=workgroup,
            ResultConfiguration={'OutputLocation': output_location}
        )
        query_id = response['QueryExecutionId']

        # Poll until SUCCEEDED or FAILED
        while True:
            status = self.client.get_query_execution(
                QueryExecutionId=query_id
            )['QueryExecution']['Status']['State']

            if status in ('SUCCEEDED', 'FAILED', 'CANCELLED'):
                break
            time.sleep(1)  # Poll every second

        if status != 'SUCCEEDED':
            raise AthenaQueryException(f"Query {status}")

        return query_id`}
      />

      <h2>Query Registry</h2>

      <p>
        The CID module includes a registry of 40+ pre-built Athena queries
        organized by category:
      </p>

      <div className="not-prose overflow-x-auto my-4">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="text-left p-3 font-semibold border-b border-border">Category</th>
              <th className="text-left p-3 font-semibold border-b border-border">Query ID</th>
              <th className="text-left p-3 font-semibold border-b border-border">Description</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["CID", "cid.summary_view", "Cost summary by service, account, purchase option"],
              ["CID", "cid.ec2_running_cost", "EC2 costs by instance type and purchase option"],
              ["CID", "cid.ri_sp_mapping", "Reserved Instances & Savings Plans mapping"],
              ["CID", "cid.s3_view", "S3/Glacier storage costs by storage class"],
              ["Compute Optimizer", "co.ec2_instance_options", "EC2 rightsizing recommendations"],
              ["Compute Optimizer", "co.rds_instance_options", "RDS instance rightsizing"],
              ["Compute Optimizer", "co.ebs_volume_options", "EBS IOPS/throughput recommendations"],
              ["Compute Optimizer", "co.lambda_options", "Lambda memory sizing"],
              ["Compute Optimizer", "co.idle_options", "Identify idle/underutilized resources"],
              ["CUDOS", "cudos.hourly_view", "Hourly cost/usage data (last 30 days)"],
              ["CUDOS", "cudos.resource_view", "Resource-level costs with tags"],
              ["KPI", "kpi.kpi_ebs_snap", "EBS snapshot costs and age analysis"],
              ["KPI", "kpi.kpi_ebs_storage", "EBS storage with GP2→GP3 migration opportunities"],
              ["KPI", "kpi.kpi_s3_storage", "S3 storage with intelligent tiering opportunities"],
              ["KPI", "kpi.kpi_tracker", "Comprehensive KPI dashboard aggregation"],
            ].map(([cat, id, desc]) => (
              <tr key={id} className="border-b border-border">
                <td className="p-3 text-xs text-muted-foreground">{cat}</td>
                <td className="p-3 font-mono text-xs text-primary">{id}</td>
                <td className="p-3 text-sm text-muted-foreground">{desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Security Model</h2>

      <Callout type="warning" title="Query Restrictions">
        The <code>run_athena_sql</code> tool enforces read-only access. The
        allowed statement prefixes are checked before execution:
      </Callout>

      <CodeBlock
        language="python"
        code={`ALLOWED_STATEMENTS = ('SELECT', 'SHOW', 'DESCRIBE')

def run_athena_sql(sql_query: str) -> dict:
    stripped = sql_query.strip().upper()
    if not any(stripped.startswith(stmt) for stmt in ALLOWED_STATEMENTS):
        return {
            "error": f"Only {ALLOWED_STATEMENTS} statements are allowed",
            "provided": sql_query[:50]
        }
    # Proceed with execution...`}
      />

      <CodeBlock
        filename="View Name Sanitization"
        language="python"
        code={`def sanitize_view_name(view_name: str) -> str:
    # Remove potentially dangerous characters
    # Prevents SQL injection via view name parameter
    return re.sub(r"['\";]", "", view_name).strip()`}
      />
    </article>
  );
}
