import { mkdir, readdir } from "node:fs/promises";
import { basename, join } from "node:path";
import sharp from "sharp";

const output = "public/previews";
await mkdir(output, { recursive: true });

// Match the original mobile object-position (96% center) and 100:77 viewport.
const hero = sharp("public/media/yang-classroom.webp");
const { width, height } = await hero.metadata();
const crop = Math.round(height / 0.77);
await hero
  .extract({ left: Math.round((width - crop) * 0.96), top: 0, width: crop, height })
  .resize(840)
  .webp({ quality: 82 })
  .toFile(join(output, "classroom-mobile.webp"));

const jobs = [];
for (const dir of ["", "yt-webp", "media", "media/focus", "media/restored", "media/courses", "media/projects"]) {
  for (const file of await readdir(join("public", dir))) {
    if (!/\.(jpg|webp)$/.test(file) || file.startsWith("qr-") || file === "yang-classroom.webp") continue;
    const previewWidth = file === "yang.webp" ? 580 : dir === "" || dir === "yt-webp" ? 420 : dir === "media/focus" ? 300 : 720;
    const target = join(output, basename(file).replace(/\.jpg$/, ".webp"));
    jobs.push(() => sharp(join("public", dir, file)).rotate()
      .resize({ width: previewWidth, withoutEnlargement: true })
      .webp({ quality: 77 }).toFile(target));
  }
}
for (let i = 0; i < jobs.length; i += 4) await Promise.all(jobs.slice(i, i + 4).map(run => run()));
