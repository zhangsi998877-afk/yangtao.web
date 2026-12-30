export function preview(src) {
  const file = src.split("?")[0].split("/").pop().replace(/\.jpg$/, ".webp");
  return "/previews/" + file;
}
