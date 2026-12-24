/** Read the adjacent page without navigating, mounting a scene or changing progress. */
export function createPaperPreview(chapters, book, path) {
  return async direction => {
    if (![1, -1].includes(direction)) return null;
    const match = String(path()).match(/^([\w-]+)\/(\d+)/);
    if (!match) return null;
    const pages = chapters.flatMap(chapter => chapter.pages.map((_page, page) => ({ chapter, page })));
    const current = pages.findIndex(item => item.chapter.id === match[1] && item.page === Number(match[2]) - 1);
    if (current < 0) return null;
    const index = current + direction, target = pages[index];
    if (!target || target.chapter.locked) return null;
    const chapter = target.chapter;
    if (chapter.load) await chapter.load();
    const page = chapter.pages[target.page];
    if (chapter.locked || !page?.html) return null;
    const head = chapter.no ? `Chương ${chapter.no} · ${chapter.title}` : `${book.title.replace('\n', ' ')} 3D`;
    const count = chapter.pages.length > 1 ? ` — Trang ${target.page + 1}/${chapter.pages.length}` : '';
    return {
      html: `<div class="kicker">${head}${count}</div><h2>${page.title}</h2><div class="rule"></div>${page.html}${chapter.no ? '<div class="read-mark">Lướt đến đây là đọc xong trang</div>' : ''}`,
      left: { head, pageNo: String(index * 2 + 1) },
      right: { head: book.head, caption: page.caption?.[0] || '', hint: page.caption?.[1] || '', pageNo: String(index * 2 + 2) },
    };
  };
}
