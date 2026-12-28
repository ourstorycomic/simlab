import * as THREE from "three";
import { label } from "./js/engine/sketch.js";
import { mountScienceActivity } from "./science-activities.mjs";

export const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const e = escapeHtml;
export function sciencePageHtml(lesson, leaf) {
  const activity = lesson.activities?.[leaf];
  return (
    (activity
      ? `<div class="science-page-activity"><h3>${e(activity.title)}</h3><p><b>Thử trên trang này:</b> ${e(activity.prompt)}</p><p>${e(activity.why)}</p></div>`
      : "") + lessonReadingHtml(lesson, leaf)
  );
}
function lessonReadingHtml(lesson, leaf) {
  const note = (title, text) =>
    `<div class="keybox"><div class="keybox-title">${e(title)}</div><p>${e(text)}</p></div>`;
  const source = `<p class="science-source"><a href="${e(lesson.source.url)}" target="_blank" rel="noopener noreferrer">Đối chiếu: ${e(lesson.source.title)} ↗</a></p>`;
  if (leaf === 0)
    return `<p class="lead">${e(lesson.question)}</p>${note("Mục tiêu của bài", lesson.goal)}<h3>Dự đoán trước khi thử</h3><p>${e(lesson.task)}</p><p>Mô hình cố định; animation tự chạy khi mở trang. Chạm cấu trúc để khám phá, chỉ kéo bộ phận được hướng dẫn. Thông số bổ sung nằm trong Khám phá.</p>${source}`;
  if (leaf === 1)
    return `<p>${e(lesson.paragraphs[0])}</p>${note("Thử ngay trên mô hình", lesson.action)}<p>Quan sát trạng thái đầu, thay đổi một thông số rồi so sánh. Lật trang để đọc lời giải thích.</p>${source}`;
  if (leaf === 2)
    return `<p>${e(lesson.paragraphs[1])}</p>${note("Một điều dễ nhầm", lesson.misconception)}${source}`;
  if (leaf === 3)
    return `<h3>Mối liên hệ cần nhớ</h3><div class="fx">${e(lesson.formula)}</div><p>${e(lesson.formulaNote)}</p>${note("Kết luận", lesson.takeaway)}<h3>Kiểm chứng lại</h3><p>${e(lesson.task)}</p>${source}`;
  if (leaf === 4)
    return `<h3>Đi từ quan sát đến giải thích</h3><ol>${lesson.hotspots.map((point) => `<li><b>${e(point.label)}</b><p>${e(point.description)}</p></li>`).join("")}</ol><p><a class="pill" href="${e(lesson.lab.href)}" target="_top">${e(lesson.lab.label)} ↗</a></p>${source}`;
  return `<div class="science-quiz">${lesson.quiz.map((question, i) => `<fieldset><legend>Câu ${i + 1}. ${e(question.question)}</legend>${question.options.map((option, answer) => `<label><input type="radio" name="science-${e(lesson.id)}-${i}" data-science-answer="${i}" value="${answer}"><span>${String.fromCharCode(65 + answer)}.</span>${e(option)}</label>`).join("")}<p class="science-feedback" data-science-feedback="${i}" hidden></p></fieldset>`).join("")}<button class="pill primary" data-science-complete disabled>Ghi nhận hoàn thành</button><p>Trả lời đúng cả hai câu để hoàn thành bài. Có thể lật lại các trang trước để đối chiếu.</p></div>${source}`;
}

export async function loadScienceSubject(subject, send) {
  const response = await fetch("./science-catalog.json");
  if (!response.ok)
    throw new Error("Chưa tải được nội dung sách. Hãy thử lại.");
  const data = await response.json();
  const book = data.books.find((item) => item.id === subject);
  if (!book || !["chemistry", "biology"].includes(subject))
    throw new Error("Không tìm thấy môn học.");
  if (book.lessons.some((lesson) => lesson.activities?.length !== 6))
    throw new Error(
      "Dữ liệu hoạt động đã thay đổi. Tải lại sách để mở đủ sáu mô hình của mỗi bài.",
    );
  let study = { lessons: {} };
  let active = null;
  const applyStudy = (next) => {
    if (!next || typeof next !== "object") return;
    study = next;
    const last = book.lessons.find((item) => item.id === study.lastLesson);
    if (last) {
      const leaf = study.lessons?.[last.id]?.spread;
      try {
        localStorage.setItem(
          `lastPage:${subject}`,
          `${last.id}/${Number.isInteger(leaf) ? Math.max(1, Math.min(6, leaf + 1)) : 1}`,
        );
      } catch {
        /* optional */
      }
    }
    active?.refresh();
  };
  const update = (lesson, patch) => {
    study = {
      ...study,
      lessons: {
        ...study.lessons,
        [lesson.id]: { ...study.lessons?.[lesson.id], ...patch },
      },
    };
    send("study", { lesson: lesson.id, patch });
    active?.refresh();
  };
  const wire = (ctx, lesson) => {
    const refresh = () => {
      if (!ctx.alive) return;
      const state = study.lessons?.[lesson.id] || {};
      ctx.page.querySelectorAll("[data-science-answer]").forEach((input) => {
        input.checked =
          state.answers?.[input.dataset.scienceAnswer] === Number(input.value);
      });
      lesson.quiz.forEach((question, i) => {
        const feedback = ctx.page.querySelector(
          `[data-science-feedback="${i}"]`,
        );
        if (!feedback) return;
        feedback.hidden = state.answers?.[i] == null;
        feedback.textContent =
          (state.answers?.[i] === question.correct ? "Đúng. " : "Thử lại. ") +
          question.explanation;
      });
      const complete = ctx.page.querySelector("[data-science-complete]");
      if (complete) {
        complete.disabled =
          state.completed ||
          !lesson.quiz.every(
            (question, i) => state.answers?.[i] === question.correct,
          );
        complete.textContent = state.completed
          ? "✓ Đã hoàn thành bài"
          : "Ghi nhận hoàn thành";
      }
    };
    active = { refresh };
    ctx.page.querySelectorAll("[data-science-answer]").forEach((input) =>
      input.addEventListener("change", () => {
        const state = study.lessons?.[lesson.id] || {};
        const answers = {
          ...state.answers,
          [input.dataset.scienceAnswer]: Number(input.value),
        };
        update(lesson, {
          answers,
          completed:
            !!state.completed &&
            lesson.quiz.every((question, i) => answers[i] === question.correct),
        });
      }),
    );
    ctx.page
      .querySelector("[data-science-complete]")
      ?.addEventListener("click", () => {
        const state = study.lessons?.[lesson.id] || {};
        if (
          lesson.quiz.every(
            (question, i) => state.answers?.[i] === question.correct,
          )
        )
          update(lesson, { completed: true });
      });
    refresh();
  };
  const chapters = book.lessons.map((lesson, i) => ({
    id: lesson.id,
    no: i + 1,
    title: lesson.title,
    grade: `Lớp ${lesson.grade}`,
    summary: lesson.goal,
    pages: lesson.activities.map((activity, leaf) => ({
      title: activity.title,
      html: sciencePageHtml(lesson, leaf),
      caption: [
        `Hình ${i + 1}.${leaf + 1}. ${activity.title}`,
        activity.prompt,
      ],
      scene(ctx) {
        wire(ctx, lesson);
        return mountScienceActivity(ctx, lesson, activity, send);
      },
    })),
  }));
  const contents = {
    id: "muc-luc",
    title: "Mục lục",
    pages: [
      {
        title: `Khám phá ${book.title}`,
        html: `<p class="lead">${e(book.description)}</p>${chapters.map((chapter) => `<button class="lesson-card" data-go="${e(chapter.id)}/1"><div class="no">Bài ${chapter.no} · ${e(chapter.grade)}</div><div class="t">${e(chapter.title)}</div><div class="m">${e(chapter.summary)} · ${chapter.pages.length} trang</div><div data-prog="${e(chapter.id)}"></div></button>`).join("")}`,
        caption: [
          `Sáu bài học ${book.title.toLocaleLowerCase("vi")}`,
          "Chọn bài ở mục lục hoặc chạm mô hình để mở.",
        ],
        scene(ctx) {
          chapters.forEach((chapter, i) => {
            const x = ((i % 3) - 1) * 1.6,
              z = Math.floor(i / 3) * 2.1 - 1.3;
            const stand = new THREE.Mesh(
              new THREE.CylinderGeometry(0.54, 0.6, 0.13, 36),
              new THREE.MeshStandardMaterial({ color: 0xe7dfce, roughness: 1 }),
            );
            stand.position.set(x, 0.08, z);
            stand.castShadow = stand.receiveShadow = true;
            ctx.add(stand);
            const model = new THREE.Group();
            model.position.set(x, 0.35, z);
            const color =
              subject === "biology"
                ? [0x83a76b, 0x9c86b5, 0x78a9b3, 0x5f9470, 0xb56c61, 0xc38d81][
                    i
                  ]
                : [0xb26b50, 0x81acb7, 0xd8d4c8, 0x5c9fb3, 0x8d7eb2, 0xba7955][
                    i
                  ];
            const geometry =
              subject === "biology"
                ? new THREE.SphereGeometry(0.38, 28, 20)
                : i < 2
                  ? new THREE.IcosahedronGeometry(0.34, 1)
                  : new THREE.CylinderGeometry(0.29, 0.26, 0.64, 32);
            const sample = new THREE.Mesh(
              geometry,
              new THREE.MeshStandardMaterial({ color, roughness: 0.65 }),
            );
            sample.position.y = 0.33;
            sample.castShadow = true;
            model.add(sample);
            const name = label(`${i + 1}. ${chapter.title}`, { h: 0.16 });
            name.position.set(0, 0.85, 0);
            model.add(name);
            ctx.pick(model, () => {
              location.hash = `#/${subject}/${chapter.id}/1`;
            });
            ctx.add(model);
          });
          ctx.status(
            "Chọn bài ở trang bên trái hoặc chạm mô hình để mở. Mỗi bài có sáu trang với sáu hoạt động: quan sát, thao tác, giải thích và tự kiểm tra.",
          );
        },
      },
    ],
  };
  return {
    id: subject,
    title: book.title,
    en: subject.toUpperCase(),
    group: "tu-nhien",
    emblem: subject === "biology" ? "sinh" : "hoa",
    grade: "Lớp 10–12",
    available: true,
    cloth: book.color,
    spine: book.color,
    groove: 0x294339,
    gold: "#d9b46a",
    badge: "3D",
    tagline: "Đọc · Quan sát · Thực hành",
    head: `Sách 3D · ${book.title}`,
    summary: book.description,
    chapters: book.lessons.map((lesson) => lesson.title),
    pages: chapters.length * data.spreads.length,
    load: async () => ({ LESSONS: [contents, ...chapters] }),
    applyStudy,
  };
}
