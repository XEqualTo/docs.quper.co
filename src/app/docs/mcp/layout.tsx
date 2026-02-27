import { DocsLayout } from "@/components/docs-layout";

export default function McpDocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DocsLayout activeTab="mcp">{children}</DocsLayout>;
}
