import WorkspaceNavbar from "@/components/workspace/WorkspaceNavbar";
import PracticeFooter from "@/components/workspace/PracticeFooter";
import Bookshelf from "@/components/books/Bookshelf";
import { WorkspaceGuide } from "@/components/workspace/GuideProvider";
import { guides } from "@/lib/guideCatalog";
export const metadata = {
  title: "Sách tương tác Hóa · Lý · Sinh",
  description:
    "Sách Vật lí SuperBook3D 8 chương, 95 trải trang; sách Hóa học và Sinh học SimLab với mô hình, câu hỏi và phòng thực hành liên kết.",
};
export default function BooksPage() {
  return (
    <div className="books-page">
      <WorkspaceNavbar currentSubject="books" />
      <WorkspaceGuide guide={guides.books} />
      <main className="books-library" id="main-content">
        <Bookshelf />
      </main>
      <PracticeFooter />
    </div>
  );
}
