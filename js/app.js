/* PUNTO DE ARRANQUE · Conecta las tres partes:
   crea el ViewModel, le dice a la View que se repinte cada vez que algo cambie,
   y engancha lo que es de la «carcasa» de la app: pestañas, semanas, tema y modo sin conexión. */

import { createAppViewModel } from "./viewmodel/appViewModel.js";
import { el, svg, showSnack, applyTheme, linkBtn, isSheetOpen } from "./view/dom.js";
const HOUSE_ICON='<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>';
import { renderHoy } from "./view/hoyView.js";
import { renderSemana } from "./view/semanaView.js";
import { renderCompra } from "./view/compraView.js";
import { openSettingsSheet } from "./view/sheets/settingsSheet.js";
import { openHouseSheet } from "./view/sheets/houseSheet.js";
import "./view/install.js"; /* escucha desde el principio el aviso de «se puede instalar» */
import { publishPlan } from "./view/notify.js";
import { openWeekPicker } from "./view/sheets/weekSheets.js";

const vm=createAppViewModel();

const $=id=>document.getElementById(id);
const views={
  hoy:   {section:$("viewHoy"),    tab:$("tabHoy"),    render:renderHoy},
  semana:{section:$("viewSemana"), tab:$("tabSemana"), render:renderSemana},
  shop:  {section:$("viewShop"),   tab:$("tabShop"),   render:renderCompra}
};

/* ---------- pintar ---------- */
let lastView=null;
function render(){
  /* pastilla de la cabecera: qué semana miras (barra roja) y cuál toca (barra gris) */
  const pill=$("weekPill");
  pill.textContent="";
  const bars=el("span",{className:"bars","aria-hidden":"true"});
  vm.weekButtons().forEach(b=>{
    const i=el("i");
    if(b.selected) i.classList.add("on");
    if(b.now) i.classList.add("now");
    bars.append(i);
  });
  pill.append(el("span",{text:"Semana "+(vm.week+1)}),bars);
  pill.setAttribute("aria-label","Semana "+(vm.week+1)+(vm.week===vm.curWeek?", la de esta semana":"")+". Elegir otra");
  $("settingsBtn").classList.toggle("nudge", !!vm.backupReminder());

  /* nombre de la casa compartida bajo el logo (nada si no estás en ninguna) */
  const house=vm.houseInfo(), tag=$("houseTag");
  tag.hidden=!house.code;
  tag.textContent="";
  if(house.code){
    tag.append(svg(HOUSE_ICON,"2.2"),el("span",{text:house.name}));
    tag.setAttribute("aria-label","Casa compartida: "+house.name+". Ver la casa");
  }

  /* aviso al mirar el menú de otra estación */
  const banner=$("banner"), sb=vm.seasonBanner();
  banner.textContent="";
  if(sb) banner.append(el("div",{className:"note seasonnote s-"+sb.id},
    el("span",null,"Estás viendo el menú de ",el("b",{text:sb.label.toLowerCase()}),"."),
    linkBtn("Volver",()=>vm.stopViewingSeason())));

  /* pestaña activa */
  for(const k in views){
    const v=views[k], on=k===vm.view;
    v.section.hidden=!on;
    v.tab.setAttribute("aria-selected",on?"true":"false");
  }
  views[vm.view].render(views[vm.view].section,vm);
  if(lastView!==vm.view){ window.scrollTo(0,0); lastView=vm.view; }
}
vm.subscribe(render);
/* cada vez que cambia algo, se actualiza el plan de avisos del congelador (para el service worker) */
let planTimer=null;
vm.subscribe(()=>{ clearTimeout(planTimer); planTimer=setTimeout(()=>publishPlan(vm),800); });

/* ---------- carcasa ---------- */
for(const k in views) views[k].tab.addEventListener("click",()=>vm.setView(k));
$("settingsBtn").addEventListener("click",()=>openSettingsSheet(vm));
$("houseTag").addEventListener("click",()=>openHouseSheet(vm));
$("weekPill").addEventListener("click",()=>openWeekPicker(vm));

/* tema claro / oscuro (se cambia en Ajustes) */
applyTheme(vm.theme());

/* con o sin conexión cambia el aviso de la lista */
window.addEventListener("online", ()=>{ if(vm.view==="shop") render(); });
window.addEventListener("offline",()=>{ if(vm.view==="shop") render(); });

/* si la app se queda abierta en segundo plano y cambia el día, ponerse al día al volver */
const checkDate=()=>{ if(!document.hidden) vm.checkDate(); };
document.addEventListener("visibilitychange",checkDate);
/* Android: si sales de la app con el cursor en una caja de texto, al volver no sale el teclado al tocarla
   (para el móvil ya estaba escribiendo). Al salir, se suelta la caja; al volver, un toque la activa bien. */
document.addEventListener("visibilitychange",()=>{
  if(document.hidden && document.activeElement && document.activeElement.blur) document.activeElement.blur();
});
window.addEventListener("focus",checkDate);
setInterval(checkDate,60000);

/* ---------- casa compartida: recoger los cambios de los demás ---------- */
/* al abrir, al volver a la app, al recuperar la conexión y cada 20 s mientras se mira.
   Con una ventana abierta (editando un plato…) se espera a que se cierre. */
const syncNow=()=>{
  if(document.hidden || !vm.houseInfo().code) return;
  if(isSheetOpen()) return; /* lo intenta de nuevo en la próxima vuelta */
  vm.syncNow().catch(()=>{});
};
document.addEventListener("visibilitychange",syncNow);
window.addEventListener("online",syncNow);
setInterval(syncNow,20000);

/* ---------- modo sin conexión y aviso de versión nueva ---------- */
let updateShown=false;
function showUpdate(){
  if(updateShown) return;
  updateShown=true;
  showSnack("Hay una versión nueva de Menuse","Recargar",()=>location.reload(),0);
}
if("serviceWorker" in navigator && location.protocol==="https:"){
  const hadController=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("message",e=>{ if(e.data && e.data.type==="update") showUpdate(); });
  navigator.serviceWorker.addEventListener("controllerchange",()=>{ if(hadController) showUpdate(); });
  window.addEventListener("load",()=>{
    navigator.serviceWorker.register("sw.js").catch(()=>{});
    navigator.serviceWorker.ready.then(r=>{ if(r.active) r.active.postMessage({type:"hello"}); }).catch(()=>{});
  });
}

vm.setView("hoy");
publishPlan(vm);
syncNow();

/* enlace de invitación (…/?casa=K7PM-3QXD): se quita de la dirección y se abre la casa con el código puesto */
try{
  const invite=new URLSearchParams(location.search).get("casa");
  if(invite){
    history.replaceState(null,"",location.pathname+location.hash);
    openHouseSheet(vm,{join:invite});
  }
}catch(e){}
