import { randomBytes } from 'node:crypto';
import { readFile, writeFile, access } from 'node:fs/promises';
const file = new URL('../.env.local', import.meta.url);
try {
  await access(file);
  console.log('.env.local already exists. Kept your settings.');
} catch {
  const example = await readFile(new URL('../.env.example', import.meta.url), 'utf8');
  await writeFile(file, example.replace('replace-this-with-at-least-32-random-characters', randomBytes(32).toString('hex')));
  console.log('.env.local created. Local demo admin password: TravelThailand2026!');
  console.log('Set DB_HOST, DB_PORT, DB_USER and DB_PASSWORD for your MySQL server. Change the admin password before online deployment.');
}
