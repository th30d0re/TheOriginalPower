import {writeFileSync} from 'node:fs';
import {open} from './factcheck.mjs';
const db=open();const rows=db.prepare('SELECT * FROM claims ORDER BY normalized_text,id').all().map(c=>({...c,sources:db.prepare('SELECT title,url_or_file,exact_quote,quote_confirmed FROM sources WHERE claim=? ORDER BY id').all(c.id)}));
writeFileSync(new URL('./claims.jsonl',import.meta.url),rows.map(JSON.stringify).join('\n')+(rows.length?'\n':''));
console.log(`exported ${rows.length} claims`);
