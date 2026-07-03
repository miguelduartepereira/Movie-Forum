"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createThreadSchema, threadTitleSchema } from "@/lib/validation/thread";

export type CreateThreadInput = {
  title: string;
  tmdbId: number;
  movieTitle: string;
  posterPath: string | null;
  releaseYear: number | null;
  genres: string[];
  director?: string | null;
  cast?: string[];
};

export async function createThread(input: CreateThreadInput) {
  const session = await auth();
  if (!session?.user) {
    throw new Error("You must be logged in to create a thread");
  }

  const parsed = createThreadSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0].message);
  }

  const { title, tmdbId, movieTitle, posterPath, releaseYear, genres, director, cast } =
    parsed.data;

  const movie = await prisma.movie.upsert({
    where: { tmdbId },
    update: { title: movieTitle, posterPath, releaseYear, genres, director, cast },
    create: { tmdbId, title: movieTitle, posterPath, releaseYear, genres, director, cast },
  });

  const thread = await prisma.thread.create({
    data: {
      title,
      authorId: session.user.id,
      movieId: movie.id,
    },
  });

  redirect(`/threads/${thread.id}`);
}

export async function updateThread(threadId: string, title: string) {
  const session = await auth();
  if (!session?.user) {
    throw new Error("You must be logged in");
  }

  const parsed = threadTitleSchema.safeParse(title);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0].message);
  }

  const thread = await prisma.thread.findUnique({ where: { id: threadId } });
  if (!thread) throw new Error("Thread not found");
  if (thread.authorId !== session.user.id) {
    throw new Error("You can only edit your own threads");
  }

  await prisma.thread.update({ where: { id: threadId }, data: { title: parsed.data } });

  redirect(`/threads/${threadId}`);
}

export async function deleteThread(threadId: string) {
  const session = await auth();
  if (!session?.user) {
    throw new Error("You must be logged in");
  }

  const thread = await prisma.thread.findUnique({ where: { id: threadId } });
  if (!thread) throw new Error("Thread not found");
  if (thread.authorId !== session.user.id) {
    throw new Error("You can only delete your own threads");
  }

  await prisma.thread.delete({ where: { id: threadId } });

  revalidatePath("/");
  redirect("/");
}
