/** CSS object-position for an image's CMS focal point; the centre when none is set. */
export function focusPosition(image: { focus?: { x: number; y: number } }): string {
  return image.focus ? `${image.focus.x}% ${image.focus.y}%` : "50% 50%";
}
