export type Pagination = { page: number; pageSize: number; skip: number; take: number };

export function parsePagination(input: any, defaultPageSize = 20, maxPageSize = 100): Pagination {
  const page = Math.max(1, Number(input?.page ?? 1));
  const pageSizeRaw = Number(input?.pageSize ?? defaultPageSize);
  const pageSize = Math.max(1, Math.min(maxPageSize, pageSizeRaw));
  const skip = (page - 1) * pageSize;
  const take = pageSize;
  return { page, pageSize, skip, take };
}