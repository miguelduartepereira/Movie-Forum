import { notFound, redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import { getThreadById } from "@/lib/threads";
import { auth } from "@/lib/auth";
import EditThreadForm from "./EditThreadForm";

export default async function EditThreadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [thread, session] = await Promise.all([getThreadById(id), auth()]);

  if (!thread) {
    notFound();
  }
  if (session?.user?.id !== thread.authorId) {
    redirect(`/threads/${id}`);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <EditThreadForm threadId={thread.id} initialTitle={thread.title} />
    </div>
  );
}
