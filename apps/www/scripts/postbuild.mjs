import { copyFile, access } from 'node:fs/promises';

async function main() {
  try {
    await access('out');
  } catch {
    return;
  }
  await copyFile('public/404.html', 'out/404.html');
}

await main();
