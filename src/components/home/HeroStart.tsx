"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Atom,
  BookOpen,
  Check,
  Dna,
  FlaskConical,
  GraduationCap,
  Play,
  UserRound,
} from "lucide-react";
import { getCurrentUser, onDataChange, type User } from "@/lib/storage";

type Audience = "student" | "teacher";

export default function HeroStart() {
  const router = useRouter();
  const [guestAudience, setAudience] = useState<Audience>("student");
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const audience = user?.role ?? guestAudience;
  useEffect(() => {
    const update = () => {
      const current = getCurrentUser();
      setUser(current);
      setAuthReady(true);
    };
    update();
    return onDataChange(update);
  }, []);
  const enterWorkspace = () => {
    router.push(
      user
        ? `/dashboard/${user.role}`
        : `/login?role=${audience}`,
    );
  };
  const teacher = audience === "teacher";
  return (
    <div className={`hero-copy hero-for-${audience}`}>
      <p className="home-eyebrow">
        <span className="home-signal" /> PHÒNG THỰC HÀNH DÀNH CHO NHÀ TRƯỜNG
      </p>
      {authReady && !user && <div
        className="audience-switch"
        role="group"
        aria-label="Bạn sử dụng SimLab với vai trò nào?"
      >
        <button aria-pressed={!teacher} onClick={() => setAudience("student")}>
          <UserRound size={15} /> Tôi là học sinh
        </button>
        <button aria-pressed={teacher} onClick={() => setAudience("teacher")}>
          <GraduationCap size={16} /> Tôi là giáo viên
        </button>
      </div>}
      <h1>
        {teacher ? (
          <>
            Giao bài và theo dõi
            <br />
            <span className="heading-accent">kết quả thực hành.</span>
          </>
        ) : (
          <>
            Phòng thực hành
            <br />
            <span className="heading-accent">Hóa · Lý · Sinh.</span>
          </>
        )}
      </h1>
      <p className="hero-description">
        {teacher
          ? "Tổ chức bài thực hành cho cả lớp trong một nơi. Giao nhiệm vụ theo môn học, theo dõi bài đã nộp và xem kết quả từng học sinh."
          : "Chọn môn, làm thí nghiệm và quan sát kết quả ngay. Có hướng dẫn từng bước để bạn tự khám phá Hóa học, Vật lý và Sinh học."}
      </p>
      <div className="hero-start-actions">
        {teacher ? (
          <button className="home-primary" onClick={enterWorkspace}>
            <GraduationCap size={17} />
            {user
                ? "Vào không gian giáo viên"
                : "Đăng nhập để giao bài"}
            <ArrowRight size={16} />
          </button>
        ) : (
          <Link href="/start" className="home-primary">
            <Play size={15} /> Bắt đầu thực hành <ArrowRight size={16} />
          </Link>
        )}
        {teacher ? (
          <Link
            className="home-secondary"
            href={
              user
                ? "#lop-hoc"
                : "/login?mode=register&role=teacher"
            }
          >
            {user
              ? "Xem quy trình giao bài"
              : "Tạo tài khoản giáo viên"}
          </Link>
        ) : (
          <button className="home-secondary" onClick={enterWorkspace}>
            <BookOpen size={16} />
            {user
                ? "Bài tập của tôi"
                : "Vào lớp học"}
          </button>
        )}
      </div>
      {!teacher && <Link href="/books" className="hero-book-entry"><BookOpen size={18}/><span><b>Sách tương tác Hóa · Lý · Sinh</b><small>Đọc bài và chạm vào mô hình để hiểu.</small></span><ArrowRight size={17}/></Link>}
      <p className="hero-action-hint">
        {teacher
            ? "Tạo lớp → Giao bài thực hành → Theo dõi kết quả"
            : user
              ? "Chọn môn để thực hành · Mở Bài tập của tôi để xem nhiệm vụ được giao"
              : "Chọn Hóa, Lý hoặc Sinh · Có bài mẫu để làm quen · Không cần đăng nhập"}
      </p>
      {!teacher && (
        <div className="hero-subject-shortcuts">
          <span>Bạn muốn học môn khác?</span>
          <div>
            <Link href="/lab">
              <FlaskConical size={16} />
              Hóa học
              <ArrowRight size={12} />
            </Link>
            <Link href="/physics">
              <Atom size={16} />
              Vật lý
              <ArrowRight size={12} />
            </Link>
            <Link href="/biology">
              <Dna size={16} />
              Sinh học
              <ArrowRight size={12} />
            </Link>
          </div>
        </div>
      )}
      {teacher && (
        <div className="teacher-quick-summary">
          <div>
            <span>01</span>
            <p>
              <strong>Giao bài theo chương trình</strong>
              <small>Chọn môn, khối lớp và thí nghiệm.</small>
            </p>
          </div>
          <div>
            <span>02</span>
            <p>
              <strong>Nắm tiến độ cả lớp</strong>
              <small>Biết ai đã nộp, xem bài làm và xuất bảng điểm.</small>
            </p>
          </div>
        </div>
      )}
      <div className="hero-reassurance">
        <span>
          <Check size={13} />
          Không cần cài đặt
        </span>
        <span>
          <Check size={13} />
          Hướng dẫn từng bước
        </span>
      </div>
    </div>
  );
}
