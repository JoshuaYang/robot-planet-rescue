// The repeat controls and signal summary stay outside the scrollport.
// Distribute spare height across whole rows without shrinking touch targets.
export function alignProgram(list: HTMLElement, follow: "end" | "step") {
  const body = list.querySelector<HTMLElement>(".repeat-body") ?? list;
  const lane = body.querySelector<HTMLElement>(".branch-lane");
  const rows = (lane ?? body).querySelector<HTMLElement>(
    ":scope > .instruction-list",
  );
  const row = rows?.querySelector<HTMLElement>(".instruction-row");
  if (!rows || !row) return;
  const gap = parseFloat(getComputedStyle(rows).rowGap);
  const card = getComputedStyle(rows.children[0]!);
  const minHeight =
    row.getBoundingClientRect().height +
    parseFloat(card.borderTopWidth) +
    parseFloat(card.borderBottomWidth);
  const height =
    body.clientHeight -
    verticalPadding(body) -
    (lane ? verticalPadding(lane) : 0);
  const count = Math.max(1, Math.floor((height + gap) / (minHeight + gap)));
  rows.style.setProperty(
    "--program-row-height",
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

function verticalPadding(element: HTMLElement) {
  const style = getComputedStyle(element);
  return parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
}
