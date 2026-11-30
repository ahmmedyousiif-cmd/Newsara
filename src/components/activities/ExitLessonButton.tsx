"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { PremiumTTSManager } from "@/utils/PremiumTTSManager";

const subscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

type ExitLessonButtonProps = {
  /** Optional href override when user confirms exit (defaults to "/"). */
  href?: string;
  /** Optional callback before navigating away. */
  onBeforeExit?: () => void;
};

export function ExitLessonButton({
  href = "/",
  onBeforeExit,
}: ExitLessonButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const isClient = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const handleConfirmExit = () => {
    setOpen(false);
    PremiumTTSManager.cancel();
    onBeforeExit?.();
    router.push(href);
  };

  return (
    <>
      <button
        type="button"
        aria-label="رجوع"
        onClick={() => setOpen(true)}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-apricot-deep transition-transform active:scale-95 dark:text-apricot"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden
        >
          <path
            d="M9 5l7 7-7 7"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {isClient
        ? createPortal(
            <AnimatePresence>
              {open ? (
                <motion.div
                  dir="rtl"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="exit-lesson-title"
                  aria-describedby="exit-lesson-desc"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  onClick={() => setOpen(false)}
                  className="fixed inset-0 z-[90] flex items-end justify-center bg-black/45 p-4 backdrop-blur-[2px] sm:items-center"
                >
                  <motion.div
                    initial={{ opacity: 0, y: 18, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 12, scale: 0.98 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                    onClick={(event) => event.stopPropagation()}
                    className="w-full max-w-sm rounded-3xl border border-card-border bg-card p-5 shadow-xl dark:border-[#37464F] dark:bg-[#1F2E35]"
                  >
                    <h3
                      id="exit-lesson-title"
                      className="text-center text-xl font-extrabold text-slate-900 dark:text-white"
                    >
                      هل تريد الخروج من الدرس؟
                    </h3>
                    <p
                      id="exit-lesson-desc"
                      className="mt-2 text-center text-sm font-medium leading-relaxed text-slate-600 dark:text-slate-300"
                    >
                      سيتم فقدان تقدمك الحالي في هذا الدرس إذا خرجت الآن.
                    </p>

                    <div className="mt-5 flex flex-col gap-2.5">
                      <button
                        type="button"
                        onClick={() => setOpen(false)}
                        className="flex min-h-12 w-full items-center justify-center rounded-2xl bg-apricot text-base font-extrabold text-white shadow-sm transition-transform active:scale-[0.98] dark:bg-apricot-deep"
                      >
                        متابعة الدرس
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmExit}
                        className="flex min-h-12 w-full items-center justify-center rounded-2xl border-2 border-error/35 bg-error/10 text-base font-extrabold text-error transition-transform active:scale-[0.98]"
                      >
                        الخروج من الدرس
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </>
  );
}
