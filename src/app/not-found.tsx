import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="min-h-[80vh] flex flex-col items-center justify-center px-6 text-center bg-[#FAF8F5]">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#B45309] mb-3">
        Hanna&apos;s Place Atelier
      </p>
      <h1 className="font-serif text-5xl font-bold text-[#1C1917] mb-4">
        Fabric Not Found
      </h1>
      <p className="text-[#57534E] max-w-md mb-8">
        The wrapper or page you are looking for may have sold out or moved to a
        new collection. Explore our latest African textiles instead.
      </p>
      <div className="flex flex-wrap gap-3 justify-center">
        <Button asChild variant="primary" size="lg">
          <Link href="/shop">Browse All Fabrics</Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/">Back to Home</Link>
        </Button>
      </div>
    </main>
  );
}
