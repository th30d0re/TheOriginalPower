import {readFileSync, copyFileSync, existsSync, mkdirSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve, basename} from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const input = resolve(root, '../video/os_assets/rulings/rulings.json');
const output = resolve(root, 'public/assets/rulings');
mkdirSync(output, {recursive: true});
const rows = JSON.parse(readFileSync(input, 'utf8'));
const copied = rows.filter(row => existsSync(resolve(root, '../video/os_assets', row.crop_image)));
for (const row of copied) copyFileSync(resolve(root, '../video/os_assets', row.crop_image), resolve(output, basename(row.crop_image)));
// The page-first ruling view shows the full page, so every page image ships with the stage.
const pages = new Set(copied.map(row => row.page_image).filter(p => p && existsSync(resolve(root, '../video/os_assets', p))));
for (const p of pages) copyFileSync(resolve(root, '../video/os_assets', p), resolve(output, basename(p)));
writeFileSync(resolve(root, 'src/rulings.json'), JSON.stringify(copied.map(({id, crop_image, page_image, page_size_px, crop_box_page, highlights_crop, highlights_page}) => ({id, crop_image, page_image, page_size_px, crop_box_page, highlights_crop, highlights_page})), null, 2) + '\n');
console.log(`Copied ${copied.length} ruling crops and ${pages.size} full pages into stage-os.`);
