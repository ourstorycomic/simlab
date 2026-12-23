import { notFound } from "next/navigation";
import { SCIENCE_BOOKS, getScienceBook } from "@/lib/books/catalog";
import BookReader from "@/components/books/BookReader";
import PopupBookReader from "@/components/books/PopupBookReader";
export function generateStaticParams() {
  return SCIENCE_BOOKS.map((book) => ({ subject: book.id }));
}
export function generateMetadata({ params }: { params: { subject: string } }) {
  const book = getScienceBook(params.subject);
  return {
    title: book ? `Sách ${book.title} tương tác` : "Không tìm thấy sách",
    description: book?.description,
  };
}
export default function ReadBookPage({
  params,
  searchParams,
}: {
  params: { subject: string };
  searchParams: { lesson?: string; page?: string; view?: string };
}) {
  const book = getScienceBook(params.subject);
  if (!book) notFound();
  if (searchParams.view !== "flat")
    return (
      <PopupBookReader
        key={book.id}
        book={book}
        requestedLesson={searchParams.lesson}
        requestedPage={searchParams.page}
      />
    );
  return (
    <BookReader
      key={book.id}
      book={book}
      requestedLesson={searchParams.lesson}
    />
  );
}
