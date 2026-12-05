import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('./app.mjs',import.meta.url),'utf8');
const directory=readFileSync(new URL('../directory.html',import.meta.url),'utf8');
test('catalogue fetches concurrently and revalidates without promoting records',()=>{assert.match(app,/Promise\.all\(paths\.map\(read\)\)/);assert.match(app,/cache:'no-cache'/);assert.match(app,/if\(!sources\.every\(Array\.isArray\)\)/);assert.match(app,/if \(!exploration\) return payload\.places/);});
test('directory has both city names and a single results live region',()=>{assert.match(directory,/العاصمة الإدارية الجديدة والعلمين الجديدة/);assert.match(directory,/id="count" aria-live="polite"/);assert.doesNotMatch(directory,/id="cards"[^>]*aria-live/);});
