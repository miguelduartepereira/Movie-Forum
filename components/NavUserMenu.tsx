"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import Avatar from "./Avatar";

export default function NavUserMenu({
  username,
  email,
  avatarUrl,
}: {
  username: string;
  email: string;
  avatarUrl?: string | null;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <a href={`/profile/${username}`} aria-label="View your profile">
        <Avatar name={username} seed={username} size={36} avatarUrl={avatarUrl} />
      </a>
      <a href={`/profile/${username}`} className="hidden leading-tight hover:underline sm:block">
        <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">{username}</p>
        <p className="text-xs text-neutral-400">{email}</p>
      </a>
      <button
        aria-label="Log out"
        onClick={() => signOut({ callbackUrl: "/login" })}
        className="ml-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
      >
        <LogOut size={18} />
      </button>
    </div>
  );
}
