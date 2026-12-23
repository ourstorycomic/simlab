import { notFound } from "next/navigation";
import { SCIENCE_BOOKS, getScienceBook } from "@/lib/books/catalog";
import BookReader from "@/components/books/BookReader";
import PopupBookReader from "@/components/books/PopupBookReader";
import NativePhysicsBook from "@/components/books/NativePhysicsBook";
export function generateStaticParams() {
  return SCIENCE_BOOKS.map((book) => ({ subject: book.id }));
}
export function generateMetadata({ params }: { params: { subject: string } }) {
  const book = getScienceBook(params.subject);
  return {
    title: book ? `Sách ${book.title} tương tác` : "Không tìm thấy sách",
    description: book?.id === "physics" ? "Sách Vật lí SuperBook3D: 8 chương, 95 trải trang, mô hình tương tác trong không gian học tập SimLab." : book?.description,
  };
}
export default function ReadBookPage({
  params,
  searchParams,
}: {
  params: { subject: string };
  searchParams: {
    lesson?: string;
    chapter?: string;
    page?: string;
    view?: string;
  };
}) {
  const book = getScienceBook(params.subject);
  if (!book) notFound();
  if (book.id === "physics" && searchParams.view !== "flat")
    return (
      <NativePhysicsBook
        chapter={searchParams.chapter}
        page={searchParams.page}
        legacyLesson={searchParams.lesson}
      />
    );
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
