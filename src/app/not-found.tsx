import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-transparent px-4 py-16 text-foreground font-sans">
      <div className="w-full max-w-md  border border-border/80 bg-card p-8 text-center shadow-lg">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          404 Not Found
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground">
          Page Not Found
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          The page you are looking for doesn&apos;t exist or has moved. Let&apos;s get you back to your workspace.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2  bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-xs hover:bg-primary/90 transition-colors"
        >
          <span>Back to Overview</span>
        </Link>
      </div>
    </main>
  );
}
