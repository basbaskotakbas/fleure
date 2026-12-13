import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="wrap flex min-h-[80svh] flex-col justify-center pt-[var(--header-h)]">
      <p className="eyebrow text-muted">Page not found</p>
      <h1 className="font-display mt-4 text-[clamp(48px,7vw,104px)]">This stem has wandered off.</h1>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">Back to the start</Link>
        <Link href="/collection" className="btn btn-quiet">See the collection</Link>
      </div>
    </main>
  );
}
