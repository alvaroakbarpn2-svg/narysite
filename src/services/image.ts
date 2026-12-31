export async function readImage(file: File, width: number, ratio = 1, quality = 0.75): Promise<string> {
  const img = await createImageBitmap(file);
  const c = document.createElement('canvas');
  c.width = width; c.height = Math.round(width * ratio);
  const s = Math.max(c.width / img.width, c.height / img.height);
  c.getContext('2d')!.drawImage(img, (c.width - img.width * s) / 2, (c.height - img.height * s) / 2, img.width * s, img.height * s);
  return c.toDataURL('image/jpeg', quality);
}
