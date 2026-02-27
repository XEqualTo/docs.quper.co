import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";
import Link from "next/link";

function Formula({
  label,
  formula,
  note,
}: {
  label: string;
  formula: string;
  note?: string;
}) {
  return (
    <div className="border border-border rounded-lg p-4 bg-card my-2">
      <div className="text-xs text-muted-foreground mb-1 font-medium uppercase tracking-wide">
        {label}
      </div>
      <code className="text-sm text-primary font-mono block">{formula}</code>
      {note && (
        <div className="text-xs text-muted-foreground mt-1.5">{note}</div>
      )}
    </div>
  );
}

function StepList({ steps }: { steps: { title: string; detail: string }[] }) {
  return (
    <ol className="not-prose space-y-3 my-4">
      {steps.map((s, i) => (
        <li key={i} className="flex gap-3">
          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center mt-0.5">
            {i + 1}
          </span>
          <div>
            <span className="font-medium text-foreground text-sm">
              {s.title}
            </span>
            <p className="text-sm text-muted-foreground mt-0.5">{s.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function FinOpsPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">API</Badge>
        <Badge variant="secondary">FinOps</Badge>
        <Badge variant="secondary">FOCUS v1.2</Badge>
        <Badge variant="secondary">Athena + PostgreSQL</Badge>
      </div>

      <h1>FinOps Analytics — Full Reference</h1>

      <p>
        Quper&apos;s FinOps module is built entirely on the{" "}
        <strong>FOCUS v1.2 (FinOps Open Cost and Usage Specification)</strong>{" "}
        data model — the vendor-neutral open standard for cloud cost and usage
        data. All cost calculations, aggregations, and optimization signals
        derive from FOCUS-normalized columns, ensuring consistent semantics
        across cloud providers and billing systems.
      </p>

      <Callout type="info" title="FOCUS Data Model">
        FOCUS v1.2 standardises over 70 columns covering billing accounts,
        sub-accounts, resource identifiers, charge categories, commitment
        discounts, cost types, and usage quantities. Quper maps all raw cloud
        billing data into this schema before any analytics are performed.
      </Callout>

      <h2>Data Architecture — Silver → Gold Pipeline</h2>

      <p>
        Analytics flow through a two-layer warehouse architecture before
        reaching any API endpoint:
      </p>

      <div className="not-prose overflow-x-auto my-4">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="text-left p-3 font-semibold border-b border-border">Layer</th>
              <th className="text-left p-3 font-semibold border-b border-border">Table</th>
              <th className="text-left p-3 font-semibold border-b border-border">Grain</th>
              <th className="text-left p-3 font-semibold border-b border-border">Purpose</th>
            </tr>
          </thead>
          <tbody>
            {[
              [
                "Silver (raw)",
                "qup_focus_1_2_cost_usage_raw",
                "One row per FOCUS record",
                "Verbatim FOCUS data synced from Athena. No aggregation. Source of truth.",
              ],
              [
                "Gold (daily fact)",
                "qup_fact_cost_usage_daily",
                "One row per resource per day",
                "Pre-aggregated daily costs, usage, idle flags, tag governance, and performance metrics. All API responses read from here.",
              ],
              [
                "Config",
                "qup_config_idle_thresholds",
                "One row per threshold key",
                "Operator-configurable thresholds for idle, over-provisioning, and off-hours detection.",
              ],
            ].map(([layer, table, grain, purpose]) => (
              <tr key={table} className="border-b border-border">
                <td className="p-3 font-medium text-foreground">{layer}</td>
                <td className="p-3 font-mono text-xs text-primary">{table}</td>
                <td className="p-3 text-xs text-muted-foreground">{grain}</td>
                <td className="p-3 text-sm text-muted-foreground">{purpose}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>FOCUS Column Mapping (Key Fields)</h3>

      <div className="not-prose overflow-x-auto my-4">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="text-left p-3 font-semibold border-b border-border">Category</th>
              <th className="text-left p-3 font-semibold border-b border-border">FOCUS Columns</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Cost", "billed_cost, effective_cost, list_cost, contracted_cost"],
              ["Usage", "consumed_quantity, consumed_unit, pricing_quantity"],
              ["Commitment Discounts", "commitment_discount_category, commitment_discount_id, commitment_discount_type, commitment_discount_status"],
              ["Capacity Reservations", "capacity_reservation_id, capacity_reservation_status"],
              ["Pricing", "list_unit_price, contracted_unit_price, pricing_currency_effective_cost"],
              ["Resource", "resource_id, resource_name, resource_type"],
              ["Service & Region", "service_name, service_category, service_subcategory, region_name, region_id"],
              ["Time", "billing_period_start, billing_period_end, charge_period_start, charge_period_end"],
              ["Accounts", "billing_account_id, billing_account_name, sub_account_id, sub_account_name"],
              ["Metadata (JSON)", "tags, sku_price_details, x_discounts"],
            ].map(([cat, cols]) => (
              <tr key={cat} className="border-b border-border">
                <td className="p-3 font-medium text-foreground text-sm">{cat}</td>
                <td className="p-3 font-mono text-xs text-muted-foreground">{cols}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>Silver Ingestion Algorithm</h3>
      <StepList
        steps={[
          {
            title: "Pull from Athena in batches",
            detail:
              "Reads the FOCUS-normalised Athena table in batches of 1,000 rows. Column names are normalised case-insensitively — underscores, hyphens, and spaces are treated as equivalent to handle minor schema drift across cloud providers or export tools.",
          },
          {
            title: "Map 70+ FOCUS columns",
            detail:
              "All cost, usage, commitment, capacity reservation, pricing, resource, service, and tag columns are written verbatim. Tags and pricing detail fields are stored as JSON blobs.",
          },
          {
            title: "Write with provenance metadata",
            detail:
              "Each batch is stamped with a batch_id (UUID), loaded_at timestamp, and source_file reference. An optional dev-DB mirror writes in parallel for testing without touching production data.",
          },
        ]}
      />

      <h3>Gold Aggregation Algorithm</h3>
      <StepList
        steps={[
          {
            title: "Group by resource + day",
            detail:
              "Silver rows are grouped by billing_account_id, provider_name, invoice_id, region_name, service_name, charge_category, resource_id, and charge_period_start truncated to date.",
          },
          {
            title: "Extract workload ID from ARN",
            detail:
              "When resource_id follows the AWS ARN pattern (arn:partition:service:region:account:resource), workload_id is the first path segment after the final slash, falling back to the seventh colon-delimited segment.",
          },
          {
            title: "Determine cost_type with commitment priority",
            detail:
              "If any row in the group carries a non-null commitment_discount_type (e.g. Reserved Instance, Savings Plan), that value wins. Otherwise: charge_category Tax → Tax, Credit → Credit, Refund → Refund, all else → OnDemand.",
          },
          {
            title: "Aggregate cost and usage",
            detail:
              "cost_amount = SUM(effective_cost). amortized_cost = SUM(effective_cost). list_cost = SUM(list_cost). usage_quantity = SUM(consumed_quantity). All aggregations COALESCE null to 0.",
          },
          {
            title: "Tag governance flag",
            detail:
              "required_tag_missing_flag = TRUE when the aggregated tags JSON is null, empty string, '{}', or the literal string 'null'. No custom tag schema is required.",
          },
          {
            title: "Initialise idle fields",
            detail:
              "idle_flag = FALSE and idle_cost = 0 as defaults. These are back-filled by the Idle Spend enrichment job after the gold table is populated.",
          },
        ]}
      />

      <h2>Story 1 — Unit Cost & Efficiency</h2>

      <p>
        Unit cost measures what each unit of consumed resource costs. Efficiency
        measures whether cost is growing faster or slower than usage — the ratio
        of the two growth rates.
      </p>

      <div className="not-prose grid grid-cols-1 md:grid-cols-2 gap-3 my-4">
        <Formula
          label="Unit Cost"
          formula="unit_cost = total_cost ÷ total_usage"
          note="NULLIF(total_usage, 0) prevents division-by-zero. NULL returned for zero-usage groups."
        />
        <Formula
          label="Cost Growth %"
          formula="Δcost% = (current_cost ÷ previous_cost − 1) × 100"
          note="NULL when previous_cost = 0 (new resource, no prior period)"
        />
        <Formula
          label="Usage Growth %"
          formula="Δusage% = (current_usage ÷ previous_usage − 1) × 100"
          note="NULL when previous_usage = 0"
        />
        <Formula
          label="Unit Cost Change %"
          formula="Δunit_cost% = (current_unit_cost ÷ previous_unit_cost − 1) × 100"
          note="Positive = cost rising faster than usage volume"
        />
        <Formula
          label="Efficiency Ratio"
          formula="eff = CLAMP(−10, 10,  Δcost% ÷ Δusage%)"
          note="When |Δusage%| < 1 %, use Δunit_cost% instead. Capped at ±10 to suppress extreme values from tiny denominators."
        />
      </div>

      <h3>Computation Steps</h3>
      <StepList
        steps={[
          {
            title: "Build current-period CTE",
            detail:
              "Group the gold table by the requested dimension over the current date window. Sum cost_amount or amortized_cost depending on the cost_basis parameter.",
          },
          {
            title: "Build previous-period CTE",
            detail:
              "Identical grouping over the preceding equivalent window. Both windows are always the same number of days for a fair comparison.",
          },
          {
            title: "FULL OUTER JOIN on group key",
            detail:
              "Ensures resources present in only one period are still included — current-only items show zero previous cost; previous-only items show zero current cost.",
          },
          {
            title: "Apply formulas and rank",
            detail:
              "Unit cost, growth percentages, and efficiency ratio are computed per row. Results are ordered by current_cost descending.",
          },
        ]}
      />

      <h3>Cost Basis Options</h3>
      <div className="not-prose overflow-x-auto my-4">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="text-left p-3 font-semibold border-b border-border">cost_basis</th>
              <th className="text-left p-3 font-semibold border-b border-border">FOCUS Column</th>
              <th className="text-left p-3 font-semibold border-b border-border">Best for</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["amortized (default)", "effective_cost", "Budgeting and allocation — commitment discounts spread evenly over the term"],
              ["actual", "billed_cost", "Invoice reconciliation — unblended on-demand cost as billed"],
              ["list", "list_cost", "Savings analysis — shows full discount vs. public list price"],
            ].map(([basis, col, use]) => (
              <tr key={basis} className="border-b border-border">
                <td className="p-3 font-mono text-xs text-primary">{basis}</td>
                <td className="p-3 font-mono text-xs text-muted-foreground">{col}</td>
                <td className="p-3 text-sm text-muted-foreground">{use}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Story 2 — Unit Cost Time-Series</h2>

      <p>
        The time-series variant computes unit cost and efficiency for every day
        in the requested window, enabling trend charts. It uses SQL window
        functions rather than self-joins to avoid a full table scan per day.
      </p>

      <StepList
        steps={[
          {
            title: "Daily aggregation",
            detail:
              "Group the gold table by usage_date and the chosen dimension to produce daily total_cost and total_usage per group key.",
          },
          {
            title: "LAG window function",
            detail:
              "LAG(total_cost) OVER (PARTITION BY group_key ORDER BY usage_date) retrieves the previous day's value within the same group in a single sorted pass. Applied identically for usage.",
          },
          {
            title: "Per-day formula application",
            detail:
              "Unit cost, cost_growth_pct, usage_growth_pct, and efficiency_ratio are computed from the current and lagged values using the same formulas as Story 1. Days with no prior day have NULL growth values.",
          },
        ]}
      />

      <h2>Story 3 — Period Comparison</h2>

      <p>
        Compares two arbitrary time windows of equal length and surfaces
        absolute and relative deltas per group. Two comparison modes:
      </p>

      <div className="not-prose overflow-x-auto my-4">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="text-left p-3 font-semibold border-b border-border">Mode</th>
              <th className="text-left p-3 font-semibold border-b border-border">Previous window definition</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["previous", "The N days immediately preceding the current window (e.g. Mar 1–14 vs Feb 15–28)"],
              ["mtd", "The same calendar day span in the prior month (e.g. Mar 1–14 vs Feb 1–14)"],
            ].map(([mode, def]) => (
              <tr key={mode} className="border-b border-border">
                <td className="p-3 font-mono text-xs text-primary">{mode}</td>
                <td className="p-3 text-sm text-muted-foreground">{def}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="not-prose grid grid-cols-1 md:grid-cols-2 gap-3 my-4">
        <Formula
          label="Absolute Delta"
          formula="Δ$ = current_cost − previous_cost"
          note="Positive = cost increased. Negative = cost decreased."
        />
        <Formula
          label="Relative Delta %"
          formula="Δ% = (current_cost − previous_cost) ÷ previous_cost × 100"
          note="NULL when previous_cost = 0"
        />
      </div>

      <p>
        Resources appearing only in the current period carry{" "}
        <code>has_previous_data = false</code>. Resources that existed only in
        the prior period appear with <code>current_cost = 0</code> and a fully
        negative delta, surfacing deleted or decommissioned workloads.
      </p>

      <h2>Story 4 — Optimization Indicators</h2>

      <p>
        Four independent indicators, each targeting a distinct waste category.
        Thresholds are read from <code>qup_config_idle_thresholds</code> at
        query time — changing a threshold takes effect immediately without
        a redeployment.
      </p>

      <h3>4a — Idle Spend</h3>
      <p>
        The gold table&apos;s <code>idle_flag</code> and <code>idle_cost</code>{" "}
        are pre-computed by a background enrichment job using the{" "}
        <code>idle_cpu_threshold</code> and <code>idle_query_threshold</code>{" "}
        config values. The endpoint aggregates them:
      </p>
      <Formula
        label="Idle Spend %"
        formula="idle_pct = SUM(idle_cost) ÷ SUM(cost_amount) × 100"
        note="Guard: only computed when SUM(cost_amount) > 0"
      />

      <h3>4b — Overprovisioning</h3>
      <p>
        A resource group is over-provisioned only when all three performance
        dimensions are simultaneously below threshold. The SQL aggregates mean
        values; the flag is applied in Python after the query:
      </p>
      <div className="not-prose grid grid-cols-1 md:grid-cols-3 gap-3 my-3">
        <Formula label="CPU condition" formula="avg_cpu < overprovision_cpu_threshold" note="Default: 20 %" />
        <Formula label="Queue condition" formula="avg_queue_time_sec < overprovision_queue_time_threshold" note="Default: 5 s" />
        <Formula label="Latency condition" formula="avg_latency_p95_ms < overprovision_latency_threshold" note="Default: 100 ms" />
      </div>
      <p>
        <strong>overprovision_flag = cpu_ok AND queue_ok AND latency_ok</strong>
        — all three must hold. Low CPU with high queue time signals I/O
        saturation, not over-provisioning, and is not flagged.
      </p>

      <h3>4c — Usage Concentration (Top-N Risk)</h3>
      <StepList
        steps={[
          {
            title: "Compute per-group usage share",
            detail:
              "usage_pct = group_usage ÷ total_usage × 100, computed against a grand-total CTE to avoid correlated subqueries.",
          },
          {
            title: "Rank by usage descending",
            detail:
              "ROW_NUMBER() OVER (ORDER BY usage_quantity DESC) assigns rank 1 to the largest consumer.",
          },
          {
            title: "Compute top-N concentration",
            detail:
              "top_n_pct = SUM(usage_pct WHERE rank ≤ concentration_top_n). Default top_n = 3. A high percentage (e.g. > 80 %) signals a concentration risk where one team or service dominates cloud spend.",
          },
        ]}
      />

      <h2>Story 5 — Baseline & Z-Score Anomaly Detection</h2>

      <p>
        Anomaly detection uses a rolling statistical baseline to distinguish
        genuine cost spikes from normal variation. The baseline window
        deliberately excludes the two most recent days so that the current
        anomaly cannot contaminate its own reference period.
      </p>

      <Callout type="info" title="Baseline Window: D-16 to D-3">
        For any day D, the mean and standard deviation are computed from the 14
        days ending two days before D. A minimum of 7 data points are required;
        fewer returns NULL z-scores, preventing false positives during initial
        data collection.
      </Callout>

      <StepList
        steps={[
          {
            title: "Daily aggregation",
            detail: "Group gold table by usage_date and chosen dimension to produce daily_cost and daily_usage per group key.",
          },
          {
            title: "Rolling window function",
            detail:
              "SQL window: ROWS BETWEEN 16 PRECEDING AND 3 PRECEDING, partitioned by group_key, ordered by usage_date. AVG() and STDDEV() are computed within this window in a single sorted pass.",
          },
          {
            title: "Insufficient-data guard",
            detail:
              "Baseline mean and stddev are emitted as NULL when window_size < 7. This avoids anomaly flags when fewer than a week of history exists.",
          },
          {
            title: "Compute Z-score",
            detail:
              "Z = (daily_value − baseline_mean) ÷ stddev, computed independently for cost and usage. NULL when stddev = 0 (no variation in the baseline window).",
          },
          {
            title: "Flag anomalies",
            detail:
              "is_anomaly = |Z| > z_threshold. Default z_threshold = 2.0 (≈ 95th percentile under a normal distribution). Configurable 0.5 – 5.0. A threshold of 2.0 means a day must sit more than two standard deviations from the 14-day mean to be flagged.",
          },
        ]}
      />

      <div className="not-prose grid grid-cols-1 md:grid-cols-2 gap-3 my-4">
        <Formula
          label="Z-Score"
          formula="Z = (daily_value − baseline_mean) ÷ baseline_stddev"
          note="Baseline = 14-day rolling average, D-16 to D-3"
        />
        <Formula
          label="Anomaly flag"
          formula="is_anomaly = |Z| > z_threshold  (default 2.0)"
          note="Applies to both cost and usage dimensions independently"
        />
      </div>

      <h2>Story 6 — Stability & Volatility</h2>

      <p>
        Volatility measures how erratically cost or usage moves over a rolling
        window. The metric is the{" "}
        <strong>Coefficient of Variation (CV)</strong> — a normalised,
        unitless measure of dispersion that is comparable across resources with
        very different cost scales.
      </p>

      <div className="not-prose grid grid-cols-1 md:grid-cols-2 gap-3 my-4">
        <Formula
          label="Spend CV"
          formula="cv_spend = stddev(daily_cost) ÷ mean(daily_cost)"
          note="Rolling window, default 14 days, minimum 3 points required"
        />
        <Formula
          label="Usage CV"
          formula="cv_usage = stddev(daily_usage) ÷ mean(daily_usage)"
          note="NULL when mean < 0.001 to avoid division by effectively-zero values"
        />
      </div>

      <div className="not-prose overflow-x-auto my-4">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="text-left p-3 font-semibold border-b border-border">Stability label</th>
              <th className="text-left p-3 font-semibold border-b border-border">CV range</th>
              <th className="text-left p-3 font-semibold border-b border-border">Recommendation</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Stable", "CV < 0.15", "Safe for long-term Reserved Instance or Savings Plan commitments"],
              ["Moderate", "0.15 ≤ CV < 0.40", "Review before committing to multi-year pricing"],
              ["Volatile", "0.40 ≤ CV < 0.75", "On-demand or 1-year commitments preferred"],
              ["Highly Volatile", "CV ≥ 0.75", "Investigate workload scheduling or auto-scaling patterns"],
            ].map(([label, range, rec]) => (
              <tr key={label} className="border-b border-border">
                <td className="p-3 font-medium text-foreground">{label}</td>
                <td className="p-3 font-mono text-xs text-primary">{range}</td>
                <td className="p-3 text-sm text-muted-foreground">{rec}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Story 7 — Advanced Optimization Metrics</h2>

      <h3>7a — Idle Days</h3>
      <p>
        Uses the pre-computed <code>idle_flag</code> column in the gold daily
        table to count days of zero meaningful activity and the cost incurred
        during those days.
      </p>
      <Formula
        label="Idle Day %"
        formula="idle_pct = COUNT(days WHERE idle_flag) ÷ total_days × 100"
      />

      <h3>7b — Zero-Query Cost Days</h3>
      <p>
        Identifies Redshift cluster-days where compute cost was incurred but
        zero queries were processed — the strongest signal for completely unused
        capacity.
      </p>
      <Formula
        label="Zero-Query Cost %"
        formula="zero_query_pct = SUM(cost WHERE query_count = 0) ÷ SUM(cost) × 100"
      />

      <h3>7c — Off-Hours Spend</h3>
      <p>
        Computed from the <strong>silver table</strong> because hourly granularity
        (<code>charge_period_start</code> hour) is only available at that layer.
        The gold table aggregates to day, losing intra-day hour information.
      </p>
      <Formula
        label="Off-hours classification"
        formula="off_hours = hour(charge_period_start) < bh_start  OR  hour ≥ bh_end"
        note="Default: bh_start = 9, bh_end = 18 (UTC). Configurable per tenant."
      />
      <Formula
        label="Off-Hours %"
        formula="off_hours_pct = SUM(effective_cost WHERE off_hours) ÷ SUM(effective_cost) × 100"
      />

      <h3>7d — Underutilised Clusters</h3>
      <p>
        Distinguishes under-used clusters (low but non-zero CPU) from idle
        clusters (zero CPU). Only cluster-days with a measured CPU reading above
        zero are considered.
      </p>
      <Formula
        label="Underutilisation %"
        formula="underutil_pct = days(0 < cpu_avg < threshold) ÷ days(cpu_avg > 0) × 100"
        note="Default underutil_cpu_threshold = 30 %"
      />

      <h2>Configuration Thresholds</h2>

      <div className="not-prose overflow-x-auto my-4">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="text-left p-3 font-semibold border-b border-border">Key</th>
              <th className="text-left p-3 font-semibold border-b border-border">Default</th>
              <th className="text-left p-3 font-semibold border-b border-border">Unit</th>
              <th className="text-left p-3 font-semibold border-b border-border">Used by</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["idle_cpu_threshold", "5", "%", "Idle flag enrichment — CPU below this = idle day"],
              ["idle_query_threshold", "0", "count", "Idle flag — queries at or below this = idle day"],
              ["overprovision_cpu_threshold", "20", "%", "Story 4b overprovisioning"],
              ["overprovision_queue_time_threshold", "5", "seconds", "Story 4b overprovisioning"],
              ["overprovision_latency_threshold", "100", "ms", "Story 4b overprovisioning"],
              ["concentration_top_n", "3", "count", "Story 4c usage concentration"],
              ["business_hours_start", "9", "UTC hour 0–23", "Story 7c off-hours spend"],
              ["business_hours_end", "18", "UTC hour 0–23", "Story 7c off-hours spend"],
              ["underutil_cpu_threshold", "30", "%", "Story 7d underutilisation"],
            ].map(([key, def, unit, usedBy]) => (
              <tr key={key} className="border-b border-border">
                <td className="p-3 font-mono text-xs text-primary">{key}</td>
                <td className="p-3 text-xs font-medium text-foreground">{def}</td>
                <td className="p-3 text-xs text-muted-foreground">{unit}</td>
                <td className="p-3 text-xs text-muted-foreground">{usedBy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>API Endpoints</h2>

      <div className="not-prose space-y-2 my-4">
        {[
          { method: "GET", path: "/api/v1/finops/unit-cost", desc: "Unit cost + efficiency ratio for a dimension, two periods" },
          { method: "GET", path: "/api/v1/finops/unit-cost/timeseries", desc: "Daily unit cost time-series with lag-based growth rates" },
          { method: "GET", path: "/api/v1/finops/period-compare", desc: "FULL OUTER JOIN comparison of two arbitrary date windows" },
          { method: "GET", path: "/api/v1/finops/optimization/idle", desc: "Idle spend from pre-computed gold idle_flag" },
          { method: "GET", path: "/api/v1/finops/optimization/overprovision", desc: "Overprovisioning flags (CPU + queue + latency)" },
          { method: "GET", path: "/api/v1/finops/optimization/concentration", desc: "Top-N usage concentration risk" },
          { method: "GET", path: "/api/v1/finops/baseline", desc: "Rolling baseline + Z-score anomaly detection" },
          { method: "GET", path: "/api/v1/finops/stability", desc: "Coefficient of Variation volatility classification" },
          { method: "GET", path: "/api/v1/finops/advanced/idle-days", desc: "Count and cost of idle days per group" },
          { method: "GET", path: "/api/v1/finops/advanced/zero-query", desc: "Days and cost with zero query activity" },
          { method: "GET", path: "/api/v1/finops/advanced/off-hours", desc: "Off-hours spend from silver hourly granularity" },
          { method: "GET", path: "/api/v1/finops/advanced/underutil", desc: "Under-utilised cluster detection" },
          { method: "GET", path: "/api/v1/finops/config", desc: "Retrieve all active threshold values" },
          { method: "PUT", path: "/api/v1/finops/config", desc: "Bulk upsert threshold values (takes effect immediately)" },
        ].map(({ method, path, desc }) => {
          const colors: Record<string, string> = {
            GET: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
            PUT: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20",
          };
          return (
            <div
              key={path}
              className="flex items-start gap-3 p-3 rounded-lg border border-border bg-card"
            >
              <span
                className={`flex-shrink-0 inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-bold border ${colors[method]}`}
              >
                {method}
              </span>
              <div>
                <code className="text-sm text-foreground">{path}</code>
                <p className="text-sm text-muted-foreground mt-0.5">{desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      <h2>Grouping Dimensions</h2>

      <div className="not-prose overflow-x-auto my-4">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="text-left p-3 font-semibold border-b border-border">group_by value</th>
              <th className="text-left p-3 font-semibold border-b border-border">FOCUS column</th>
              <th className="text-left p-3 font-semibold border-b border-border">Typical use</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["service", "service_name", "Break down cost by AWS / cloud service"],
              ["region", "region_name", "Identify high-cost regions"],
              ["resource", "resource_id", "Per-resource cost attribution"],
              ["billing_account", "billing_account_id", "Multi-account chargeback"],
              ["workload", "workload_id (ARN-derived)", "Application-level cost grouping"],
              ["cost_type", "cost_type (commitment-derived)", "On-demand vs. Reserved vs. Savings Plan mix"],
              ["tag:<key>", "tags JSON field", "Business dimensions: cost_center, team, environment"],
            ].map(([dim, col, use]) => (
              <tr key={dim} className="border-b border-border">
                <td className="p-3 font-mono text-xs text-primary">{dim}</td>
                <td className="p-3 font-mono text-xs text-muted-foreground">{col}</td>
                <td className="p-3 text-sm text-muted-foreground">{use}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Callout type="note" title="FOCUS Compliance">
        All grouping dimensions map directly to FOCUS v1.2 column names or are
        derived from them. This ensures the API is interoperable with any
        FOCUS-compatible billing export — not just AWS CUR.
      </Callout>

      <h2>Standard Response Envelope</h2>
      <CodeBlock
        language="json"
        code={`{
  "success": true,
  "data": [ ... ],
  "meta": {
    "period": { "from": "2024-01-01", "to": "2024-01-31" },
    "group_by": "service",
    "cost_basis": "amortized",
    "row_count": 24
  }
}`}
      />

      <p>
        See <Link href="/docs/api">API Overview</Link> for authentication
        details and the error response format.
      </p>
    </article>
  );
}
