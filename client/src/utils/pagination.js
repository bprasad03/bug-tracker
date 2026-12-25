/**
 * True when the list was opened on a page after its last one, for example from an old link or
 * after the bugs on the last page were deleted. A list with no results only has page 1.
 */
export function isPastLastPage({ page, totalPages }) {
  return page > 1 && page > totalPages;
}

/** The same query string without the page, so a link to it opens page 1 with the same filters. */
export function firstPageSearch(searchParams) {
  const params = new URLSearchParams(searchParams);
  params.delete('page');
  const search = params.toString();
  return search ? `?${search}` : '';
}
