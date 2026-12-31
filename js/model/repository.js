/* MODEL · El «almacén» de la app: lee y guarda cada tipo de dato.
   El ViewModel le pide cosas («dame el menú», «guarda lo marcado de la semana 2»)
   sin saber cómo ni dónde se guardan. */

import * as store from "./storage.js";
import { KEYS, BACKUP_KEYS } from "./storage.js";
import { DEFAULT_MENU, DEFAULT_BREAKFAST } from "./defaultMenu.js";
import { SECTIONS } from "./sections.js";
import { buildPreset, findPreset } from "./presets.js";
import { clone, itemKey, norm, parseItem } from "./text.js";
import { isoDate, mondayOf } from "./calendar.js";

/* ---------- menú de 4 semanas ---------- */
/* Hay un menú general («base», el de siempre) y, si los creas, uno propio por estación.
   CUR dice cuál se está usando ahora; el ViewModel lo elige con useMenu(). */
let CUR="base";
const menuKey=id=>id==="base" ? KEYS.menu : KEYS.seasonMenu+id;
const weekKeyOf=(id,w)=>id==="base" ? KEYS.week+w : KEYS.week+id+"_"+w;
const weekKey=w=>weekKeyOf(CUR,w);

/* Menús guardados con versiones antiguas de la app: se pasan al formato actual (comida / cena).
   Los desayunos por día (sólo existieron el 30/9/2026) se quitan: ahora son recordatorios en la
   lista de la compra. Lo que llevaban se apunta en «breakfastFound» para no perderlo. */
let breakfastFound=[];
function migrate(menu){
  return menu.map(week=>week.map((day,di)=>{
    if(!(day && Array.isArray(day.meals))){
      const ds=(day && day.dishes) || [];
      if(di>=5 || ds.length<2) day={meals:[{id:"libre",name:"Libre",dishes:ds}]};
      else day={meals:[
        {id:"comida",name:"Comida",dishes:ds.slice(0,-1)},
        {id:"cena",  name:"Cena",  dishes:ds.slice(-1)}
      ]};
    }
    day.meals.filter(m=>m.id==="desayuno").forEach(m=>m.dishes.forEach(d=>d.ingredients.forEach(i=>{
      const p=parseItem(i.item);
      if(p.short) breakfastFound.push(p.hint ? p.short+" "+p.hint : p.short);
    })));
    day.meals=day.meals.filter(m=>m.id!=="desayuno");
    return day;
  }));
}
function loadMenu(id=CUR){
  let m;
  try{
    const raw=store.get(menuKey(id));
    m=migrate(raw ? JSON.parse(raw) : clone(DEFAULT_MENU));
  }catch(e){ m=migrate(clone(DEFAULT_MENU)); }
  if(!Array.isArray(m) || m.length!==4) m=migrate(clone(DEFAULT_MENU));
  return m;
}

let MENU=loadMenu();
seedBreakfast();

/* La primera vez, crea los recordatorios de desayuno (con lo que llevaban tus desayunos, si había) */
function seedBreakfast(){
  if(store.get(KEYS.bfSeeded)!=null) return;
  const seen=new Set(), names=[];
  (breakfastFound.length ? breakfastFound : DEFAULT_BREAKFAST).forEach(n=>{
    const k=itemKey(n); if(!seen.has(k)){ seen.add(k); names.push(n); }
  });
  const now=Date.now();
  store.setJSON(KEYS.staples, staples().concat(names.map((n,i)=>(
    {key:"fijo::"+(now+i)+"::"+norm(n), item:n, qty:null, unit:null, group:"desayuno"}))));
  store.set(KEYS.bfSeeded,"1");
}

/* El menú se devuelve «vivo»: quien lo cambie debe llamar luego a saveMenu() */
export function getMenu(){ return MENU; }
export function saveMenu(){ store.setJSON(menuKey(CUR), MENU); }
export function menuSnapshot(){ return store.get(menuKey(CUR)); }
export function resetMenu(){ MENU=migrate(clone(DEFAULT_MENU)); saveMenu(); }
/* vuelve a leer el menú (por ejemplo, porque han llegado cambios de la casa compartida) */
export function reload(){ if(CUR!=="base" && !hasSeasonMenu(CUR)) CUR="base"; MENU=loadMenu(CUR); }
export function restoreMenuSnapshot(raw){
  if(raw!=null) store.set(menuKey(CUR),raw);
  MENU=loadMenu();
}

/* ---------- menús por estación ---------- */
export function activeMenuId(){ return CUR; }
/* cambia el menú en uso («base» o una estación que tenga menú propio) */
export function useMenu(id){
  if(id!=="base" && !hasSeasonMenu(id)) id="base";
  if(id===CUR) return;
  CUR=id; MENU=loadMenu(id);
}
export function hasSeasonMenu(s){ return store.get(menuKey(s))!=null; }
/* un menú vacío: 4 semanas × 7 días, con comida y cena sin platos */
function emptyMenu(){
  return [0,1,2,3].map(()=>Array.from({length:7},()=>({meals:[
    {id:"comida",name:"Comida",dishes:[]},{id:"cena",name:"Cena",dishes:[]}]})));
}
/* de dónde salió el menú de una estación: id de un menú preparado, "copy", "empty",
   "mine:…" (uno personalizado que recuperaste) o null (no se sabe) */
export function seasonMenuKind(s){ return hasSeasonMenu(s) ? store.get(KEYS.seasonKind+s) : null; }
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
/* ¿el menú general lo has cambiado tú, o es el que trae la app? */
export function baseIsMine(){ return store.get(KEYS.menu)!=null && !same(loadMenu("base"),migrate(clone(DEFAULT_MENU))); }
/* id del menú preparado que tiene puesto la estación, sólo si está tal cual; si lo has editado, null */
export function seasonPreset(s){
  const k=seasonMenuKind(s);
  return findPreset(s,k) && same(loadMenu(s),buildPreset(s,k)) ? k : null;
}
/* Tus menús personalizados de una estación: [{id, from, live}]. «from» dice de dónde salió;
   «live» es el que está puesto ahora (sus datos están en el menú de la estación). */
const mineList=s=>{ const l=store.getJSON(KEYS.seasonMine+s,[]); return Array.isArray(l) ? l : []; };
export function seasonMine(s){
  const list=mineList(s).map(x=>({id:x.id,from:x.from,live:false}));
  if(!hasSeasonMenu(s) || seasonPreset(s)) return list;
  const kind=seasonMenuKind(s), found=list.find(x=>"mine:"+x.id===kind);
  if(found) found.live=true; else list.push({id:"live",from:kind,live:true});
  return list;
}
/* los datos de cualquier menú que se puede elegir, para verlo antes */
export function peekMenu(s,kind){
  if(kind==="base") return loadMenu("base");
  if(findPreset(s,kind)) return buildPreset(s,kind);
  const m=seasonMine(s).find(x=>"mine:"+x.id===kind);
  if(!m) return null;
  return m.live ? loadMenu(s) : migrate(clone(mineList(s).find(x=>x.id===m.id).menu));
}
/* si el menú puesto es personalizado, se guarda antes de cambiarlo por otro: así no se pierde nunca */
function keepMine(s){
  const live=seasonMine(s).find(x=>x.live);
  if(!live) return;
  const list=mineList(s), menu=loadMenu(s), old=list.find(x=>x.id===live.id);
  if(old) old.menu=menu;
  else list.push({id:String(Date.now()),from:live.from,menu});
  store.setJSON(KEYS.seasonMine+s,list);
}
/* borra un personalizado guardado (no el que está puesto); devuelve cómo deshacerlo */
export function deleteMine(s,id){
  const k=KEYS.seasonMine+s, raw=store.get(k), rest=mineList(s).filter(x=>x.id!==id);
  if(rest.length) store.setJSON(k,rest); else store.remove(k);
  return ()=>store.set(k,raw);
}
/* Pone el menú de una estación. kind: "copy" (copia del general), "empty" (vacío), "base" (usar el
   general), "mine:…" (uno personalizado tuyo) o el id de un menú preparado (presets.js).
   Si el que había era personalizado, se guarda antes.
   from: si es la estación que toca, el menú que se estaba usando; lo que apuntaste a mano en su
   lista de la compra («Sólo esta compra») pasa a la lista del menú nuevo para que no se pierda.
   Devuelve una función que lo deja todo como estaba. */
export function setSeasonMenu(s,kind,from){
  const to = kind==="base" ? "base" : s;
  const keys=[menuKey(s),KEYS.seasonKind+s,KEYS.seasonMine+s].concat([0,1,2,3].map(w=>weekKeyOf(s,w)));
  if(from) keys.push(KEYS.swaps,...[0,1,2,3].map(w=>weekKeyOf("base",w)));
  const before=[...new Set(keys)].map(k=>[k,store.get(k)]);
  const notes = from ? [0,1,2,3].map(w=>((store.getJSON(weekKeyOf(from,w),null)||{}).custom)||[]) : null;

  const next = kind==="empty" ? emptyMenu() : peekMenu(s,kind==="copy" ? "base" : kind);
  if(!next) return ()=>{}; /* ya no existe (lo borró otro móvil de la casa) */
  keepMine(s);
  if(kind==="base"){ store.remove(menuKey(s)); store.remove(KEYS.seasonKind+s); }
  else{
    store.setJSON(menuKey(s), next);
    store.set(KEYS.seasonKind+s,kind);
  }
  /* lo tachado era de los platos de antes */
  [0,1,2,3].forEach(w=>{ if(store.get(weekKeyOf(s,w))!=null) store.remove(weekKeyOf(s,w)); });
  if(from){
    if(store.get(KEYS.swaps)!=null) store.remove(KEYS.swaps); /* los cambios de día también */
    notes.forEach((list,w)=>{
      if(!list.length) return;
      const empty={checked:{},overrides:{},removed:[],custom:[]};
      if(from==="base"){ const old=store.getJSON(weekKeyOf("base",w),empty); store.setJSON(weekKeyOf("base",w),{...old,custom:[]}); }
      const st={...empty,...(store.getJSON(weekKeyOf(to,w),null)||{})};
      st.custom=(st.custom||[]).concat(list.filter(c=>!(st.custom||[]).some(x=>x.key===c.key)));
      store.setJSON(weekKeyOf(to,w),st);
    });
  }
  if(CUR===s && kind==="base") CUR="base";
  MENU=loadMenu();
  return ()=>{
    before.forEach(([k,v])=>{ if(v!=null) store.set(k,v); else if(store.get(k)!=null) store.remove(k); });
    if(CUR===s && !hasSeasonMenu(s)) CUR="base";
    MENU=loadMenu();
  };
}
export function seasonSetting(){ return store.get(KEYS.season) || "auto"; }
export function setSeasonSetting(v){ store.set(KEYS.season,v); }

/* ---------- lo marcado en la lista de cada semana ---------- */
export function weekState(w){
  const s=store.getJSON(weekKey(w),null);
  if(!s) return {checked:{},overrides:{},removed:[],custom:[]};
  /* lo guardado antes de agrupar por singular («patatas») pasa a la clave nueva («patata») */
  const fix=k=>(/^(custom|fijo)::/.test(k) ? k : itemKey(k));
  const remap=o=>{ const r={}; Object.keys(o||{}).forEach(k=>{ r[fix(k)]=o[k]; }); return r; };
  s.checked=remap(s.checked); s.overrides=remap(s.overrides);
  s.removed=[...new Set((s.removed||[]).map(fix))];
  return s;
}
export function saveWeekState(w,s){ store.setJSON(weekKey(w), s); }

/* ---------- básicos de despensa (lo que casi siempre hay en casa) ---------- */
export function basicsOverrides(){ return store.getJSON(KEYS.basics,{}) || {}; }
export function saveBasicsOverrides(o){ store.setJSON(KEYS.basics,o); }
export function hideBasics(){ return store.get(KEYS.hide)==="1"; }
export function setHideBasics(on){ store.set(KEYS.hide, on?"1":"0"); }

/* ---------- orden de los pasillos ---------- */
export function aisleOrder(){
  let ids=store.getJSON(KEYS.aisles,null);
  const valid=SECTIONS.map(s=>s.id);
  if(!Array.isArray(ids)) ids=[];
  ids=ids.filter(i=>valid.indexOf(i)>=0);
  valid.forEach(i=>{ if(ids.indexOf(i)<0) ids.push(i); });
  return ids;
}
export function saveAisles(ids){ store.setJSON(KEYS.aisles, ids); }
export function defaultAisles(){ return SECTIONS.map(s=>s.id); }

/* ---------- productos fijos (casa, limpieza…) ---------- */
export function staples(){ const s=store.getJSON(KEYS.staples,[]); return Array.isArray(s) ? s : []; }
export function saveStaples(list){ store.setJSON(KEYS.staples,list); }

/* ---------- gasto: lo que costó cada compra ---------- */
/* cada apunte: {id, date:"2026-10-13", amount:62.4, week:1} */
export function spending(){ const s=store.getJSON(KEYS.spend,[]); return Array.isArray(s) ? s : []; }
export function saveSpending(list){ store.setJSON(KEYS.spend,list); }

/* ---------- ajustes ---------- */
export function notifyOn(){ return store.get(KEYS.notify)==="1"; }
export function setNotifyOn(on){ store.set(KEYS.notify, on?"1":"0"); }
export function hideDone(){ return store.get(KEYS.hideDone)==="1"; }
export function setHideDone(on){ store.set(KEYS.hideDone, on?"1":"0"); }
export function cycleStart(){ return store.get(KEYS.start); }
export function setCycleStart(iso){ if(iso) store.set(KEYS.start,iso); }
export function peopleSetting(){ return store.get(KEYS.people); }
export function setPeople(n){ store.set(KEYS.people,String(n)); }
export function theme(){ return store.get(KEYS.theme); }
export function setTheme(t){ store.set(KEYS.theme,t); }

/* ---------- cambios de día: sólo valen la semana real en que se hicieron ---------- */
export function loadSwaps(today){
  const s=store.getJSON(KEYS.swaps,null);
  if(s && s.monday===isoDate(mondayOf(today)) && Array.isArray(s.list)) return s;
  return null;
}
export function saveSwaps(today,w,list){
  if(!list.length){ store.remove(KEYS.swaps); return; }
  store.setJSON(KEYS.swaps,{monday:isoDate(mondayOf(today)), week:w, list:list});
}

/* ---------- copia de seguridad ---------- */
export function lastBackup(){ return parseInt(store.get(KEYS.backup),10) || null; }
export function markBackup(now){ store.set(KEYS.backup,String(now)); }
export function firstSeen(now){
  let v=parseInt(store.get(KEYS.seen),10);
  if(!v){ v=now; store.set(KEYS.seen,String(now)); }
  return v;
}
export function snoozeUntil(){ return parseInt(store.get(KEYS.snooze),10) || null; }
export function setSnooze(until){ store.set(KEYS.snooze,String(until)); }
/* ¿Hay algo tuyo que merezca copia? (cambios en el menú, la lista, pasillos…) */
export function hasOwnData(){
  return [KEYS.menu,KEYS.basics,KEYS.aisles,KEYS.staples,KEYS.spend,KEYS.week+"0",KEYS.week+"1",KEYS.week+"2",KEYS.week+"3"]
    .some(k=>store.get(k)!=null);
}
export function exportData(){
  const out={app:"menuse",version:1,exported:new Date().toISOString(),data:{}};
  BACKUP_KEYS.forEach(k=>{ const v=store.get(k); if(v!=null) out.data[k]=v; });
  if(out.data[KEYS.menu]==null) out.data[KEYS.menu]=JSON.stringify(loadMenu("base"));
  return out;
}
/* Devuelve null si ha ido bien, o el motivo si no */
export function importData(text){
  let obj;
  try{ obj=JSON.parse(text); }catch(e){ return "Ese texto no es una copia válida de Menuse."; }
  if(!obj || (obj.app!=="menuse" && obj.app!=="vianda") || !obj.data) return "Ese archivo no es una copia de Menuse.";
  Object.keys(obj.data).forEach(k=>{ if(BACKUP_KEYS.indexOf(k)>=0) store.set(k,obj.data[k]); });
  CUR="base"; MENU=loadMenu("base");
  return null;
}
