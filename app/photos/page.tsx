import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { portfolio } from "@/data/portfolio";

export const metadata: Metadata = {
  title: "Photos",
  description: `Selected visuals and placeholders from ${portfolio.name}'s portfolio.`,
};

export default function PhotosPage() {
  return (
    <main className="photosPage">
      <header className="photosTop">
        <Link href="/" className="photosBack">
          ← {portfolio.name}
        </Link>
        <span className="photosMeta">Selected visuals · {new Date().getFullYear()}</span>
      </header>
      <div className="photosIntro">
        <h1>Photos</h1>
        <p>
          Interface studies, art direction and placeholder covers used across the case studies. Replace them with your
          own photography in <code>data/portfolio.ts</code>.
        </p>
      </div>
      <div className="photosGrid">
        {portfolio.photos.map((photo, i) => (
          <figure key={photo.src + i} className="photosItem">
            <Image
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 640px"
            />
            <figcaption>
              <span>{String(i + 1).padStart(2, "0")}</span>
              {photo.alt}
            </figcaption>
          </figure>
        ))}
      </div>
      <footer className="photosFoot">
        <Link href="/">← Back to the timeline</Link>
        <a href={`mailto:${portfolio.email}`}>{portfolio.email}</a>
      </footer>
    </main>
  );
}
