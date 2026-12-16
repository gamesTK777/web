export function asset(file) {
  return new URL('./art/'+file,import.meta.url).href;
}
export function picture(name, revision) {
  const img = new Image();
  const src = asset(name+'.webp');
  // Embedded artwork in the standalone edition already carries its own content.
  img.src = revision && !src.startsWith('data:') ? src+'?v='+revision : src;
  return img;
}
