"use client";

import { useEffect } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { RefObject } from "react";
import styles from "./SocialLinksDock.module.css";

const socialLinks = [
    {
        name: "Instagram",
        icon: "instagram",
        href: "https://instagram.com/na_yrsa__",
        username: "@na_yrsa__",
    },
    {
        name: "GitHub",
        icon: "github",
        href: "https://github.com/Kaa-n",
        username: "Kaa-n",
    },
    {
        name: "LinkedIn",
        icon: "linkedin",
        href: "https://www.linkedin.com/in/udhena-yurisaram-9a6815453",
        username: "Udhena Yurisaram",
    },
] as const;

type SocialIconName = (typeof socialLinks)[number]["icon"];

type NavigationLink = {
    label: string;
    href: string;
};

function SocialIcon({ name }: { name: SocialIconName }) {
    if (name === "instagram") {
        return (
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect
                    x="3"
                    y="3"
                    width="18"
                    height="18"
                    rx="5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                />
                <circle
                    cx="12"
                    cy="12"
                    r="4"
                    stroke="currentColor"
                    strokeWidth="1.8"
                />
                <circle cx="17.5" cy="6.7" r="1.1" fill="currentColor" />
            </svg>
        );
    }

    if (name === "github") {
        return (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.387.6.11.82-.26.82-.577v-2.234c-3.338.726-4.043-1.416-4.043-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.09-.745.083-.729.083-.729 1.205.084 1.84 1.237 1.84 1.237 1.07 1.835 2.807 1.305 3.492.998.108-.776.418-1.305.762-1.605-2.665-.3-5.467-1.334-5.467-5.931 0-1.31.467-2.38 1.236-3.22-.124-.303-.536-1.523.117-3.176 0 0 1.008-.322 3.3 1.23a11.5 11.5 0 0 1 6 0c2.291-1.552 3.297-1.23 3.297-1.23.655 1.653.243 2.873.12 3.176.77.84 1.235 1.91 1.235 3.22 0 4.61-2.807 5.628-5.478 5.922.43.372.823 1.102.823 2.222v3.293c0 .32.216.694.825.576C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12Z" />
            </svg>
        );
    }

    return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.44-2.13 2.94v5.67H9.37V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.59 0 4.26 2.36 4.26 5.43zM5.36 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12M7.14 20.45H3.58V9h3.56zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.44c.98 0 1.79-.77 1.79-1.72V1.72C24 .77 23.2 0 22.22 0z" />
        </svg>
    );
}

function updateParallax(event: ReactPointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;

    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
    const element = event.currentTarget;

    element.style.setProperty("--tilt-x", `${x * 7}deg`);
    element.style.setProperty("--tilt-y", `${-y * 7}deg`);
    element.style.setProperty("--shift-x", `${x * 2}px`);
    element.style.setProperty("--shift-y", `${y * 2}px`);
}

function resetParallax(event: ReactPointerEvent<HTMLElement>) {
    const element = event.currentTarget;
    element.style.setProperty("--tilt-x", "0deg");
    element.style.setProperty("--tilt-y", "0deg");
    element.style.setProperty("--shift-x", "0px");
    element.style.setProperty("--shift-y", "0px");
}

export default function SocialLinksDock({
    dockRef,
    navigationLinks = [],
    showSocialProfiles = true,
    variant = "social",
    onAudioEnter,
    onAudioLeave,
}: {
    dockRef: RefObject<HTMLElement | null>;
    navigationLinks?: NavigationLink[];
    showSocialProfiles?: boolean;
    variant?: "social" | "portfolio";
    onAudioEnter?: (event: ReactPointerEvent<HTMLElement>) => void;
    onAudioLeave?: () => void;
}) {
    useEffect(() => {
        if (variant !== "portfolio") return;

        const dock = dockRef.current;
        if (!dock) return;

        const slowWheelScroll = (event: WheelEvent) => {
            if (event.ctrlKey || event.deltaY === 0) return;

            event.preventDefault();
            window.scrollBy(0, event.deltaY * 0.2);
        };

        dock.addEventListener("wheel", slowWheelScroll, { passive: false });
        return () => dock.removeEventListener("wheel", slowWheelScroll);
    }, [dockRef, variant]);

    const dockContent = (
        <div className={styles.panel}>
            {showSocialProfiles && (
                <div className={styles.profilePlaceholders}>
                    {socialLinks.map((link) => (
                        <a
                            className={styles.profilePlaceholder}
                            href={link.href}
                            key={link.name}
                            rel="noreferrer"
                            target="_blank"
                        >
                            <SocialIcon name={link.icon} />
                            <span className={styles.profileText}>
                                <span className={styles.profileName}>{link.name}</span>
                                <span className={styles.profileStatus}>{link.username}</span>
                            </span>
                        </a>
                    ))}
                </div>
            )}

            {navigationLinks.length > 0 && (
                <div className={styles.navigationLinks}>
                    {navigationLinks.map((link) => (
                        <a
                            className={styles.navigationLink}
                            href={link.href}
                            key={link.href}
                        >
                            {link.label}
                        </a>
                    ))}
                </div>
            )}
        </div>
    );

    const scrollHint = variant === "portfolio" && (
        <div className={styles.scrollHint}>
            <span>scroll</span>
            <svg
                aria-hidden="true"
                className={styles.scrollArrow}
                viewBox="0 0 16 16"
                fill="none"
            >
                <path
                    d="M8 2.5v10m0 0 4-4m-4 4-4-4"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                />
            </svg>
        </div>
    );

    const dockProps = {
        className: `${styles.dock} ${
            variant === "portfolio" ? styles.portfolioDock : ""
        }`,
        onPointerMove: updateParallax,
        onPointerEnter: onAudioEnter,
        onPointerLeave: (event: ReactPointerEvent<HTMLElement>) => {
            resetParallax(event);
            onAudioLeave?.();
        },
        ref: dockRef,
    };

    if (navigationLinks.length > 0) {
        return (
            <nav aria-label="Portfolio navigation" {...dockProps}>
                {dockContent}
                {scrollHint}
            </nav>
        );
    }

    return (
        <aside aria-label="Social profile placeholders" {...dockProps}>
            {dockContent}
        </aside>
    );
}