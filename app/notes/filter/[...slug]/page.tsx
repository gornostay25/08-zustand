import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import getQueryClient from "@/lib/getQueryClient";
import { fetchNotes } from "@/lib/api";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  isValidFilterPath,
  resolveFilterTag,
} from "@/lib/notes/resolveFilterTag";
import FilterNotesClient from "./Notes.client";

const PER_PAGE = 12;

type Props = {
  params: Promise<{ slug?: string[] }>;
};

function filterLabelFromSlug(slug: string[] | undefined): string {
  const tag = resolveFilterTag(slug);
  if (!tag) return "All notes";
  return `${tag} notes`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const segments = slug ?? [];

  if (!isValidFilterPath(segments)) {
    return buildPageMetadata({
      title: "NoteHub — Notes",
      description: "Browse your notes in NoteHub.",
      pathname: "/notes/filter/all",
    });
  }

  const label = filterLabelFromSlug(segments);
  const pathSegment = segments[0] ?? "all";
  const pathname = `/notes/filter/${pathSegment}`;

  return buildPageMetadata({
    title: `NoteHub — ${label}`,
    description: `View and manage ${label.toLowerCase()} in NoteHub.`,
    pathname,
  });
}

async function FilterNotesWithPrefetch({ params }: Props) {
  const { slug: slugSegments } = await params;

  if (!slugSegments?.length) {
    redirect("/notes/filter/all");
  }

  if (!isValidFilterPath(slugSegments)) {
    notFound();
  }

  const filterTag = resolveFilterTag(slugSegments);
  const filterKey = filterTag ?? "all";
  const queryClient = getQueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["notes", 1, "", filterKey],
    queryFn: () =>
      fetchNotes({
        page: 1,
        perPage: PER_PAGE,
        tag: filterTag,
      }),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <FilterNotesClient />
    </HydrationBoundary>
  );
}

export default function FilterNotesPage({ params }: Props) {
  return (
    <Suspense fallback={<p>Loading, please wait...</p>}>
      <FilterNotesWithPrefetch params={params} />
    </Suspense>
  );
}
