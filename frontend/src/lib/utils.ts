export { cn } from "cn";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

/** SQLite drops timezone info, so treat offset-less timestamps as UTC */
export function parseApiDate(iso: string) {
  const hasZone = /(Z|[+-]\d{2}:?\d{2})$/.test(iso);
  return new Date(hasZone ? iso : `${iso}Z`);
}

export function formatDate(iso: string) {
  return dateFormatter.format(parseApiDate(iso));
}

/** Parses a route segment into a positive integer id, or `null` */
export function parseId(value: string) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function initials(name: string) {
  return name.slice(0, 2).toUpperCase();
}

/** `getNextPageParam` for the API's skip/limit pages: where the next page starts, or `undefined` after the last */
export function nextPageSkip(page: {
  skip: number;
  limit: number;
  has_more: boolean;
}) {
  return page.has_more ? page.skip + page.limit : undefined;
}

/** Parses a `?skip=` search param into a non-negative integer (default 0) */
export function parseSkip(value: string | null) {
  const skip = Number(value ?? 0);
  return Number.isInteger(skip) && skip >= 0 ? skip : 0;
}
