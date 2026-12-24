import { paths } from '../src/lib/server/db';
import { importMediaFromDirectory } from '../src/lib/server/media-store';

const result = await importMediaFromDirectory(paths.imageDir);
console.log(`Imported ${result.added} media file(s); skipped ${result.skipped} existing file(s).`);
