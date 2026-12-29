/** Bounded least-recently-used cache for values derived purely from a file's source text. */
export class SourceCache<T> {
  private readonly entries = new Map<string, { value: T }>();

  constructor(private readonly limit: number) {}

  resolve(source: string, compute: () => T): T {
    let entry = this.entries.get(source);
    if (entry) this.entries.delete(source);
    else entry = { value: compute() };
    this.entries.set(source, entry);
    if (this.entries.size > this.limit) {
      const oldest = this.entries.keys().next();
      if (!oldest.done) this.entries.delete(oldest.value);
    }
    return entry.value;
  }
}
