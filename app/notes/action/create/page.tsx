import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo/metadata";
import NoteForm from "@/components/NoteForm/NoteForm";
import css from "./page.module.css";

export const metadata: Metadata = buildPageMetadata({
  title: "NoteHub — Create note",
  description: "Create a new note in NoteHub.",
  pathname: "/notes/action/create",
});

export default function CreateNotePage() {
  return (
    <main className={css.main}>
      <div className={css.container}>
        <h1 className={css.title}>Create note</h1>
        <NoteForm />
      </div>
    </main>
  );
}
