import { Header, Footer } from "@/components/site-chrome";
import { getStats } from "@/lib/courts";

export default function ChromeLayout({ children }: { children: React.ReactNode }) {
  const stats = getStats();
  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
      <Footer totalCourts={stats.courtCount} totalVenues={stats.venues} />
    </>
  );
}
