export function asset(file) {
  return new URL('./art/'+file,import.meta.url).href;
}
export function picture(name) {
  const img = new Image();
  img.src = asset(name+'.webp');
  return img;
}
