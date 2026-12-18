"use client";
import React, { useState, useRef, useEffect, useId } from "react";
import { User, syncUser, setSession } from "@/lib/storage";
import { X, AlertCircle, ArrowRight, Eye, EyeOff, GraduationCap, BookOpen } from "lucide-react";
import { LogoMark } from "./Footer";
import useNativeDialog, { clickedDialogBackdrop } from "@/hooks/useNativeDialog";
import "./AccountDialogs.css";

interface AuthModalProps {
  isOpen: boolean; onClose: () => void; onSuccess: (user: User) => void;
  title?: string; subtitle?: string;
}
export default function AuthModal({ isOpen, onClose, onSuccess,
  title = "Đăng nhập SimLab", subtitle = "Lưu kết quả luyện tập và tiếp tục với lớp học của bạn.",
}: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState(""), [password, setPassword] = useState("");
  const [name, setName] = useState(""), [school, setSchool] = useState("");
  const [role, setRole] = useState<"student" | "teacher">("student");
  const [remember, setRemember] = useState(true), [loading, setLoading] = useState(false);
  const [error, setError] = useState(""), [showPassword, setShowPassword] = useState(false);
  const dialog = useNativeDialog(isOpen), id = useId();
  const request = useRef<AbortController | null>(null), opened = useRef(isOpen);
  opened.current = isOpen;
  const dismiss = () => { opened.current = false; request.current?.abort(); onClose(); };
  useEffect(() => {
    if (!isOpen) {
      request.current?.abort(); request.current = null;
      setLoading(false); setError(""); setPassword(""); setShowPassword(false); setMode("login");
    }
    return () => { request.current?.abort(); };
  }, [isOpen]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (request.current) return;
    setError(""); setLoading(true);
    const controller = new AbortController(); request.current = controller;
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; controller.abort(); }, 15000);
    try {
      if (mode === "register" && !name.trim()) throw new Error("Vui lòng nhập họ và tên.");
      const response = await fetch(mode === "register" ? "/api/auth/register" : "/api/auth/login", {
        method: "POST", signal: controller.signal, headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "register" ? { name: name.trim(), email: email.trim(), password, role, school: school.trim() || undefined } : { email: email.trim(), password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Chưa thể đăng nhập. Vui lòng thử lại.");
      if (!opened.current || controller.signal.aborted) return;
      const user = data as User;
      syncUser(user); setSession(user.id, remember); onSuccess(user); onClose();
    } catch (failure) {
      if (opened.current && (!controller.signal.aborted || timedOut)) setError(timedOut ? "Máy chủ phản hồi chậm. Vui lòng thử lại." : failure instanceof Error ? failure.message : "Không kết nối được máy chủ. Vui lòng thử lại.");
    } finally {
      clearTimeout(timer);
      if (request.current === controller) { request.current = null; setLoading(false); }
    }
  }
  if (!isOpen) return null;
  return <dialog ref={dialog} className="account-dialog" aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`}
    onCancel={event => { event.preventDefault(); dismiss(); }} onClick={event => { if (clickedDialogBackdrop(event)) dismiss(); }}>
    <header className="account-heading">
      <div className="account-brand"><LogoMark className="account-logo"/><span>simlab<span>.</span></span></div>
      <button className="account-close" type="button" aria-label="Đóng đăng nhập" data-initial-focus onClick={dismiss}><X size={19}/></button>
      <h2 id={`${id}-title`}>{mode === "register" ? "Tạo tài khoản SimLab" : title}</h2>
      <p id={`${id}-description`}>{mode === "register" ? "Một tài khoản cho thực hành, lớp học và luyện tập." : subtitle}</p>
    </header>
    <div className="account-tabs" role="tablist" aria-label="Đăng nhập hoặc tạo tài khoản">
      {([['login','Đăng nhập'],['register','Tạo tài khoản']] as const).map(([value,label])=><button key={value} type="button" role="tab" id={`${id}-tab-${value}`} aria-selected={mode === value} tabIndex={mode===value?0:-1} aria-controls={`${id}-panel`} disabled={loading}
        onKeyDown={event=>{if(event.key==="ArrowLeft"||event.key==="ArrowRight"||event.key==="Home"||event.key==="End"){event.preventDefault();const next=event.key==="Home"?"login":event.key==="End"?"register":value==="login"?"register":"login";setMode(next);setError("");setShowPassword(false);event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`#${CSS.escape(id)}-tab-${next}`)?.focus();}}}
        onClick={() => { setMode(value); setError(""); setShowPassword(false); }}>{label}</button>)}
    </div>
    <form className="account-form" onSubmit={handleSubmit} aria-busy={loading}>
      <div className="account-fields" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${mode}`}>
        {error && <div className="account-error" role="alert"><AlertCircle size={18}/><p>{error}</p></div>}
        <fieldset disabled={loading}>
          {mode === "register" && <>
            <div className="account-role" role="group" aria-label="Vai trò tài khoản">
              {([['student','Học sinh',GraduationCap],['teacher','Giáo viên',BookOpen]] as const).map(([value,label,Icon])=><button key={value} type="button" aria-pressed={role === value} onClick={() => setRole(value)}><Icon size={17}/>{label}</button>)}
            </div>
            <label htmlFor={`${id}-name`}>Họ và tên<input id={`${id}-name`} name="name" autoComplete="name" required value={name} onChange={event => setName(event.target.value)} placeholder="Nguyễn Minh Anh"/></label>
            <label htmlFor={`${id}-school`}>Trường học <small>Không bắt buộc</small><input id={`${id}-school`} name="school" autoComplete="organization" value={school} onChange={event => setSchool(event.target.value)} placeholder="Tên trường của bạn"/></label>
          </>}
          <label htmlFor={`${id}-email`}>Email<input id={`${id}-email`} name="email" type="email" autoComplete="username" autoCapitalize="none" spellCheck={false} required value={email} onChange={event => setEmail(event.target.value)} placeholder="ban@truong.edu.vn"/></label>
          <label htmlFor={`${id}-password`}>Mật khẩu<span className="account-password"><input id={`${id}-password`} name="password" type={showPassword ? "text" : "password"} autoComplete={mode === "register" ? "new-password" : "current-password"} minLength={mode === "register" ? 6 : undefined} required value={password} onChange={event => setPassword(event.target.value)} placeholder={mode === "register" ? "Ít nhất 6 ký tự" : "Nhập mật khẩu"}/>
            <button type="button" aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"} aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
          </span></label>
          {mode === "login" && <label className="account-remember"><input type="checkbox" checked={remember} onChange={event => setRemember(event.target.checked)}/>Duy trì đăng nhập</label>}
        </fieldset>
      </div>
      <footer className="account-actions"><button type="submit" className="account-submit" disabled={loading}>{loading ? "Đang xử lý…" : mode === "login" ? "Đăng nhập" : "Tạo tài khoản"}{!loading && <ArrowRight size={17}/>}</button><p>{mode === "login" ? "Dùng tài khoản học sinh hoặc giáo viên của bạn." : "Bạn có thể tham gia lớp học sau khi tạo tài khoản."}</p></footer>
    </form>
  </dialog>;
}
