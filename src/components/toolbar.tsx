"use client";

import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="relative grid size-7 place-items-center rounded-md text-muted transition hover:bg-line/60 hover:text-fg active:scale-90"
    >
      {children}
    </button>
  );
}

/** Swap a pair of icons with a quick rotate + scale instead of a hard cut. */
const swapIcon = "absolute size-3.5 transition-[transform,opacity] duration-300 ease-out-soft";

export function Toolbar() {
  const { resolvedTheme, setTheme } = useTheme();

  const switchTheme = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    const apply = () => {
      // freeze CSS transitions so every colour flips at once (no staggered fades)
      const freeze = document.createElement("style");
      freeze.textContent = "*,*::before,*::after{transition:none!important}";
      document.head.appendChild(freeze);
      requestAnimationFrame(() => requestAnimationFrame(() => freeze.remove()));

      // set the class directly so the new frame is ready for the transition snapshot
      document.documentElement.classList.remove("light", "dark");
      document.documentElement.classList.add(next);
      document.documentElement.style.colorScheme = next;
      flushSync(() => setTheme(next));
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduce) {
      apply();
      return;
    }

    // circular reveal growing out of the toggle button
    const box = e.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    const transition = document.startViewTransition(apply);
    transition.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        {
          duration: 550,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    });
  };

  return (
    <div className="flex items-center gap-0.5">
      <IconButton label="Toggle theme" onClick={switchTheme}>
        <Sun className={`${swapIcon} scale-50 -rotate-90 opacity-0 dark:scale-100 dark:rotate-0 dark:opacity-100`} />
        <Moon className={`${swapIcon} scale-100 rotate-0 opacity-100 dark:scale-50 dark:rotate-90 dark:opacity-0`} />
      </IconButton>
    </div>
  );
}
