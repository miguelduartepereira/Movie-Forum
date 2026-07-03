"use client";

import { useEffect } from "react";

export const seenKey = (userId: string) => `mf_notif_seen_${userId}`;

export default function MarkThreadSeen({
  threadId,
  lastActivityAt,
  userId,
}: {
  threadId: string;
  lastActivityAt: Date;
  userId: string;
}) {
  useEffect(() => {
    try {
      const key = seenKey(userId);
      const raw = localStorage.getItem(key);
      const seen: Record<string, string> = raw ? JSON.parse(raw) : {};
      seen[threadId] = new Date(lastActivityAt).toISOString();
      localStorage.setItem(key, JSON.stringify(seen));
    } catch {}
  }, [threadId, lastActivityAt, userId]);

  return null;
}
