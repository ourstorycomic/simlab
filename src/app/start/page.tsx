import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Atom, BookOpen, Box, Check, Dna, FlaskConical, GraduationCap, MousePointer2, Play, Users } from "lucide-react";
import WorkspaceNavbar from "@/components/workspace/WorkspaceNavbar";
import PracticeFooter from "@/components/workspace/PracticeFooter";
import PhysicsLessonIllustration from "@/components/workspace/PhysicsLessonIllustration";
import StarterIllustration from "@/components/workspace/StarterIllustration";
import { WorkspaceGuide } from "@/components/workspace/GuideProvider";
import { guides } from "@/lib/guideCatalog";

export const metadata={title:"Bắt đầu thực hành",description:"Chọn bài đầu tiên và thao tác từng bước với Simlab."};

export default function StartPage(){
  return <div className="start-page">
    <WorkspaceGuide guide={guides.start}/>
    <WorkspaceNavbar/>
    <main className="start-main" id="main-content">
      <div className="start-heading"><span className="page-eyebrow">BẮT ĐẦU VỚI SIMLAB</span><h1>Buổi thực hành đầu tiên của bạn.</h1><p>Chọn một bài dưới đây. Dụng cụ đã được chuẩn bị sẵn, bạn chỉ cần làm theo chỉ dẫn trên màn hình.</p></div>
      <div className="start-access-note"><MousePointer2 size={18}/><span>Dùng được ngay bằng <b>chuột hoặc cảm ứng</b>. Điện thoại và camera là cách điều khiển bổ sung.</span><span><Check size={16}/> Không cần đăng nhập để thử</span></div>
      <Link className="start-book-entry" href="/books"><BookOpen size={25}/><span><strong>Muốn hiểu kiến thức trước khi thực hành?</strong><small>Mở sách tương tác Hóa · Lý · Sinh. Đọc bài, chạm mô hình và tự kiểm tra.</small></span><span>Chọn sách <ArrowRight size={18}/></span></Link>
      <section aria-labelledby="first-practice-title">
        <div className="start-section-heading"><h2 id="first-practice-title">Chọn bài đầu tiên</h2><span>3 gợi ý dễ làm quen</span></div>
        <nav className="start-subject-jumps" aria-label="Chọn nhanh môn thực hành"><a href="#start-chemistry"><FlaskConical size={16}/> Hóa học</a><a href="#start-physics"><Atom size={16}/> Vật lý</a><a href="#start-biology"><Dna size={16}/> Sinh học</a></nav>
        <div className="start-subjects">
          <article className="start-subject" id="start-chemistry"><div className="start-subject-visual"><StarterIllustration/><span><FlaskConical size={15}/> Hóa học</span></div><div className="start-subject-copy"><h3>Điều gì tạo nên kết tủa trắng?</h3><Link className="ui-button ui-button-primary" href="/lab?experiment=exp-agno3-nacl"><Play size={16}/> Thử bài Hóa học <ArrowRight size={16}/></Link><p>Trộn hai dung dịch, theo dõi chất rắn xuất hiện và đọc phương trình.</p><ol><li>Hóa chất được chọn sẵn</li><li>Quan sát mô phỏng</li><li>Đọc kết quả và xem video</li></ol><Link className="start-other-link" href="/lab">Tự chọn hóa chất</Link></div></article>
          <article className="start-subject" id="start-physics"><div className="start-subject-visual"><PhysicsLessonIllustration id="pendulum"/><span><Atom size={15}/> Vật lý</span></div><div className="start-subject-copy"><h3>Con lắc dao động như thế nào?</h3><Link className="ui-button ui-button-primary" href="/physics?mode=pendulum"><Play size={16}/> Thử bài Vật lý <ArrowRight size={16}/></Link><p>Thay chiều dài dây, chạy con lắc và so sánh các lần đo chu kỳ.</p><ol><li>Giữ thông số ban đầu</li><li>Bấm Chạy mô phỏng</li><li>Ghi số liệu để so sánh</li></ol><Link className="start-other-link" href="/physics">Xem 20 bài thực hành</Link></div></article>
          <article className="start-subject" id="start-biology"><div className="start-subject-visual start-cell-visual"><Image src="/images/thumbnails/plant-cell.webp" alt="" fill sizes="(max-width: 760px) 100vw, 400px"/><span><Dna size={15}/> Sinh học</span></div><div className="start-subject-copy"><h3>Bên trong một tế bào có gì?</h3><Link className="ui-button ui-button-primary" href="/biology"><Play size={16}/> Khám phá tế bào <ArrowRight size={16}/></Link><p>Xoay mô hình, chọn một điểm trên tế bào và tìm hiểu cấu trúc đó.</p><ol><li>Mở mô hình tế bào</li><li>Nhấp vào các điểm đánh dấu</li><li>Đọc chức năng bên cạnh</li></ol><Link className="start-other-link" href="/lab/3d?subject=biology">Xem không gian Sinh học 3D</Link></div></article>
        </div>
      </section>
      <section className="start-classroom" aria-label="Vào lớp học"><div><GraduationCap size={25}/><span><h2>Bạn đến để dạy hoặc làm bài được giao?</h2><p>Đăng nhập đúng vai trò để vào lớp, nhận bài và theo dõi kết quả.</p></span></div><Link className="ui-button" href="/login?role=student"><Users size={17}/> Học sinh · Vào lớp</Link><Link className="ui-button" href="/login?role=teacher"><GraduationCap size={17}/> Giáo viên · Giao bài</Link></section>
      <div className="start-3d-link"><Box size={20}/><span>Đã quen thao tác? Khám phá phòng thực hành 3D với chuột, bàn phím, ký hiệu tay hoặc điện thoại.</span><Link href="/lab/3d">Mở phòng 3D <ArrowRight size={16}/></Link></div>
    </main><PracticeFooter/>
  </div>;
}
