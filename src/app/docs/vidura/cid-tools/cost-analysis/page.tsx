import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";

export default function CidCostAnalysisPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Vidura</Badge>
        <Badge variant="secondary">CID Tools</Badge>
      </div>

      <h1>Cost Analysis Capabilities</h1>

      <p>
        Vidura&apos;s CID tools give the agent access to AWS cost data through the
        Cost Intelligence Dashboard (CID) views stored in Athena. The agent can
        answer cost questions across EC2, RDS, storage, serverless services, and
        commitment instruments (Savings Plans and Reserved Instances).
      </p>

      <h2>EC2 Cost Analysis</h2>

      <ul>
        <li>
          <strong>Instance type breakdown</strong>: Cost per instance type (m5.xlarge,
          c5.2xlarge, etc.) with week-over-week trend comparison
        </li>
        <li>
          <strong>Purchase option split</strong>: On-Demand vs. Reserved Instance vs.
          Savings Plan cost allocation, showing how much of your EC2 spend is committed
        </li>
        <li>
          <strong>Week-over-week trends</strong>: Absolute and percentage change in EC2
          spend by instance family or region
        </li>
        <li>
          <strong>Rightsizing recommendations</strong>: Compute Optimizer suggestions for
          undersized or oversized instances, with estimated monthly savings per recommendation
        </li>
      </ul>

      <p><em>Example query:</em> &quot;What are my top 5 most expensive EC2 instances this month?&quot;</p>

      <h2>RDS Cost Analysis</h2>

      <ul>
        <li>
          <strong>Instance costs by engine and type</strong>: MySQL, PostgreSQL, Aurora,
          Oracle, and SQL Server cost breakdown by instance class
        </li>
        <li>
          <strong>Multi-AZ vs. Single-AZ delta</strong>: The premium paid for Multi-AZ
          deployments vs. equivalent Single-AZ — helps identify over-provisioned
          availability configurations in non-production environments
        </li>
        <li>
          <strong>RDS rightsizing</strong>: Compute Optimizer recommendations for RDS
          instances with low CPU or memory utilization
        </li>
      </ul>

      <p><em>Example query:</em> &quot;Which RDS instances are over-provisioned according to Compute Optimizer?&quot;</p>

      <h2>Storage Cost Analysis</h2>

      <ul>
        <li>
          <strong>S3 by storage class</strong>: Cost breakdown across Standard, Infrequent
          Access (IA), Glacier, and Glacier Deep Archive. Shows actual savings from
          tiered storage vs. all-Standard baseline.
        </li>
        <li>
          <strong>EBS by volume type</strong>: gp2, gp3, io1, io2, st1, sc1 cost per
          volume with IOPS and throughput utilization context
        </li>
        <li>
          <strong>EBS snapshot aging</strong>: Snapshots older than 90 days with
          estimated deletion savings — identifies forgotten snapshots from decommissioned
          instances
        </li>
        <li>
          <strong>GP2 to GP3 migration</strong>: Volumes still on gp2 with estimated
          savings from migrating to gp3 (typically 20% cheaper for equivalent IOPS)
        </li>
      </ul>

      <p><em>Example query:</em> &quot;Which S3 buckets are using Glacier and how much am I saving vs. Standard?&quot;</p>

      <h2>Lambda and Serverless</h2>

      <ul>
        <li>
          <strong>Memory rightsizing</strong>: Lambda Compute Optimizer recommendations
          for over-allocated memory configurations
        </li>
        <li>
          <strong>Function-level cost breakdown</strong>: Top Lambda functions by
          invocation cost and duration cost, with duration billed in GB-seconds
        </li>
        <li>
          <strong>Architecture savings</strong>: ARM (Graviton2) vs. x86 cost comparison
          for functions that can be migrated
        </li>
      </ul>

      <h2>Savings Plans and Reserved Instances</h2>

      <ul>
        <li>
          <strong>Current SP/RI coverage rate</strong>: Percentage of eligible spend
          covered by committed pricing instruments. Low coverage means more spend at
          on-demand rates.
        </li>
        <li>
          <strong>Unutilized capacity</strong>: Reserved Instances or Savings Plans that
          are not being fully utilized — wasted commitment spend
        </li>
        <li>
          <strong>Purchase recommendations</strong>: Based on trailing 30-day usage
          patterns, the agent recommends new SP/RI commitments with estimated 1-year
          and 3-year savings
        </li>
      </ul>

      <p><em>Example query:</em> &quot;What is our current Savings Plan coverage rate and what should we buy?&quot;</p>

      <Callout type="info" title="Agent Response Format">
        For all cost analysis responses, the agent follows its system prompt structure:
        Executive Summary, Key Findings table, Top Opportunities ranked by savings,
        KPI Scorecard, and Recommended Actions prioritized by ROI. All savings
        estimates are shown in both $/month and $/year.
      </Callout>

      <h2>Example Agent Interaction</h2>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">User Query</th>
              <th className="px-4 py-3 text-left font-medium">Tools Called</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3">&quot;Why did our AWS bill spike this week?&quot;</td>
              <td className="px-4 py-3 font-mono text-xs">query_cid_view(summary_view) → query_cid_view(cid_ec2_running_cost) → query_cid_view(co_ec2_rightsizing)</td>
            </tr>
            <tr>
              <td className="px-4 py-3">&quot;What&apos;s our Savings Plan coverage?&quot;</td>
              <td className="px-4 py-3 font-mono text-xs">query_cid_view(kpi_sp_coverage) → query_cid_view(kpi_ri_coverage)</td>
            </tr>
            <tr>
              <td className="px-4 py-3">&quot;Find storage optimization opportunities&quot;</td>
              <td className="px-4 py-3 font-mono text-xs">query_cid_view(s3_view) → query_cid_view(ebs_view) → query_cid_view(snapshot_view)</td>
            </tr>
          </tbody>
        </table>
      </div>
    </article>
  );
}
