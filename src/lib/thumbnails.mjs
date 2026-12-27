// Cache identity includes the master image digest and the rendition.
export const widths = {posters:300, portraits:224, backdrops:448};
export const mobileWidth = 768;
export function thumbnail(path, digest, width = widths[path.split('/')[1]]) {
  return 'thumbs/'+digest.slice(0,16)+'-'+width+'.webp';
}
