import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export const THREADS_PAGE_SIZE = 5;
export const REPLIES_PAGE_SIZE = 5;

export type ThreadSort = "newest" | "comments" | "views";

export async function getThreadsPage({
  page,
  sort = "newest",
  genre,
  userId,
}: {
  page: number;
  sort?: ThreadSort;
  genre?: string;
  userId?: string | null;
}) {
  const where: Prisma.ThreadWhereInput = genre
    ? { movie: { genres: { has: genre } } }
    : {};

  const orderBy: Prisma.ThreadOrderByWithRelationInput =
    sort === "comments"
      ? { comments: { _count: "desc" } }
      : sort === "views"
        ? { views: { _count: "desc" } }
        : { lastActivityAt: "desc" };

  const totalCount = await prisma.thread.count({ where });
  const totalPages = Math.max(1, Math.ceil(totalCount / THREADS_PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const skip = (currentPage - 1) * THREADS_PAGE_SIZE;

  const threads = await prisma.thread.findMany({
    where,
    orderBy,
    skip,
    take: THREADS_PAGE_SIZE,
    include: {
      author: { select: { username: true, avatarUrl: true } },
      movie: true,
      _count: { select: { comments: true, favorites: true, views: true } },
      favorites: userId ? { where: { userId }, select: { userId: true } } : false,
      comments: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: {
          createdAt: true,
          author: { select: { username: true, avatarUrl: true } },
        },
      },
    },
  });

  return { threads, totalCount, totalPages, currentPage };
}

export async function getThreadById(id: string, userId?: string | null) {
  return prisma.thread.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, username: true, avatarUrl: true } },
      movie: true,
      _count: { select: { favorites: true, views: true, comments: true } },
      favorites: userId ? { where: { userId }, select: { userId: true } } : false,
    },
  });
}

export async function getThreadReplies(threadId: string, page: number) {
  const totalCount = await prisma.comment.count({ where: { threadId } });
  const totalPages = Math.max(1, Math.ceil(totalCount / REPLIES_PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const skip = (currentPage - 1) * REPLIES_PAGE_SIZE;

  const comments = await prisma.comment.findMany({
    where: { threadId },
    orderBy: { createdAt: "asc" },
    skip,
    take: REPLIES_PAGE_SIZE,
    include: {
      author: {
        select: {
          id: true,
          username: true,
          avatarUrl: true,
          createdAt: true,
          _count: { select: { comments: true } },
        },
      },
    },
  });

  return { comments, totalCount, totalPages, currentPage };
}

function searchInclude(userId?: string | null) {
  return {
    author: { select: { username: true, avatarUrl: true } },
    movie: true,
    _count: { select: { comments: true, favorites: true, views: true } },
    favorites: userId ? { where: { userId }, select: { userId: true } } : false,
    comments: {
      orderBy: { createdAt: "desc" as const },
      take: 1,
      select: {
        createdAt: true,
        author: { select: { username: true, avatarUrl: true } },
      },
    },
  };
}

export async function searchThreadsByTmdbId(tmdbId: number, userId?: string | null) {
  return prisma.thread.findMany({
    where: { movie: { tmdbId } },
    orderBy: { lastActivityAt: "desc" },
    include: searchInclude(userId),
  });
}

type ActivitySource = {
  author: { username: string; avatarUrl?: string | null };
  createdAt: Date;
  comments?: { createdAt: Date; author: { username: string; avatarUrl?: string | null } }[];
};

/** Card headers show whoever was last active on a thread, not necessarily who started it. */
export function getMostRecentActivity(thread: ActivitySource) {
  const latestComment = thread.comments?.[0];
  if (latestComment) {
    return { user: latestComment.author, at: latestComment.createdAt };
  }
  return { user: thread.author, at: thread.createdAt };
}

/** Maps tmdbId -> existing threadId (earliest one) for any of the given movies that already have a thread. */
export async function getThreadIdsByTmdbIds(tmdbIds: number[]): Promise<Map<number, string>> {
  if (tmdbIds.length === 0) return new Map();

  const movies = await prisma.movie.findMany({
    where: { tmdbId: { in: tmdbIds } },
    select: {
      tmdbId: true,
      threads: { orderBy: { createdAt: "asc" }, take: 1, select: { id: true } },
    },
  });

  const map = new Map<number, string>();
  for (const movie of movies) {
    if (movie.threads[0]) {
      map.set(movie.tmdbId, movie.threads[0].id);
    }
  }
  return map;
}

export async function getUserFavorites(userId: string) {
  const favorites = await prisma.favorite.findMany({
    where: { userId },
    orderBy: { thread: { lastActivityAt: "desc" } },
    take: 8,
    select: {
      thread: {
        select: {
          id: true,
          title: true,
          lastActivityAt: true,
          movie: { select: { title: true, posterPath: true } },
          _count: { select: { comments: true } },
        },
      },
    },
  });
  return favorites.map((f) => f.thread);
}

export const AVAILABLE_GENRES = [
  "Action",
  "Adventure",
  "Animation",
  "Comedy",
  "Crime",
  "Documentary",
  "Drama",
  "Family",
  "Fantasy",
  "History",
  "Horror",
  "Music",
  "Mystery",
  "Romance",
  "Science Fiction",
  "Thriller",
  "War",
  "Western",
];
