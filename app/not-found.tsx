import Link from "next/link";
import { portfolio } from "@/data/portfolio";

export default function NotFound() {
  return (
    <main className="notFound">
      <p className="notFoundCode">404</p>
      <h1>This stop isn&apos;t on the timeline.</h1>
      <p>The page you were looking for does not exist, or it moved.</p>
      <Link href="/" className="notFoundLink">
        ← Back to {portfolio.name}
      </Link>
    </main>
  );
}
