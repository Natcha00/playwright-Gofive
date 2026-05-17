import fs from 'fs';
import path from 'path';

const RESULTS_DIR = 'test-results';
const OUT_DIR = 'videos';

function findVideos(dir, found = []) {
  if (!fs.existsSync(dir)) return found;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      findVideos(fullPath, found);
    } else if (entry.name === 'video.webm') {
      found.push(fullPath);
    }
  }
  return found;
}

function safeName(name) {
  return name.replace(/[^\w.-]+/g, '_').replace(/_+/g, '_').slice(0, 120);
}

const videos = findVideos(RESULTS_DIR);
if (videos.length === 0) {
  console.log('No videos in test-results/. Run tests first (npm test).');
  process.exit(0);
}

fs.mkdirSync(OUT_DIR, { recursive: true });
for (const src of videos) {
  const base = safeName(path.basename(path.dirname(src)));
  const dest = path.join(OUT_DIR, `${base}.webm`);
  fs.copyFileSync(src, dest);
  console.log(`→ ${dest}`);
}

console.log(`\n${videos.length} video(s) in ${OUT_DIR}/`);
