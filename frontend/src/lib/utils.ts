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
