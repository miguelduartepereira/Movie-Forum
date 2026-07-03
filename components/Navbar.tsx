import { Clapperboard } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUserFavorites } from "@/lib/threads";
import NavUserMenu from "./NavUserMenu";
import NavLinks from "./NavLinks";
import ThemeToggle from "./ThemeToggle";
import NavSearch from "./NavSearch";
import NavNotifications from "./NavNotifications";

export default async function Navbar() {
  const session = await auth();
  const userId = session?.user?.id ?? null;
  const [avatarUrl, favorites] = await Promise.all([
    userId
      ? prisma.user
          .findUnique({ where: { id: userId }, select: { avatarUrl: true } })
          .then((u) => u?.avatarUrl ?? null)
      : Promise.resolve(null),
    userId ? getUserFavorites(userId) : Promise.resolve([]),
  ]);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-black/5 bg-white px-6 dark:border-white/10 dark:bg-neutral-900">
      <div className="flex items-center gap-8">
        <a href="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-500 text-white">
            <Clapperboard size={18} />
          </span>
          <span className="text-lg font-semibold tracking-tight dark:text-neutral-100">
            MovieForum
          </span>
        </a>
        <NavLinks />
      </div>

      <div className="flex items-center gap-5">
        <ThemeToggle />
        <NavSearch />
        <NavNotifications favorites={favorites} userId={userId} />
        {session?.user ? (
          <NavUserMenu
            username={session.user.name ?? "User"}
            email={session.user.email ?? ""}
            avatarUrl={avatarUrl}
          />
        ) : (
          <div className="flex items-center gap-3 text-sm font-medium">
            <a
              href="/login"
              className="text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-neutral-100"
            >
              Log in
            </a>
            <a
              href="/register"
              className="rounded-md bg-orange-500 px-3 py-1.5 text-white hover:bg-orange-600"
            >
              Sign up
            </a>
          </div>
        )}
      </div>
    </header>
  );
}
