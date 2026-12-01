import fs from 'node:fs';
import path from 'node:path';

/** Reads a migrated HTML fragment from /content at build time. */
export function readFragment(kind: 'tools' | 'guides', slug: string): string {
  return fs.readFileSync(path.join(process.cwd(), 'content', kind, `${slug}.html`), 'utf8');
}
