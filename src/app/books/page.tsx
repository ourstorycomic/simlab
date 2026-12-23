import WorkspaceNavbar from "@/components/workspace/WorkspaceNavbar";
import PracticeFooter from "@/components/workspace/PracticeFooter";
import Bookshelf from "@/components/books/Bookshelf";
import { WorkspaceGuide } from "@/components/workspace/GuideProvider";
import { guides } from "@/lib/guideCatalog";
export const metadata = {
  title: "Sách tương tác Hóa · Lý · Sinh",
  description:
    "Bộ sách thực hành SimLab: 18 bài với mô hình 3D, câu hỏi tự kiểm tra và phòng thực hành liên kết.",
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
