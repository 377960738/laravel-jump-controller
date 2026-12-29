import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { SourceCache } from '../src/core/source-cache';

describe('SourceCache', () => {
  it('computes each source once, including undefined results', () => {
    const cache = new SourceCache<undefined>(2);
    let computations = 0;
    const compute = (): undefined => { computations += 1; return undefined; };
    cache.resolve('a', compute);
    cache.resolve('a', compute);
    assert.equal(computations, 1);
  });

  it('evicts the least recently used source', () => {
    const cache = new SourceCache<string>(2);
    const computed: string[] = [];
    const resolve = (source: string): string => cache.resolve(source, () => {
      computed.push(source);
      return source;
    });
    for (const source of ['a', 'b', 'a', 'c', 'a', 'b']) assert.equal(resolve(source), source);
    assert.deepEqual(computed, ['a', 'b', 'c', 'b']);
  });
});
