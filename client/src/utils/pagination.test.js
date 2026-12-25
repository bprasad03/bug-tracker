import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { firstPageSearch, isPastLastPage } from './pagination.js';

describe('isPastLastPage', () => {
  test('is false on the first page, even without results', () => {
    assert.equal(isPastLastPage({ page: 1, totalPages: 3 }), false);
    assert.equal(isPastLastPage({ page: 1, totalPages: 0 }), false);
  });

  test('is false on the last page', () => {
    assert.equal(isPastLastPage({ page: 3, totalPages: 3 }), false);
  });

  test('is true after the last page', () => {
    assert.equal(isPastLastPage({ page: 4, totalPages: 3 }), true);
    assert.equal(isPastLastPage({ page: 99, totalPages: 1 }), true);
  });

  test('is true after page 1 when there are no results', () => {
    assert.equal(isPastLastPage({ page: 2, totalPages: 0 }), true);
  });
});

describe('firstPageSearch', () => {
  test('keeps the filters and drops the page', () => {
    const params = new URLSearchParams({ status: 'open', page: '5', q: 'login button' });

    assert.equal(firstPageSearch(params), '?status=open&q=login+button');
  });

  test('is empty when the page was the only parameter', () => {
    assert.equal(firstPageSearch(new URLSearchParams({ page: '5' })), '');
  });

  test('does not change the original parameters', () => {
    const params = new URLSearchParams({ page: '5' });
    firstPageSearch(params);

    assert.equal(params.get('page'), '5');
  });
});
