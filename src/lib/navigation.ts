export type NavItem = {
  title: string;
  href: string;
  badge?: string;
};

export type NavGroup = {
  title: string;
  items: NavItem[];
};

export type TabConfig = {
  id: string;
  label: string;
  href: string;
  groups: NavGroup[];
};

export const navigation: TabConfig[] = [
  {
    id: "web",
    label: "Web",
    href: "/docs/web",
    groups: [
      {
        title: "Overview",
        items: [
          { title: "Introduction", href: "/docs/web" },
          { title: "Tech Stack", href: "/docs/web/tech-stack" },
          { title: "Architecture", href: "/docs/web/architecture" },
        ],
      },
      {
        title: "Cost & Usage Analytics",
        items: [
          { title: "Overview", href: "/docs/web/cost-and-usage" },
          { title: "Unit Cost Analysis", href: "/docs/web/cost-and-usage/unit-cost" },
          { title: "Optimization", href: "/docs/web/cost-and-usage/optimization" },
        ],
      },
      {
        title: "Redshift Health",
        items: [
          { title: "Cluster Overview", href: "/docs/web/redshift-health" },
          { title: "Table Analysis", href: "/docs/web/redshift-health/table-analysis" },
          { title: "Query Analysis", href: "/docs/web/redshift-health/query-analysis" },
          { title: "Alerts Management", href: "/docs/web/redshift-health/alerts" },
          { title: "Observe", href: "/docs/web/redshift-health/observe" },
        ],
      },
      {
        title: "Identity & Access Management",
        items: [
          { title: "Overview", href: "/docs/web/iam" },
          { title: "User Management", href: "/docs/web/iam/users" },
          { title: "Groups & Roles", href: "/docs/web/iam/groups-roles" },
          { title: "Permissions", href: "/docs/web/iam/permissions" },
        ],
      },
      {
        title: "Monitoring & Alerting",
        items: [
          { title: "Overview", href: "/docs/web/monitoring" },
          { title: "Alert Rules", href: "/docs/web/monitoring/alert-rules" },
          { title: "Escalation Policies", href: "/docs/web/monitoring/escalation" },
          { title: "Notification Channels", href: "/docs/web/monitoring/notifications" },
        ],
      },
      {
        title: "Vidura AI",
        items: [
          { title: "Overview", href: "/docs/web/vidura" },
          { title: "Chat Interface", href: "/docs/web/vidura/chat" },
        ],
      },
    ],
  },
  {
    id: "api",
    label: "API",
    href: "/docs/api",
    groups: [
      {
        title: "Overview",
        items: [
          { title: "Introduction", href: "/docs/api" },
          { title: "Authentication", href: "/docs/api/authentication" },
          { title: "Error Handling", href: "/docs/api/errors" },
        ],
      },
      {
        title: "Alert Management",
        items: [
          { title: "Alert Rules", href: "/docs/api/alert-rules" },
          { title: "Alerts", href: "/docs/api/alerts" },
          { title: "Alert Incidents", href: "/docs/api/incidents" },
        ],
      },
      {
        title: "Escalation",
        items: [
          { title: "Escalation Policies", href: "/docs/api/escalation-policies" },
          { title: "Notification Channels", href: "/docs/api/notification-channels" },
          { title: "Schedules", href: "/docs/api/schedules" },
        ],
      },
      {
        title: "Identity & Access",
        items: [
          { title: "Users", href: "/docs/api/users" },
          { title: "Groups", href: "/docs/api/groups" },
          { title: "Roles", href: "/docs/api/roles" },
          { title: "Environments", href: "/docs/api/environments" },
        ],
      },
      {
        title: "FinOps",
        items: [
          { title: "Cost Analysis", href: "/docs/api/finops" },
          { title: "Redshift Health", href: "/docs/api/redshift-health" },
        ],
      },
    ],
  },
  {
    id: "vidura",
    label: "Vidura",
    href: "/docs/vidura",
    groups: [
      {
        title: "Overview",
        items: [
          { title: "Introduction", href: "/docs/vidura" },
          { title: "Architecture", href: "/docs/vidura/architecture" },
          { title: "Workflow", href: "/docs/vidura/workflow" },
        ],
      },
      {
        title: "Redshift Tools",
        items: [
          { title: "Overview", href: "/docs/vidura/redshift-tools" },
          { title: "Query Tools", href: "/docs/vidura/redshift-tools/query-tools" },
          { title: "Health Tools", href: "/docs/vidura/redshift-tools/health-tools" },
          { title: "Storage Tools", href: "/docs/vidura/redshift-tools/storage-tools" },
        ],
      },
      {
        title: "CID Tools",
        items: [
          { title: "Overview", href: "/docs/vidura/cid-tools" },
          { title: "Cost Analysis", href: "/docs/vidura/cid-tools/cost-analysis" },
          { title: "Query Registry", href: "/docs/vidura/cid-tools/query-registry" },
        ],
      },
      {
        title: "RAG System",
        items: [
          { title: "Vector Store", href: "/docs/vidura/rag" },
          { title: "Knowledge Base", href: "/docs/vidura/rag/knowledge-base" },
        ],
      },
      {
        title: "Agent Configuration",
        items: [
          { title: "LangChain Agent", href: "/docs/vidura/agent" },
          { title: "System Prompt", href: "/docs/vidura/agent/system-prompt" },
        ],
      },
    ],
  },
  {
    id: "qupersync",
    label: "QuperSync",
    href: "/docs/qupersync",
    groups: [
      {
        title: "Overview",
        items: [
          { title: "Introduction", href: "/docs/qupersync" },
          { title: "Architecture", href: "/docs/qupersync/architecture" },
          { title: "Workflow", href: "/docs/qupersync/workflow" },
        ],
      },
      {
        title: "Sync Engine",
        items: [
          { title: "Sync Services", href: "/docs/qupersync/sync-engine" },
          { title: "Scheduling", href: "/docs/qupersync/sync-engine/scheduling" },
          { title: "Data Pipeline", href: "/docs/qupersync/sync-engine/pipeline" },
        ],
      },
      {
        title: "Domain Layer",
        items: [
          { title: "Entities", href: "/docs/qupersync/domain/entities" },
          { title: "Repositories", href: "/docs/qupersync/domain/repositories" },
          { title: "Services", href: "/docs/qupersync/domain/services" },
        ],
      },
      {
        title: "Infrastructure",
        items: [
          { title: "Database Adapters", href: "/docs/qupersync/infrastructure" },
          { title: "API Endpoints", href: "/docs/qupersync/infrastructure/api" },
        ],
      },
    ],
  },
];

export function getTabConfig(id: string): TabConfig | undefined {
  return navigation.find((tab) => tab.id === id);
}

export function getNavGroups(tabId: string): NavGroup[] {
  return getTabConfig(tabId)?.groups ?? [];
}
