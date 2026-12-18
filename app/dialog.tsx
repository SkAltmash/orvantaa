import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { ChevronLeft, X } from "lucide-react";

type Props = {
  label: string;
  close: () => void;
  back?: () => void;
  children: ReactNode;
};

export function Dialog({ label, close, back, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ y: number; time: number; pointer: number } | null>(null);
  const outside = useRef(false);

  useEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, []);

  function dismiss() {
    const node = ref.current!;
    if (node.dataset.closing) return;
    if (!window.matchMedia("(max-width: 960px) and (prefers-reduced-motion: no-preference)").matches) {
      close();
      return;
    }
    node.dataset.closing = "true";
    const exit = node.animate(
      [{ transform: getComputedStyle(node).transform }, { transform: "translateY(100%)" }],
      { duration: 190, easing: "ease-in", fill: "forwards" },
    );
    exit.onfinish = () => {
      if (node.open) close();
    };
  }

  function release(e: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || e.pointerId !== start.pointer) return;
    drag.current = null;
    const node = ref.current!;
    const distance = e.clientY - start.y;
    const fast = distance > 38 && distance / Math.max(1, e.timeStamp - start.time) > 0.55;
    if (e.type === "pointerup" && (distance > Math.min(node.offsetHeight * 0.28, 135) || fast)) {
      dismiss();
    } else {
      node.style.transition = "transform 200ms ease-out";
      node.style.transform = "";
    }
  }

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        if (back) back();
        else dismiss();
      }}
      onPointerDown={(e) => {
        outside.current = e.target === ref.current;
      }}
      onClick={(e) => {
        if (outside.current && e.target === ref.current) dismiss();
      }}
    >
      <div className="sheetBar">
        {back && (
          <button className="icon sheetBack" aria-label="Back" onClick={back}>
            <ChevronLeft />
          </button>
        )}
        <div
          className="grip"
          aria-hidden="true"
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { y: e.clientY, time: e.timeStamp, pointer: e.pointerId };
            ref.current!.style.transition = "none";
          }}
          onPointerMove={(e) => {
            const start = drag.current;
            if (!start || start.pointer !== e.pointerId) return;
            ref.current!.style.transform = "translateY(" + Math.max(0, e.clientY - start.y) + "px)";
          }}
          onPointerUp={release}
          onPointerCancel={release}
          onLostPointerCapture={release}
        />
        <button className="icon close" aria-label="Close" onClick={dismiss}>
          <X />
        </button>
      </div>
      <div className="inner">{children}</div>
    </dialog>
  );
}
