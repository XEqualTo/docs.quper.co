import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";

export default function QueryRegistryPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Vidura</Badge>
        <Badge variant="secondary">CID Tools</Badge>
      </div>

      <h1>Query Registry</h1>

      <p>
        The Vidura agent has access to 40+ pre-built Athena queries organized into
        5 categories. These queries cover the full breadth of AWS Cost Intelligence
        Dashboard (CID) views — from high-level account summaries to granular
        per-resource recommendations.
      </p>

      <Callout type="info" title="Runtime Discovery">
        The agent uses <code>list_cid_views()</code> to discover available view
        definitions at runtime before querying. This ensures it always uses the
        latest view schemas without requiring code changes when CID views are
        updated.
      </Callout>

      <h2>Query Registry</h2>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Category</th>
              <th className="px-4 py-3 text-left font-medium">Query ID</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs">EC2</td>
              <td className="px-4 py-3 font-mono text-xs">cid_ec2_running_cost</td>
              <td className="px-4 py-3">EC2 running cost by instance type, purchase option, and region</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">EC2</td>
              <td className="px-4 py-3 font-mono text-xs">cid_ec2_usage</td>
              <td className="px-4 py-3">EC2 usage hours by instance family and region</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">EC2</td>
              <td className="px-4 py-3 font-mono text-xs">co_ec2_rightsizing</td>
              <td className="px-4 py-3">Compute Optimizer EC2 rightsizing recommendations with savings estimates</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">EC2</td>
              <td className="px-4 py-3 font-mono text-xs">co_ec2_instance_options</td>
              <td className="px-4 py-3">Alternative instance options from Compute Optimizer for each recommendation</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">RDS</td>
              <td className="px-4 py-3 font-mono text-xs">cid_rds_running_cost</td>
              <td className="px-4 py-3">RDS instance cost by engine, instance class, and Multi-AZ status</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">RDS</td>
              <td className="px-4 py-3 font-mono text-xs">co_rds_rightsizing</td>
              <td className="px-4 py-3">Compute Optimizer RDS rightsizing recommendations</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">Storage</td>
              <td className="px-4 py-3 font-mono text-xs">s3_view</td>
              <td className="px-4 py-3">S3 cost by bucket, storage class, and request type</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">Storage</td>
              <td className="px-4 py-3 font-mono text-xs">ebs_view</td>
              <td className="px-4 py-3">EBS volume cost by volume type with IOPS and throughput utilization</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">Storage</td>
              <td className="px-4 py-3 font-mono text-xs">snapshot_view</td>
              <td className="px-4 py-3">EBS snapshot inventory with age, size, and estimated deletion savings</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">Storage</td>
              <td className="px-4 py-3 font-mono text-xs">gp2_to_gp3_migration</td>
              <td className="px-4 py-3">GP2 volumes eligible for GP3 migration with savings estimate</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">Lambda</td>
              <td className="px-4 py-3 font-mono text-xs">lambda_cost_view</td>
              <td className="px-4 py-3">Lambda function cost breakdown by invocation and duration billing</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">Lambda</td>
              <td className="px-4 py-3 font-mono text-xs">co_lambda_rightsizing</td>
              <td className="px-4 py-3">Compute Optimizer Lambda memory rightsizing recommendations</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">CUDOS</td>
              <td className="px-4 py-3 font-mono text-xs">cudos.daily_cost_view</td>
              <td className="px-4 py-3">Daily cost breakdown by service and account</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">CUDOS</td>
              <td className="px-4 py-3 font-mono text-xs">cudos.monthly_view</td>
              <td className="px-4 py-3">Monthly cost aggregation for trend analysis</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">KPI</td>
              <td className="px-4 py-3 font-mono text-xs">kpi.kpi_ri_coverage</td>
              <td className="px-4 py-3">Reserved Instance coverage and utilization rate</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">KPI</td>
              <td className="px-4 py-3 font-mono text-xs">kpi.kpi_sp_coverage</td>
              <td className="px-4 py-3">Savings Plan coverage rate and recommendations</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">KPI</td>
              <td className="px-4 py-3 font-mono text-xs">kpi.kpi_sp_recommendations</td>
              <td className="px-4 py-3">Savings Plan purchase recommendations based on trailing 30-day usage</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">KPI</td>
              <td className="px-4 py-3 font-mono text-xs">kpi.kpi_ri_recommendations</td>
              <td className="px-4 py-3">Reserved Instance purchase recommendations by instance type</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">Summary</td>
              <td className="px-4 py-3 font-mono text-xs">summary.account_view</td>
              <td className="px-4 py-3">Cost breakdown by AWS account with MTD vs. prior month comparison</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">Summary</td>
              <td className="px-4 py-3 font-mono text-xs">summary.service_view</td>
              <td className="px-4 py-3">Cost breakdown by AWS service with trend indicators</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>CID Tool Functions</h2>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Tool</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs">list_cid_views()</td>
              <td className="px-4 py-3">Discovers all available CID Athena views at runtime. Returns view names, schemas, and descriptions. Always called first before querying.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">query_cid_view(view_name, limit)</td>
              <td className="px-4 py-3">Executes a SELECT query against the named CID view via boto3 Athena client. Results are returned as formatted markdown tables. Default limit: 50 rows.</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">query_cid_with_filter(view_name, filters)</td>
              <td className="px-4 py-3">Executes a filtered query against a CID view. Filters are applied as WHERE clauses. Use for account-specific, region-specific, or service-specific queries.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </article>
  );
}
