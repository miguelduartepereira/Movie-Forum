"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { avatarUrlSchema } from "@/lib/validation/profile";

export async function updateAvatarUrl(url: string) {
  const session = await auth();
  if (!session?.user) {
    throw new Error("You must be logged in");
  }

  const parsed = avatarUrlSchema.safeParse(url);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0].message);
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: { avatarUrl: parsed.data || null },
  });

  revalidatePath(`/profile/${session.user.name}`);
  revalidatePath("/");
}
