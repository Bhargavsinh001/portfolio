"use client";

import { useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { Mail, Send } from "lucide-react";
import type { Chip } from "@/data/portfolio";
import { InstagramIcon, LinkedInIcon } from "./BrandIcons";
import { cn } from "@/lib/utils";

interface ChipFieldProps {
  chips: Chip[];
  variant?: "tech" | "contact";
  /** Optional click handler for contact-variant chips (e.g. mail / linkedin). */
  onChipClick?: (label: string) => void;
}

interface DragState {
  label: string;
  pointerId: number;
  startX: number;
  startY: number;
  baseX: number;
  baseY: number;
}

function ChipIcon({ label }: { label: string }) {
  const common = { width: 21, height: 21 };
  switch (label) {
    case "linkedin":
      return <LinkedInIcon {...common} />;
    case "instagram":
      return <InstagramIcon {...common} />;
    case "telegram":
      return <Send {...common} strokeWidth={2.4} />;
    default:
      return <Mail {...common} strokeWidth={2.4} />;
  }
}

/**
 * The floating technology / contact chips from the reference.
 * Each chip can be dragged around its field (mouse / pen); positions reset
 * whenever the timeline moves to another stop.
 */
export function ChipField({ chips, variant = "tech", onChipClick }: ChipFieldProps) {
  const [offsets, setOffsets] = useState<Record<string, { x: number; y: number }>>({});
  const [dragging, setDragging] = useState<string | null>(null);
  const dragRef = useRef<DragState | null>(null);

  const onPointerDown = (e: ReactPointerEvent<HTMLButtonElement>, chip: Chip) => {
    if (variant === "contact") return;
    if (e.pointerType === "touch" || e.button !== 0) return;
    const base = offsets[chip.label] ?? { x: 0, y: 0 };
    dragRef.current = {
      label: chip.label,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      baseX: base.x,
      baseY: base.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(chip.label);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = Math.max(-130, Math.min(130, drag.baseX + e.clientX - drag.startX));
    const dy = Math.max(-95, Math.min(95, drag.baseY + e.clientY - drag.startY));
    setOffsets((prev) => ({ ...prev, [drag.label]: { x: dx, y: dy } }));
  };

  const endDrag = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setDragging(null);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div className={cn("chipField", variant === "contact" && "chipFieldContact")} aria-hidden="true">
      {chips.map((chip, index) => {
        const off = offsets[chip.label] ?? { x: 0, y: 0 };
        const style = {
          left: `calc(50% + ${chip.x}%)`,
          top: `calc(50% + ${chip.y}%)`,
          "--rot": `${chip.rot}deg`,
          "--dx": `${off.x}px`,
          "--dy": `${off.y}px`,
          animationDelay: `${0.34 + index * 0.055}s`,
        } as CSSProperties;
        return (
          <div
            key={chip.label}
            className={cn("chipSlot", chip.hideOnMobile && "chipHideMobile")}
            style={style}
          >
            <button
              type="button"
              tabIndex={-1}
              className={cn(
                "dot-chip",
                variant === "contact" && "iconChip",
                variant === "contact" && chip.label === "mail" && "accentChip",
                variant === "tech" && "techChip",
                dragging === chip.label && "isDragging",
              )}
              onPointerDown={(e) => onPointerDown(e, chip)}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onClick={() => variant === "contact" && onChipClick?.(chip.label)}
            >
              {variant === "contact" ? (
                <ChipIcon label={chip.label} />
              ) : (
                <>
                  <span className="chipDot" />
                  <span className="chipLabel">{chip.label}</span>
                </>
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
}
