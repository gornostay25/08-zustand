import type { Metadata } from "next";
import { Suspense } from "react";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import getQueryClient from "@/lib/getQueryClient";
import { fetchNoteById } from "@/lib/api";
import { buildPageMetadata } from "@/lib/seo/metadata";
import NoteDetailsClient from "./NoteDetails.client";

type Props = {
  params: Promise<{ id: string }>;
};

function noteDescription(content: string | undefined): string {
  const text = (content ?? "").trim();
  if (!text) return "Note details in NoteHub.";
  return text.length > 160 ? `${text.slice(0, 157)}...` : text;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const pathname = `/notes/${id}`;

  try {
    const note = await fetchNoteById(id);
    return buildPageMetadata({
      title: `NoteHub — ${note.title}`,
      description: noteDescription(note.content),
      pathname,
    });
  } catch {
    return buildPageMetadata({
      title: "NoteHub — Note not found",
      description: "This note could not be found in NoteHub.",
      pathname,
    });
  }
}

async function NoteDetailsWithPrefetch({ params }: Props) {
  const { id } = await params;
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery({
    queryKey: ["note", id],
    queryFn: () => fetchNoteById(id),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NoteDetailsClient />
    </HydrationBoundary>
  );
}

export default function NoteDetailsPage({ params }: Props) {
  return (
    <Suspense fallback={<p>Loading, please wait...</p>}>
      <NoteDetailsWithPrefetch params={params} />
    </Suspense>
  );
}
