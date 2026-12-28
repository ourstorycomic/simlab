"use client";
import React, { useEffect, useRef, useState } from "react";
import type { RealVideoDemo, ReactionResult } from "@/lib/reactions";
import { videoPoster } from "@/lib/videoPosters";
import { youtubeEmbedUrl } from "@/lib/externalReactionVideos";
import "./ExperimentMedia.css";
export default function RealReactionVideoModal({
  isOpen,
  onClose,
  video,
  reaction,
}: {
  isOpen: boolean;
  onClose: () => void;
  video: RealVideoDemo;
  reaction: ReactionResult;
}) {
  const [index, setIndex] = useState(0),
    [failed, setFailed] = useState(false);
  const player = useRef<HTMLVideoElement>(null);
  const [playing,setPlaying]=useState(false),[playNotice,setPlayNotice]=useState("");
  const close = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const urls = [video.url, ...(video.fallbackUrls || [])];
  const embedUrl = video.provider === "youtube" ? youtubeEmbedUrl(video.url, video.startSeconds) : null;
  useEffect(() => {
    if (!isOpen) return;
    setIndex(0);
    setFailed(false);
    const previous = document.activeElement as HTMLElement | null;
    close.current?.focus();
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("keydown", escape);
      previous?.focus();
    };
  }, [isOpen, video.url]);
  if (!isOpen) return null;
  return (
    <div
      className="experiment-media-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        data-hand-panel className="experiment-video-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={video.title}
      >
        <header>
          <div>
            <small>VIDEO THỰC NGHIỆM · ĐỐI CHIẾU QUAN SÁT</small>
            <h2>{video.title}</h2>
          </div>
          <button
            data-hand-action
            ref={close}
            onClick={onClose}
            aria-label="Đóng video"
          >
            ×
          </button>
        </header>
        <div className="experiment-video-body">
          {video.match === "related" && <p className="experiment-video-comparison">Video tham khảo: chất hoặc điều kiện khác với bàn thực hành đang mở.</p>}
          {video.match === "different-conditions" && <p className="experiment-video-comparison">Video cùng cặp chất; điều kiện có thể khác mô phỏng. Đọc ghi chú trước khi so sánh màu sắc, khí và mức độ phản ứng.</p>}
          {embedUrl ? <iframe className="experiment-youtube-player" src={embedUrl} title={video.title}
            loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"/> : failed || video.provider === "youtube" ? (
            <p role="alert">
              Không phát được định dạng video trên trình duyệt này. Có thể mở
              trang nguồn bên dưới.
            </p>
          ) : (
            <video ref={player} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
              poster={videoPoster(video.url)?.src}
              key={urls[index]}
              controls
              playsInline
              preload="metadata"
              src={urls[index]}
              onError={() => {
                if (index < urls.length - 1) setIndex((i) => i + 1);
                else setFailed(true);
              }}
            />
          )}
          {!embedUrl && !failed && <div className="panel-video-controls">
            <button data-hand-action onClick={()=>{if(player.current)player.current.currentTime=Math.max(0,player.current.currentTime-10);}}>−10 giây</button>
            <button data-hand-action onClick={()=>{const el=player.current;if(!el)return;if(el.paused)void el.play().catch(()=>setPlayNotice("Bấm Phát một lần để trình duyệt cho phép phát video có âm thanh."));else el.pause();}}>{playing?"Tạm dừng":"Phát video"}</button>
            <button data-hand-action onClick={()=>{const el=player.current;if(el&&Number.isFinite(el.duration))el.currentTime=Math.min(el.duration,el.currentTime+10);}}>+10 giây</button>
          </div>}
          {playNotice&&<p role="status">{playNotice}</p>}
          <p className="panel-hand-help">Hai ngón vuốt lên / xuống để cuộn. Giữ ngón trỏ trên nút để chọn.</p>
          <p>{video.description}</p>
          {reaction.equation && (
            <div className="experiment-video-equation">{reaction.equation}</div>
          )}
          {reaction.conditions?.length ? (
            <p>
              <b>Điều kiện đang xét:</b> {reaction.conditions.join("; ")}
            </p>
          ) : null}
          {reaction.observations.length > 0 && (
            <ul>
              {reaction.observations.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          )}
          {video.safetyWarning && (
            <p className="experiment-video-safety">{video.safetyWarning}</p>
          )}
          <footer>
            {video.sourceUrl ? (
              <a href={video.sourceUrl} target="_blank" rel="noreferrer">
                {video.provider === "youtube" ? "Mở video trên YouTube ↗" : video.sourceName || "Trang nguồn"}
              </a>
            ) : (
              <span>{video.sourceName || "Video có sẵn trong dự án"}</span>
            )}
            {video.author && (video.authorUrl ? <a href={video.authorUrl} target="_blank" rel="noreferrer">Tác giả: {video.author}</a> : <span>Tác giả: {video.author}</span>)}
            {video.license && (
              <a href={video.licenseUrl} target="_blank" rel="noreferrer">
                {video.license} · giữ nguyên video gốc
              </a>
            )}
          </footer>
          <small>
            Video có điều kiện thực nghiệm riêng. Mô hình định tính không khẳng
            định tái tạo mọi nồng độ, nhiệt độ hoặc tốc độ phản ứng ngoài đời.
          </small>
        </div>
      </section>
    </div>
  );
}
