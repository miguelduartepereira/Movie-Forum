"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { commentSchema } from "@/lib/validation/comment";
import { REPLIES_PAGE_SIZE } from "@/lib/threads";

export async function createComment(threadId: string, body: string) {
  const session = await auth();
  if (!session?.user) {
    throw new Error("You must be logged in to comment");
  }

  const parsed = commentSchema.safeParse({ body });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0].message);
  }

  const comment = await prisma.comment.create({
    data: {
      body: parsed.data.body,
      threadId,
      authorId: session.user.id,
    },
  });

  await prisma.thread.update({
    where: { id: threadId },
    data: { lastActivityAt: comment.createdAt },
  });

  const totalCount = await prisma.comment.count({ where: { threadId } });
  const lastPage = Math.max(1, Math.ceil(totalCount / REPLIES_PAGE_SIZE));

  revalidatePath(`/threads/${threadId}`);
  redirect(`/threads/${threadId}?page=${lastPage}`);
}

export async function updateComment(commentId: string, body: string) {
  const session = await auth();
  if (!session?.user) {
    throw new Error("You must be logged in");
  }

  const parsed = commentSchema.safeParse({ body });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0].message);
  }

  const comment = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!comment) throw new Error("Comment not found");
  if (comment.authorId !== session.user.id) {
    throw new Error("You can only edit your own comments");
  }

  await prisma.comment.update({
    where: { id: commentId },
    data: { body: parsed.data.body },
  });

  revalidatePath(`/threads/${comment.threadId}`);
}

export async function deleteComment(commentId: string) {
  const session = await auth();
  if (!session?.user) {
    throw new Error("You must be logged in");
  }

  const comment = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!comment) throw new Error("Comment not found");
  if (comment.authorId !== session.user.id) {
    throw new Error("You can only delete your own comments");
  }

  await prisma.comment.delete({ where: { id: commentId } });

  const [latestRemaining, thread] = await Promise.all([
    prisma.comment.findFirst({
      where: { threadId: comment.threadId },
      orderBy: { createdAt: "desc" },
      select: { createdAt: true },
    }),
    prisma.thread.findUnique({
      where: { id: comment.threadId },
      select: { createdAt: true },
    }),
  ]);

  await prisma.thread.update({
    where: { id: comment.threadId },
    data: { lastActivityAt: latestRemaining?.createdAt ?? thread!.createdAt },
  });

  revalidatePath(`/threads/${comment.threadId}`);
}
