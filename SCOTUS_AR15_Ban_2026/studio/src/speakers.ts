export type Speaker = {display:string;side:string;color:string;initials:string;photo?:string};
export const bench=['barrett','gorsuch','sotomayor','thomas','roberts','alito','kagan','kavanaugh','jackson'];
export const counsel=['patterson','sauer','prelogar'];
export const speakers:Record<string,Speaker>=Object.fromEntries(bench.map(id=>[id,{display:id==='roberts'?'Chief Justice Roberts':`Justice ${id[0].toUpperCase()+id.slice(1)}`,side:'bench',color:'#e8c99b',initials:id.slice(0,2).toUpperCase()}]));
Object.assign(speakers,{patterson:{display:'Mr. Patterson',side:'challengers',color:'#4fc3e8',initials:'PA'},sauer:{display:'General Sauer (U.S., supporting challengers)',side:'united-states',color:'#e0a33c',initials:'SA'},prelogar:{display:'Ms. Prelogar (Cook County, Connecticut)',side:'respondents',color:'#e05252',initials:'PR'},emmanuel_theodore:{display:'Emmanuel Theodore',side:'host',color:'#f1e6d2',initials:'ET'}});

/** Public-domain official portraits in public/speakers (see CREDITS.md). Anyone missing shows initials. */
const photos=[...bench,'sauer','prelogar'];
for(const id of photos)speakers[id].photo=`/speakers/${id}.jpg`;
