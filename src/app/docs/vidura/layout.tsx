import { DocsLayout } from "@/components/docs-layout";

export default function ViduraDocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DocsLayout activeTab="vidura">{children}</DocsLayout>;
}
