import Navbar from './Navbar.jsx';

/**
 * Shared application shell providing consistent header, main viewport, and footer.
 */
export default function MainLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-navy">
      <Navbar />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-border bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-slate-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="font-medium text-navy-soft">
            INCUBYTE Tickets — Discover. Book. Experience.
          </p>
          <p>Live event discovery platform foundation.</p>
        </div>
      </footer>
    </div>
  );
}
