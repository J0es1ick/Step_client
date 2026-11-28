import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "../hooks/useOrbitSpring";
import Icon from "./Icon";
export default function Modal({
  children,
  title,
  onClose,
  drawer = false,
  wide = false,
  className = "",
}: {
  children: React.ReactNode;
  title: string;
  onClose: () => void;
  drawer?: boolean;
  wide?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>();
  const reduced = useReducedMotion();
  const close = () => {
    if (closing) return;
    if (reduced) return onClose();
    setClosing(true);
    closeTimer.current = setTimeout(onClose, 220);
  };
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    ref.current?.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(closeTimer.current);
      document.body.style.overflow = old;
      previous?.focus();
    };
  }, []);
  return createPortal(
    <dialog
      ref={ref}
      aria-label={title}
      className={`modal ${className} ${drawer ? "drawer" : ""} ${wide ? "modal-wide" : ""} ${closing ? "is-closing" : ""}`}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          const r = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < r.left ||
            event.clientX > r.right ||
            event.clientY < r.top ||
            event.clientY > r.bottom
          )
            close();
        }
      }}
    >
      <button
        className="icon-button modal-close"
        aria-label="Закрыть"
        onClick={close}
      >
        <Icon name="close" />
      </button>
      {children}
    </dialog>,
    document.body,
  );
}
