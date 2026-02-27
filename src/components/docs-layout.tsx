import { DocsHeader } from "./docs-header";
import { DocsSidebar } from "./docs-sidebar";

type DocsLayoutProps = {
  children: React.ReactNode;
  activeTab: string;
};

export function DocsLayout({ children, activeTab }: DocsLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <DocsHeader />
      <div className="flex h-[calc(100vh-3.5rem)]">
        {/* Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 xl:w-72 border-r border-sidebar-border bg-sidebar flex-shrink-0 sticky top-14 h-[calc(100vh-3.5rem)]">
          <DocsSidebar activeTab={activeTab} />
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto px-6 py-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
