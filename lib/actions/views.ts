"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** Records a thread view once per logged-in user; revisits are no-ops. */
export async function recordThreadView(threadId: string) {
  const session = await auth();
  if (!session?.user) return;

  await prisma.threadView.upsert({
    where: { userId_threadId: { userId: session.user.id, threadId } },
    update: {},
    create: { userId: session.user.id, threadId },
  });
}
