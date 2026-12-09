let restoreTimer;
let originalViewport;
// Dismiss keyboard-driven form zoom. Restore pinch zoom immediately afterwards.
export function resetViewport() {
  const active=document.activeElement;
  if(active?.matches?.('input,textarea,select,[contenteditable="true"]'))active.blur();
  if(!window.matchMedia('(pointer: coarse)').matches || !(window.visualViewport?.scale>1.01))return;
  const meta=document.querySelector('meta[name="viewport"]');
  if(!meta)return;
  if(originalViewport===undefined)originalViewport=meta.getAttribute('content') || 'width=device-width, initial-scale=1';
  clearTimeout(restoreTimer);
  const base=originalViewport.split(',').filter(value=>!/^\s*(initial-scale|minimum-scale|maximum-scale|user-scalable)\s*=/i.test(value)).join(',');
  meta.setAttribute('content',`${base}, initial-scale=1, minimum-scale=1, maximum-scale=1`);
  restoreTimer=setTimeout(()=>{meta.setAttribute('content',originalViewport);originalViewport=undefined;},200);
}
