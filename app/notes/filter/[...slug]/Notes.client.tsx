"use client";

import { useState, type ChangeEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDebouncedCallback } from "use-debounce";
import SearchBox from "@/components/SearchBox/SearchBox";
import Pagination from "@/components/Pagination/Pagination";
import NoteList from "@/components/NoteList/NoteList";
import Loader from "@/components/Loader/Loader";
import ErrorMessage from "@/components/ErrorMessage/ErrorMessage";
import { deleteNote, fetchNotes } from "@/lib/api";
import { resolveFilterTag } from "@/lib/notes/resolveFilterTag";
import css from "./NotesPage.module.css";

const PER_PAGE = 12;

export default function FilterNotesClient() {
  const params = useParams();
  const tagSegments = params.slug as string[] | undefined;
  const filterTag = resolveFilterTag(tagSegments);
  const filterKey = filterTag ?? "all";

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  const queryClient = useQueryClient();

  if (prevFilterKey !== filterKey) {
    setPrevFilterKey(filterKey);
    setPage(1);
  }

  const { data, isPending, isError } = useQuery({
    queryKey: ["notes", page, debouncedSearch, filterKey],
    queryFn: () =>
      fetchNotes({
        page,
        perPage: PER_PAGE,
        search: debouncedSearch || undefined,
        tag: filterTag,
      }),
  });

  const notes = data?.notes ?? [];
  const totalPages = data?.totalPages ?? 0;

  const deleteMutation = useMutation({
    mutationFn: deleteNote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });

  const debouncedUpdateSearch = useDebouncedCallback((value: string) => {
    setDebouncedSearch(value);
    setPage(1);
  }, 300);

  function handleSearchChange(event: ChangeEvent<HTMLInputElement>) {
    setSearch(event.target.value);
    debouncedUpdateSearch(event.target.value);
  }

  function handlePageChange(newPage: number) {
    setPage(newPage);
  }

  function handleDeleteNote(id: string) {
    deleteMutation.mutate(id);
  }

  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox value={search} onChange={handleSearchChange} />
        {!isPending && !isError && totalPages > 1 && (
          <Pagination
            pageCount={totalPages}
            currentPage={page}
            onPageChange={handlePageChange}
          />
        )}
        <Link className={css.button} href="/notes/action/create">
          Create note +
        </Link>
      </header>

      {isPending && <Loader />}
      {!isPending && isError && <ErrorMessage />}
      {!isPending && !isError && notes.length > 0 && (
        <NoteList notes={notes} onDelete={handleDeleteNote} />
      )}
    </div>
  );
}
