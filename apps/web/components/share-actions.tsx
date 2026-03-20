"use client";

import { useMemo, useState } from "react";

function getBaseUrl() {
  if (typeof window !== "undefined") {
    return window.location.origin;
  }

  return process.env.NEXT_PUBLIC_APP_URL ?? "http://127.0.0.1:3000";
}

export function ShareActions({
  slug,
  title
}: {
  slug: string;
  title: string;
}) {
  const [message, setMessage] = useState<string | null>(null);

  const shareUrl = useMemo(() => {
    return new URL(`/events/${slug}`, getBaseUrl()).toString();
  }, [slug]);

  const shareText = useMemo(() => {
    return `Join me for ${title} on Turf`;
  }, [title]);

  const whatsappUrl = useMemo(() => {
    return `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`;
  }, [shareText, shareUrl]);

  const telegramUrl = useMemo(() => {
    return `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`;
  }, [shareText, shareUrl]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setMessage("Link copied. Drop it in WhatsApp, Insta bio, or anywhere.");
    } catch {
      setMessage("Copy failed. Use the link field below.");
    }
  }

  async function nativeShare() {
    if (!navigator.share) {
      await copyLink();
      return;
    }

    try {
      await navigator.share({
        title,
        text: shareText,
        url: shareUrl
      });
      setMessage("Share sheet opened.");
    } catch {
      setMessage(null);
    }
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={copyLink}
          className="rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-clay transition hover:bg-white/10"
        >
          Copy share link
        </button>
        <button
          type="button"
          onClick={nativeShare}
          className="rounded-full bg-flare px-5 py-3 text-sm font-semibold text-white transition hover:bg-flare/90"
        >
          Share via apps
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          className="rounded-full border border-white/20 px-5 py-3 text-center text-sm font-semibold text-clay transition hover:bg-white/10"
        >
          Share on WhatsApp
        </a>
        <a
          href={telegramUrl}
          target="_blank"
          rel="noreferrer"
          className="rounded-full border border-white/20 px-5 py-3 text-center text-sm font-semibold text-clay transition hover:bg-white/10"
        >
          Share on Telegram
        </a>
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
        <p className="text-xs uppercase tracking-[0.18em] text-clay/55">Shareable link</p>
        <p className="mt-2 break-all text-sm text-clay/82">{shareUrl}</p>
      </div>

      {message ? (
        <p className="text-sm text-clay/78">{message}</p>
      ) : (
        <p className="text-sm text-clay/62">
          `Share via apps` opens your phone or browser native share menu when supported.
        </p>
      )}
    </div>
  );
}
