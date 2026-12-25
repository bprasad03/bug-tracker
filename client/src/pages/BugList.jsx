import { useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getBugs } from '../api/bugs.js';
import { getProjects } from '../api/projects.js';
import { BugFilters } from '../components/BugFilters.jsx';
import { BugTable } from '../components/BugTable.jsx';
import { EmptyState, LoadError, Loading } from '../components/Feedback.jsx';
import { Pagination } from '../components/Pagination.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { firstPageSearch, isPastLastPage } from '../utils/pagination.js';

/** Filters and page live in the URL, so views can be shared and the back button works. */
export function BugList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const load = useCallback((signal) => getBugs(searchParams, signal), [searchParams]);
  const { data, error, isLoading, retry } = useFetch(load);
  const { data: projects } = useFetch(getProjects);

  function updateParams(changes) {
    const next = { ...Object.fromEntries(searchParams), ...changes };
    // Empty values would only clutter the URL.
    setSearchParams(Object.fromEntries(Object.entries(next).filter(([, value]) => value)));
  }

  return (
    <>
      <title>Bugs · Bug Tracker</title>
      <h1>Bugs</h1>
      <BugFilters
        projects={projects ?? []}
        filters={Object.fromEntries(searchParams)}
        onChange={(changes) => updateParams({ ...changes, page: '' })}
        onClear={() =>
          updateParams({ q: '', project: '', status: '', priority: '', assignedToMe: '', page: '' })
        }
      />
      {!data && !error && <Loading />}
      {error && <LoadError error={error} onRetry={retry} />}
      {data && (
        <div className="results" aria-busy={isLoading}>
          <p className="muted" role="status">
            {data.total} {data.total === 1 ? 'bug' : 'bugs'} found
          </p>
          {data.bugs.length > 0 ? (
            <BugTable bugs={data.bugs} />
          ) : isPastLastPage(data) ? (
            // Pagination is hidden when there is only one page, so this is the way back.
            <EmptyState title="This page is past the end of the list">
              <p>
                <Link to={{ search: firstPageSearch(searchParams) }}>Go to page 1</Link>
              </p>
            </EmptyState>
          ) : (
            <EmptyState title="Nothing to show here">
              <p>Try a different search, fewer filters or an earlier page.</p>
            </EmptyState>
          )}
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            onChange={(page) => updateParams({ page })}
          />
        </div>
      )}
    </>
  );
}
