'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { Check, Instagram, Mail, MessageCircle, Phone } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { useIsland } from '@/context/IslandContext';
import { trackEvent } from '@/lib/analytics';
import {
  buildCallHref,
  buildWhatsappUrl,
  copyToClipboard,
} from '@/lib/contact';

const SPRING_TRANSITION = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 32,
  mass: 0.9,
};

interface TrayProps {
  readonly id: string;
  readonly pathname: string;
  readonly currentService: string | null;
  readonly reducedMotion: boolean;
  readonly onAnnounce: (message: string) => void;
  readonly onClose: () => void;
}

export function Tray({
  id,
  pathname,
  currentService,
  reducedMotion,
  onAnnounce,
  onClose,
}: TrayProps) {
  const { notify } = useIsland();
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);

  const callHref = buildCallHref(siteConfig.site.bookCallUrl);
  const whatsappHref = buildWhatsappUrl({
    whatsappUrl: siteConfig.site.whatsappUrl,
    whatsappNumber: siteConfig.site.whatsappNumber,
    name: siteConfig.site.name,
    defaultMessage: siteConfig.site.whatsappDefaultMessage,
    serviceMessageTemplate: siteConfig.site.whatsappServiceMessageTemplate,
    currentService,
  });

  useEffect(() => {
    itemRefs.current[0]?.focus();
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    const ok = await copyToClipboard(siteConfig.site.email);
    trackEvent('cta_email_copy', { pathname });
    if (!ok) {
      return;
    }

    setCopied(true);
    onAnnounce(siteConfig.copy.announcements.copied);
    notify('✓ Email copied to clipboard', 'purple');

    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, siteConfig.copy.copiedDurationMs);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const controls = itemRefs.current.filter(
      (node): node is HTMLElement => node !== null,
    );
    const count = controls.length;
    if (count === 0) {
      return;
    }

    const currentIdx = controls.findIndex(
      (node) => node === document.activeElement,
    );

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      controls[(currentIdx + 1) % count]?.focus();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      controls[(currentIdx - 1 + count) % count]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      controls[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      controls[count - 1]?.focus();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    }
  };

  const itemVariants = (index: number) => ({
    initial: reducedMotion ? { opacity: 1 } : { opacity: 0, x: 10, scale: 0.88 },
    animate: { opacity: 1, x: 0, scale: 1 },
    exit: reducedMotion ? { opacity: 0 } : { opacity: 0, x: 6, scale: 0.9 },
    transition: reducedMotion
      ? { duration: 0 }
      : { ...SPRING_TRANSITION, delay: index * 0.04 },
  });

  return (
    <div
      id={id}
      role="group"
      aria-label={siteConfig.copy.openTrayLabel}
      onKeyDown={handleKeyDown}
      className="relative z-10 flex h-full w-full items-center gap-1 px-1"
    >
      {/* Primary WhatsApp Pill */}
      <m.div {...itemVariants(0)} className="flex h-9 min-w-0 flex-1">
        <a
          ref={(el) => {
            itemRefs.current[0] = el;
          }}
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackEvent('cta_whatsapp', {
              pathname,
              service: currentService ?? undefined,
            })
          }
          className="capsule-control capsule-hit-44 flex h-9 w-full min-w-0 items-center gap-2 rounded-full px-3 transition-opacity duration-150 hover:opacity-90"
          style={{
            backgroundColor: 'var(--glass-primary-bg)',
            color: 'var(--glass-primary-fg)',
          }}
        >
          <MessageCircle
            size={15}
            strokeWidth={1.65}
            aria-hidden="true"
            className="shrink-0"
          />
          <span className="flex min-w-0 flex-1 flex-col justify-center leading-none">
            <span
              className="truncate text-[9.5px] font-medium leading-[1.15]"
              style={{ color: 'var(--glass-primary-sub)' }}
            >
              {siteConfig.status.label}
            </span>
            <span className="relative block h-[14px] overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <m.span
                  key={copied ? 'copied' : 'whatsapp'}
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
                  transition={{ duration: reducedMotion ? 0 : 0.16 }}
                  className="block truncate text-[13px] font-medium leading-[14px] tracking-[-0.01em]"
                >
                  {copied
                    ? siteConfig.copy.copiedLabel
                    : siteConfig.copy.whatsappLabel}
                </m.span>
              </AnimatePresence>
            </span>
          </span>
        </a>
      </m.div>

      {/* Email Copy Circle */}
      <m.div {...itemVariants(1)} className="flex h-9 w-9 shrink-0">
        <button
          ref={(el) => {
            itemRefs.current[1] = el;
          }}
          type="button"
          onClick={handleCopyEmail}
          aria-label={
            copied ? siteConfig.copy.copiedLabel : siteConfig.copy.copyEmailLabel
          }
          className="capsule-control capsule-hit-44 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors duration-200"
          style={{
            color: 'var(--glass-fg)',
            backgroundColor: 'var(--glass-circle-bg)',
          }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <m.span
              key={copied ? 'check' : 'mail'}
              initial={
                reducedMotion
                  ? { opacity: 1, scale: 1 }
                  : { opacity: 0, scale: 0.7 }
              }
              animate={{ opacity: 1, scale: 1 }}
              exit={
                reducedMotion
                  ? { opacity: 1, scale: 1 }
                  : { opacity: 0, scale: 0.7 }
              }
              transition={{ duration: reducedMotion ? 0 : 0.18 }}
              className="flex items-center justify-center"
            >
              {copied ? (
                <Check size={15} strokeWidth={1.7} aria-hidden="true" />
              ) : (
                <Mail size={15} strokeWidth={1.7} aria-hidden="true" />
              )}
            </m.span>
          </AnimatePresence>
        </button>
      </m.div>

      {/* Social Circle */}
      <m.div {...itemVariants(2)} className="flex h-9 w-9 shrink-0">
        <a
          ref={(el) => {
            itemRefs.current[2] = el;
          }}
          href={siteConfig.site.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={siteConfig.copy.instagramLabel}
          onClick={() => trackEvent('cta_instagram', { pathname })}
          className="capsule-control capsule-hit-44 flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-200"
          style={{
            color: 'var(--glass-fg)',
            backgroundColor: 'var(--glass-circle-bg)',
          }}
        >
          <Instagram size={15} strokeWidth={1.7} aria-hidden="true" />
        </a>
      </m.div>

      {/* Call / Direct Line Circle */}
      {callHref && (
        <m.div {...itemVariants(3)} className="flex h-9 w-9 shrink-0">
          <a
            ref={(el) => {
              itemRefs.current[3] = el;
            }}
            href={callHref}
            target={callHref.startsWith('http') ? '_blank' : undefined}
            rel={callHref.startsWith('http') ? 'noopener noreferrer' : undefined}
            aria-label={siteConfig.copy.callLabel}
            onClick={() => trackEvent('cta_call', { pathname })}
            className="capsule-control capsule-hit-44 flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-200"
            style={{
              color: 'var(--glass-fg)',
              backgroundColor: 'var(--glass-circle-bg)',
            }}
          >
            <Phone size={15} strokeWidth={1.7} aria-hidden="true" />
          </a>
        </m.div>
      )}
    </div>
  );
}
