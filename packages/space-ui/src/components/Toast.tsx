"use client";
import type * as React from "react";
import { forwardRef, useEffect, useState, type ReactNode } from "react";
import { cx } from "./propShared";
import { XIcon } from "./icons";
import styles from "./Toast.module.scss";

export type ToastVariant = "info" | "warning" | "alert";

/**
 * Where the bar sits.
 *
 * `static` takes it out of fixed positioning and leaves it in normal flow,
 * which is how an application shows more than one: wrap them in a container
 * you position yourself, and they stack inside it in the order you render
 * them. The library deliberately owns no queue — see the note on the
 * component below.
 */
export type ToastPlacement = "bottom" | "top" | "static";

/**
 * How loudly each variant announces itself. Same table as Message.
 *
 * `alert` is assertive and interrupts whatever a screen reader is saying,
 * which is right for something already wrong and wrong for everything else.
 * A toast is not a dialog: it never takes focus and never traps it, so a
 * reader mid-task is told without being stopped.
 */
const ROLES: Record<ToastVariant, { role: string; live?: "polite" }> = {
  info: { role: "status", live: "polite" },
  warning: { role: "status", live: "polite" },
  alert: { role: "alert" },
};

export interface ToastProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Whether the bar is showing. The application owns this: there is no
   *  internal open state, no timer and no queue. */
  open: boolean;
  /** Called with `false` when the reader dismisses the bar. Required,
   *  because a dismiss button the application cannot answer is a button that
   *  does nothing. Persisting the dismissal — a cookie, a user record,
   *  localStorage — is the application's to decide; the library writes to no
   *  storage. */
  onOpenChange: (open: boolean) => void;
  /** Which edge it pins to, or `static` to position it yourself. Default
   *  `bottom`. */
  placement?: ToastPlacement;
  /** Which message this is. `info` states something, `warning` flags a risk
   *  worth acting on, `alert` reports something already wrong. Default
   *  `info`. */
  variant?: ToastVariant;
  /** An optional bold line above the body. Omit for a single-line message. */
  title?: ReactNode;
  /** An optional glyph before the message. There is none by default, unlike
   *  `Message`: a toast is a line of prose with somewhere to go, and a glyph
   *  in front of it reads as a severity it usually is not claiming. Pass one
   *  when the message is genuinely a warning or a failure. */
  icon?: ReactNode;
  /** Accessible name for the dismiss button. Default `"Dismiss"`. */
  dismissLabel?: string;
  /** The message. Put a `Link` in here for somewhere to go. */
  children?: ReactNode;
}

/**
 * A message pinned to the top or bottom of the page, which the reader can
 * dismiss and which slides away when they do.
 *
 * For a standing notice — updated terms, a maintenance window, a cookie
 * choice — rather than a reaction to something the reader just did. For a
 * message that belongs in the page's own flow, use `Message`; for a decision
 * the reader has to make before continuing, `AlertDialog`.
 *
 * **It owns one message, not a collection.** There is no provider to mount,
 * no queue, no auto-dismiss timer and no imperative `toast()` call. Showing
 * it is a prop, so the state lives where the rest of your application state
 * already lives. To show several, render several inside a container you
 * position, with `placement="static"`, and order them yourself — stacking is
 * a layout decision, and the library does not have your layout.
 *
 * It rises in from whichever edge it pins to and slides back out through that
 * same edge when dismissed, travelling its own height rather than the library
 * reveal's eight pixels — a notice that leaves the way it arrived, rather
 * than one that vanishes on the spot. It otherwise uses the shared reveal, so
 * `prefers-reduced-motion` is honoured by the same code as everything else: a
 * reader who asked for no motion gets a short fade and no travel. A `static`
 * toast keeps the small travel, having no edge to leave through.
 *
 * The slide is a transition rather than an endless animation, so
 * `data-sp-motion="off"` correctly leaves it alone — pausing it would strand
 * the bar mid-slide.
 *
 * @example
 * const [open, setOpen] = useState(true);
 *
 * <Toast open={open} onOpenChange={setOpen}>
 *   We've updated our terms. <Link href="/terms">Read what changed</Link>
 * </Toast>
 */
export const Toast = forwardRef<HTMLDivElement, ToastProps>(function Toast(
  {
    open,
    onOpenChange,
    placement = "bottom",
    variant = "info",
    title,
    icon,
    dismissLabel = "Dismiss",
    className,
    children,
    ...rest
  },
  ref,
) {
  // Nothing renders until the first open, so a page whose toast never shows
  // pays nothing for it — the same bargain Dialog makes. From then on the
  // element stays mounted, which is what lets it transition out instead of
  // vanishing: the shared reveal holds `display` through the fade.
  const [everOpened, setEverOpened] = useState(open);
  useEffect(() => {
    if (open) setEverOpened(true);
  }, [open]);

  const { role, live } = ROLES[variant];

  if (!everOpened) return null;

  return (
    <div
      {...rest}
      ref={ref}
      role={role}
      aria-live={live}
      data-open={open ? "true" : "false"}
      data-placement={placement}
      className={cx(styles.toast, styles[variant], className)}
    >
      <div className={styles.inner}>
        {icon != null && (
          <span className={styles.icon} aria-hidden="true">
            {icon}
          </span>
        )}
        <div className={styles.body}>
          {title != null && <p className={styles.title}>{title}</p>}
          {children != null && <div className={styles.text}>{children}</div>}
        </div>
        <button
          type="button"
          className={styles.dismiss}
          aria-label={dismissLabel}
          onClick={() => onOpenChange(false)}
        >
          <XIcon />
        </button>
      </div>
    </div>
  );
});
