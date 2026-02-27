import { DocsLayout } from "@/components/docs-layout";

export default function ApiDocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DocsLayout activeTab="api">{children}</DocsLayout>;
}
