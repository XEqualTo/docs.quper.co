import { DocsLayout } from "@/components/docs-layout";

export default function WebDocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DocsLayout activeTab="web">{children}</DocsLayout>;
}
