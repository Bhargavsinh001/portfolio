"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { clamp } from "@/lib/utils";

export interface PreviewState {
  src: string;
  alt: string;
  x: number;
  y: number;
}

/** Follow-cursor project preview card shown while hovering project links. */
export function ProjectPreview({ preview }: { preview: PreviewState | null }) {
  const hasWindow = typeof window !== "undefined";
  const width = hasWindow ? Math.min(340, window.innerWidth * 0.26) : 340;
  const left = preview && hasWindow ? clamp(preview.x + 26, 16, window.innerWidth - width - 16) : 0;
  const top = preview && hasWindow ? clamp(preview.y - 118, 16, window.innerHeight - 260) : 0;

  return (
    <div className="previewLayer" aria-hidden="true">
      <AnimatePresence>
        {preview ? (
          <motion.div
            key={preview.src}
            className="previewCard"
            style={{ width, left, top }}
            initial={{ opacity: 0, scale: 0.9, rotate: -2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <Image
              src={preview.src}
              alt={preview.alt}
              width={680}
              height={383}
              sizes="340px"
              priority={false}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
