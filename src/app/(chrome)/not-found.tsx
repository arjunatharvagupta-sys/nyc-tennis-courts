import Link from "next/link";

export default function NotFound() {
  return (
    <div className="court-lines grid min-h-[50vh] place-items-center rounded-3xl border border-line bg-gradient-to-b from-chalk to-paper p-10 text-center">
      <div>
        <p className="font-display text-7xl text-clay">404</p>
        <h1 className="mt-2 font-display text-2xl">That court is out of bounds</h1>
        <p className="mt-2 text-ink-soft">The page you're looking for doesn't exist (or was double-faulted away).</p>
        <Link
          href="/map"
          className="mt-6 inline-block rounded-xl bg-court px-5 py-2.5 font-medium text-white transition-transform hover:-translate-y-0.5"
        >
          Find a court instead
        </Link>
      </div>
    </div>
  );
}
