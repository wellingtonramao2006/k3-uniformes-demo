export const shapes={
front:{torso:'M 390 84 Q 224 198 215 350 Q 204 437 242 516 L 194 1390 L 929 1390 L 880 520 Q 930 417 897 327 Q 879 204 730 86 Z',neck:'M 373 0 H 751 V 73 Q 713 183 560 185 Q 404 180 373 73 Z',side:'M 226 568 L 250 555 Q 291 883 268 1110 L 232 1398 H 170 Z M 882 561 L 867 552 Q 828 846 854 1115 L 900 1398 H 955 Z'},
back:{torso:'M 429 35 Q 222 177 216 347 Q 195 423 240 510 L 195 1395 L 931 1395 L 875 508 Q 928 407 904 338 Q 889 164 698 36 Z',neck:'M 379 0 H 744 V 49 Q 562 81 379 49 Z',side:'M 226 570 L 250 558 Q 300 879 265 1150 L 230 1398 H 170 Z M 878 564 L 855 557 Q 820 860 854 1138 L 899 1398 H 960 Z'},
angle:{torso:'M 401 93 Q 175 213 179 346 Q 187 446 236 535 L 185 1410 H 884 L 820 560 Q 857 406 814 280 Q 791 175 702 120 L 684 0 Z',neck:'M 431 0 H 732 Q 763 27 715 75 Q 621 177 491 186 Q 403 197 386 149 Q 374 111 403 61 Z',side:'M 800 480 L 845 452 L 923 1407 H 801 Q 848 918 800 480 Z'}
};
// Row anchors follow the exterior torso and visible turn of the side seam.
// Both orthographic views traverse the same periodic two-panel artwork.
const tracks={
 front:[[0,235,886],[490,232,885],[745,251,866],[1010,240,883],[1402,192,929]],
 back:[[0,233,889],[490,236,885],[746,251,872],[1010,238,885],[1402,193,929]],
 angle:[[0,205,810],[490,212,817],[746,232,801],[1010,219,804],[1402,171,836]]
};
function interpolate(points,y){
 const i=points.findIndex(p=>p[0]>=y);
 if(i<=0)return points[0].slice(1);
 const [p,a,b]=points[i-1],[q,c,d]=points[i],t=(y-p)/(q-p);
 return [a+(c-a)*t,b+(d-b)*t]
}
export function phase(view,x,y){
 const [left,right]=interpolate(tracks[view],y);
 if(view==='angle'){
  if(x>right)return 1+(x-right)/770;
  return .035+.965*(x-left)/(right-left)
 }
 return (view==='back'?1:0)+(x-left)/(right-left)
}
export function coordinateMap(view,width,height,atlasWidth){
 const map=new Uint16Array(width*height);
 for(let y=0;y<height;y++){
  const [left,right]=interpolate(tracks[view],y),offset=view==='back'?1:view==='angle'?.035:0;
  for(let x=0;x<width;x++){
   const u=view==='angle'&&x>right?1+(x-right)/770:offset+(x-left)/(right-left)*(view==='angle'?.965:1);
   map[y*width+x]=Math.floor(((u%2+2)%2)*atlasWidth/2)
  }
 }
 return map
}
