"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function toggleFavorite(threadId: string): Promise<{ favorited: boolean }> {
  const session = await auth();
  if (!session?.user) {
    throw new Error("You must be logged in to favorite a thread");
  }

  const userId = session.user.id;

  const existing = await prisma.favorite.findUnique({
    where: { userId_threadId: { userId, threadId } },
  });

  if (existing) {
    await prisma.favorite.delete({ where: { userId_threadId: { userId, threadId } } });
  } else {
    await prisma.favorite.create({ data: { userId, threadId } });
  }

  revalidatePath("/");
  revalidatePath(`/threads/${threadId}`);
  revalidatePath("/favorites");

  return { favorited: !existing };
}
