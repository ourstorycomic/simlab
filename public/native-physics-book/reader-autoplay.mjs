export function playbackAction(text) {
  const label = String(text || "")
    .replace(/\s+/g, " ")
    .trim();
  if (/^phát chậm/i.test(label)) return null;
  if (/^(chạy(?:\s|$)|đun(?:\s|$)|thả(?:\s|$)|phát(?:\s|$)|đo L:)/i.test(label))
    return "start";
  if (/^(tạm dừng|dừng|dừng lại)$/i.test(label)) return "running";
  return null;
}
/** Start an original Physics experiment once, after its own page entrance. */
export function installReaderAutoplay(stage) {
  const show = stage.showPage.bind(stage);
  stage.showPage = (options, ...args) =>
    show(
      {
        ...options,
        scene(ctx) {
          let candidates = [],
            started = false;
          const controls = ctx.controls.bind(ctx),
            created = performance.now();
          ctx.controls = (defs) => {
            const buttons = controls(defs);
            candidates = [];
            for (const button of buttons) {
              const action = playbackAction(button.textContent);
              if (action) {
                button.dataset.readerPlayback = "true";
                button.hidden = true;
                if (action === "start") candidates.push(button);
              }
              if (button.matches?.("label.ctl-group"))
                button.dataset.readerSecondary = "true";
              if (/^(về đầu|làm lại|xem lại)/i.test(button.textContent.trim()))
                button.dataset.readerSecondary = "true";
            }
            return buttons;
          };
          const result = options.scene?.(ctx);
          ctx.onFrame(() => {
            if (
              started ||
              !ctx.alive ||
              !ctx.group.visible ||
              ctx.group.userData.readerAutoplay ||
              performance.now() < Math.max(created, ctx.readyAt || 0) + 850
            )
              return;
            const button = candidates.find((item) => !item.disabled);
            if (!button) return;
            started = true;
            button.click();
          });
          return result;
        },
      },
      ...args,
    );
}
