// The mine keeps its count controls outside the scrollport. Fit whole rows
// to the remaining space, including when the execution trace appears.
function alignRepeat(body: HTMLElement, follow: "end" | "step") {
  const rows = body.querySelector<HTMLElement>(":scope > .instruction-list");
  const row = rows?.querySelector<HTMLElement>(".instruction-row");
  if (!rows || !row) return;
  const gap = parseFloat(getComputedStyle(rows).rowGap);
  const border = parseFloat(getComputedStyle(rows.children[0]!).borderTopWidth);
  const minHeight = row.getBoundingClientRect().height + 2 * border;
  const style = getComputedStyle(body);
  const height =
    body.clientHeight -
    parseFloat(style.paddingTop) -
    parseFloat(style.paddingBottom);
  const count = Math.max(1, Math.floor((height + gap) / (minHeight + gap)));
  rows.style.setProperty(
    "--repeat-row-height",
    Math.max(minHeight, (height + gap) / count - gap) + "px",
  );
  if (follow === "end") {
    body.scrollTop = body.scrollHeight;
    return;
  }
  const current = rows.querySelector<HTMLElement>('li[aria-current="step"]');
  if (!current) {
    if (body.closest('li[aria-current="step"]')) body.scrollTop = 0;
    return;
  }
  const rect = current.getBoundingClientRect();
  const top = rows.getBoundingClientRect().top;
  const offset = rect.top - top;
  if (
    offset < body.scrollTop - 1 ||
    offset + rect.height > body.scrollTop + height + 1
  )
    body.scrollTop = offset;
}

// Keep the unused fraction of a row outside the scrollport. The editor still
// reserves the full slot, so the controls below it never move.
export function alignProgram(list: HTMLElement, follow: "end" | "step") {
  const body = list.querySelector<HTMLElement>(".repeat-body");
  if (body) return alignRepeat(body, follow);
  const slot = list.parentElement!;
  const cards = [
    ...list.querySelectorAll<HTMLElement>(
      "li:has(> .instruction-row > .danger-action)",
    ),
  ];
  const last = cards.at(-1);
  if (!last) {
    list.style.maxHeight = "";
    return;
  }
  const top = list.getBoundingClientRect().top;
  const height = slot.clientHeight;
  const header = list.querySelector<HTMLElement>(".compound-controls");
  const inset = (header?.getBoundingClientRect().height ?? 0) + 2;
  const bottom = last.getBoundingClientRect().bottom;
  // The nested loop has extra padding after its final card. Counting that
  // padding on every step would expose part of the following delete button.
  const tail = 3;
  let first = last;
  for (let i = cards.length - 2; i >= 0; i--) {
    const card = cards[i]!;
    if (bottom - card.getBoundingClientRect().top + inset + tail > height)
      break;
    first = card;
  }
  const start = first.getBoundingClientRect().top;
  const current = list.querySelector<HTMLElement>('li[aria-current="step"]');
  const target =
    follow === "end" ? start : current?.getBoundingClientRect().top;
  const scroll =
    target === undefined
      ? undefined
      : list.scrollTop + Math.min(target, start) - top - inset;
  list.style.maxHeight =
    first === cards[0] ? "" : Math.ceil(bottom - start + inset + tail) + "px";
  if (scroll !== undefined) list.scrollTop = scroll;
}
