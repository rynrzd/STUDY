import { readFileSync } from 'node:fs';
export const uri = 'ui://avecstudy/revision-v1.html';
export const html = readFileSync(new URL('./ui.generated.html',import.meta.url),'utf8');
