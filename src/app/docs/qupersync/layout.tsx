import { DocsLayout } from "@/components/docs-layout";

export default function QuperSyncDocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DocsLayout activeTab="qupersync">{children}</DocsLayout>;
}
