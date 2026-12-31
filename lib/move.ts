const OLD = 'https://star-explorer-nu.vercel.app'
const NEW = 'https://star-explorer.org'
const KEY = 'star_explorer_v1'

/**
 * The site moved from OLD to NEW, and browsers keep saved progress separately for each address.
 * On OLD this sends visitors to the same page on NEW, with their progress after the #, which is
 * never sent to a server. On NEW it saves that progress, unless someone already plays there.
 * It runs before the app starts, so the app only ever sees the final state.
 */
export const moveScript = `(function(){try{
var o=${JSON.stringify(OLD)},n=${JSON.stringify(NEW)},k=${JSON.stringify(KEY)},l=location,h='#moved=';
if(l.origin===o){var d=null;try{d=localStorage.getItem(k)}catch(e){}
l.replace(n+l.pathname+l.search+(d?h+encodeURIComponent(d):''));return}
if(l.origin===n&&l.hash.indexOf(h)===0){var v=l.hash.slice(h.length);
history.replaceState(null,'',l.pathname+l.search);
if(document.referrer.indexOf(o+'/')!==0)return;
var c=JSON.parse(localStorage.getItem(k)||'{}');
if(c.player||Object.keys(c.profiles||{}).length)return;
v=decodeURIComponent(v);JSON.parse(v);localStorage.setItem(k,v)}
}catch(e){}})()`
