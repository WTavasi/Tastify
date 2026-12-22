import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const PUBLIC = fileURLToPath(new URL('../../frontend/public', import.meta.url));

const hash = createHash('sha256');
for (const folder of ['css', 'js']) {
  for (const file of readdirSync(join(PUBLIC, folder)).sort())
    hash.update(readFileSync(join(PUBLIC, folder, file)));
}

/** Changes whenever a stylesheet or script does, so a new page can never be paired with an old one. */
export const ASSET_VERSION = hash.digest('hex').slice(0, 8);
