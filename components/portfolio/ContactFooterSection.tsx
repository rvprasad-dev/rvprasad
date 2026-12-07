'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  ArrowUpRight01Icon,
  Copy01Icon,
  Tick02Icon,
  WhatsappIcon,
} from '@hugeicons/core-free-icons';
import { AnimatedContent } from '@/components/ui/AnimatedContent';
import { Magnet } from '@/components/ui/Magnet';
import { SectionHairline } from '@/components/ui/SectionHairline';
import { SpecularButton } from '@/components/ui/SpecularButton';
import { StatusMark } from '@/components/ui/StatusMark';
import { useIsland } from '@/context/IslandContext';
import { portfolioConfig } from '@/data/portfolio';
import { copyToClipboard } from '@/lib/contact';

interface ContactFooterSectionProps {
  readonly brief: string;
  readonly onBriefChange: (value: string) => void;
  readonly submitted: boolean;
  readonly onSubmittedChange: (value: boolean) => void;
  readonly briefRef: React.RefObject<HTMLTextAreaElement | null>;
}

export function ContactFooterSection({
  brief,
  onBriefChange,
  submitted,
  onSubmittedChange,
  briefRef,
}: ContactFooterSectionProps) {
  const { notify } = useIsland();
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [istTime, setIstTime] = useState('--:--:--');
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date());
        setIstTime(formatted);
      } catch {
        setIstTime('--:--:--');
      }
    };

    updateClock();
    const intervalId = window.setInterval(updateClock, 1000);
    return () => {
      window.clearInterval(intervalId);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    const ok = await copyToClipboard(portfolioConfig.profile.email);
    if (!ok) {
      return;
    }
    setCopied(true);
    notify('✓ Email copied to clipboard', 'purple');
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 1800);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !brief.trim()) {
      return;
    }
    onSubmittedChange(true);
    notify('✓ Project brief transmitted', 'cherry');
  };

  const whatsappUrl = portfolioConfig.profile.whatsappUrl;

  return (
    <section id="contact" className="relative pt-16 sm:pt-24">
      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-8 sm:pb-24">
        <AnimatedContent>
          <div className="mb-6 flex items-center justify-between gap-4">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
              04 // Direct Contact
            </p>
          </div>
          <SectionHairline className="mb-8" />
        </AnimatedContent>

        <AnimatedContent delay={0.06}>
          <div className="relative grid grid-cols-1 overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white/70 backdrop-blur-xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.85)] dark:border-white/[0.1] dark:bg-white/[0.04] dark:backdrop-blur-2xl dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.14)] lg:grid-cols-12">
            {/* Top 1px specular rim */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#C6A87C]/55 to-transparent dark:via-[#E5D3B3]/45"
            />

            {/* Left Split: Availability, Copy Email, WhatsApp, Socials */}
            <div className="flex flex-col justify-between gap-8 border-b border-[var(--border-grid)] p-5 sm:p-8 lg:col-span-5 lg:border-b-0 lg:border-r lg:p-10">
              <div className="space-y-6">
                <StatusMark
                  status="running"
                  label={portfolioConfig.profile.availabilityLabel}
                />

                <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-3xl">
                  Let&apos;s ship something decisive.
                </h2>

                <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Direct engineering communication without layers. Reach out via
                  email, WhatsApp, or send your scope brief directly.
                </p>

                <div className="flex flex-col gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-lg border border-[var(--border-grid)] bg-[var(--well)] px-4 py-2.5 text-left transition-colors hover:border-[#C6A87C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:border-[#A855F7]/60"
                  >
                    <span className="truncate font-mono text-xs text-[var(--ink-primary)]">
                      {portfolioConfig.profile.email}
                    </span>
                    <span className="ml-3 inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-medium text-[#C6A87C] dark:text-[#E5D3B3]">
                      {copied ? (
                        <>
                          <span>Copied ✓</span>
                          <HugeiconsIcon
                            icon={Tick02Icon}
                            size={14}
                            strokeWidth={2}
                          />
                        </>
                      ) : (
                        <>
                          <span>Copy Email</span>
                          <HugeiconsIcon
                            icon={Copy01Icon}
                            size={14}
                            strokeWidth={1.8}
                          />
                        </>
                      )}
                    </span>
                  </button>

                  <Magnet magnetStrength={4} padding={50} className="w-full">
                    <SpecularButton
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="secondary"
                      className="w-full justify-between"
                    >
                      <span className="inline-flex items-center gap-2">
                        <HugeiconsIcon
                          icon={WhatsappIcon}
                          size={16}
                          strokeWidth={1.8}
                        />
                        <span>WhatsApp Direct</span>
                      </span>
                      <HugeiconsIcon
                        icon={ArrowUpRight01Icon}
                        size={15}
                        strokeWidth={1.8}
                      />
                    </SpecularButton>
                  </Magnet>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-5 border-t border-[var(--border-grid)] pt-6">
                {portfolioConfig.profile.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1 font-mono text-xs text-[var(--ink-secondary)] transition-colors hover:text-[#C6A87C] dark:hover:text-[#E5D3B3]"
                  >
                    <span>{social.label}</span>
                    <HugeiconsIcon
                      icon={ArrowUpRight01Icon}
                      size={12}
                      strokeWidth={1.8}
                    />
                  </a>
                ))}
              </div>
            </div>

            {/* Right Split: 3-Field Project Form */}
            <div className="p-5 sm:p-8 lg:col-span-7 lg:p-10">
              {submitted ? (
                <div className="flex h-full min-h-[300px] flex-col items-start justify-center gap-4">
                  <StatusMark
                    status="done"
                    label="BRIEF_LOGGED · DISPATCH_CONFIRMED"
                    className="text-sm text-[var(--ink-primary)]"
                  />
                  <h3 className="text-xl font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
                    Thanks, {name}. Your brief is received.
                  </h3>
                  <p className="max-w-md text-sm leading-relaxed text-[var(--ink-secondary)]">
                    I review every technical brief personally at Ixoriee AI
                    Studio and respond within one business day (
                    {portfolioConfig.profile.timezone}).
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onSubmittedChange(false);
                      setName('');
                      setEmail('');
                      onBriefChange('');
                    }}
                    className="mt-2 min-h-[44px] cursor-pointer font-mono text-xs text-[var(--ink-secondary)] underline underline-offset-4 hover:text-[var(--ink-primary)]"
                  >
                    Send another brief
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="mb-2 block font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-secondary)]"
                      >
                        Name
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ada Lovelace"
                        className="min-h-[44px] w-full rounded-lg border border-[var(--border-grid)] bg-[var(--well)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)]/60 focus:border-[#C6A87C] focus:outline-none dark:border-white/[0.08] dark:bg-white/[0.03] dark:focus:border-[#A855F7]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="mb-2 block font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-secondary)]"
                      >
                        Email
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="ada@company.com"
                        className="min-h-[44px] w-full rounded-lg border border-[var(--border-grid)] bg-[var(--well)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)]/60 focus:border-[#C6A87C] focus:outline-none dark:border-white/[0.08] dark:bg-white/[0.03] dark:focus:border-[#A855F7]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-brief"
                      className="mb-2 block font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-secondary)]"
                    >
                      Project Brief
                    </label>
                    <textarea
                      ref={briefRef}
                      id="contact-brief"
                      name="brief"
                      required
                      rows={5}
                      value={brief}
                      onChange={(e) => onBriefChange(e.target.value)}
                      placeholder="Outline your product goals, target timeline, and key constraints..."
                      className="w-full resize-y rounded-lg border border-[var(--border-grid)] bg-[var(--well)] px-3.5 py-3 text-sm leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)]/60 focus:border-[#C6A87C] focus:outline-none dark:border-white/[0.08] dark:bg-white/[0.03] dark:focus:border-[#A855F7]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-4 pt-1">
                    <Magnet magnetStrength={4} padding={50}>
                      <SpecularButton type="submit">
                        <span>Transmit Brief</span>
                      </SpecularButton>
                    </Magnet>
                  </div>
                </form>
              )}
            </div>
          </div>
        </AnimatedContent>
      </div>

      {/* Telemetry Footer */}
      <footer className="border-t border-[var(--border-grid)] bg-[var(--bg)]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 py-6 font-mono text-xs text-[var(--ink-secondary)] sm:flex-row sm:items-center sm:px-8">
          <div className="flex items-center gap-4">
            <span className="tabular-nums text-[var(--ink-primary)]">
              {istTime} {portfolioConfig.profile.timezone}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[#C6A87C] dark:text-[#E5D3B3]">
              {portfolioConfig.profile.version}
            </span>
          </div>
          <p>{portfolioConfig.profile.copyright}</p>
        </div>
      </footer>
    </section>
  );
}
