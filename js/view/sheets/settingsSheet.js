/* VIEW · Panel de ajustes: estación, menús por estación, tema y copia de seguridad.
   Está detrás del botón de la cabecera; son cosas que se tocan poco. */

import { el, svg, ICON, openSheet, closeSheet, sheetHeader, block, hintLine, applyTheme, switchBtn, sheetAlive } from "../dom.js";
import { openDataSheet } from "./dataSheet.js";
import { openSpendSheet } from "./shopSheets.js";
import { openSeasonSheet } from "./seasonSheet.js";
import { openHouseSheet } from "./houseSheet.js";
import { notifySupported, permission, enableNotifications, backgroundSupported, publishPlan, testNotification } from "../notify.js";
import { isInstalled, canInstall, promptInstall, onInstallChange } from "../install.js";

export function openSettingsSheet(vm){
  openSheet(host=>{
    const alive=sheetAlive(host);

    function draw(){
      host.textContent="";
      const info=vm.seasonInfo();
      sheetHeader(host,"Ajustes");

      /* --- menús por estación: la que toca, en grande y a todo color; las demás, debajo --- */
      const live=info.seasons.find(x=>x.isNow);
      const choose=id=>openSeasonSheet(vm,id);
      const edit=id=>{ closeSheet(); vm.viewSeason(id); };
      host.append(el("section",{className:"scard s-"+live.id},
        el("div",{className:"scard-top"},
          el("span",{className:"inuse"},svg(ICON.check,"3.4"),"En uso ahora"),
          svg(ICON[live.id],"1.6")),
        el("div",null,
          el("h3",{className:"scard-name",text:live.label}),
          el("p",{className:"scard-when",text:info.setting==="auto" ? live.range : "Fijada a mano"})),
        el("div",{className:"scard-menu"},
          el("span",{text:"Menú elegido"}),
          el("b",{text:live.menuName}),
          el("span",{text:live.menuDetail})),
        el("div",{className:"scard-btns"},
          el("button",{className:"btn",text:"Cambiar menú",onClick:()=>choose(live.id)}),
          el("button",{className:"btn line",text:"Editar platos",onClick:()=>edit(live.id)}))));

      host.append(block("Las demás estaciones",
        el("div",null,info.seasons.filter(x=>!x.isNow).map(x=>el("div",{className:"srow"},
          el("span",{className:"sicon s-"+x.id},svg(ICON[x.id],"2")),
          el("div",{className:"srow-text"},
            el("span",{className:"srow-name",text:x.label}),
            el("span",{className:"srow-sub",text:x.hasMenu ? x.menuName : x.presets ? x.presets+" menús preparados" : "Usa tu menú de siempre"})),
          el("button",{className:"btn ghost sm","aria-label":(x.hasMenu?"Cambiar":"Elegir")+" el menú de "+x.label.toLowerCase(),
            text:x.hasMenu?"Cambiar":"Elegir",onClick:()=>choose(x.id)})))),
        hintLine("Mientras no elijas, la estación usa tu menú de siempre.")));

      /* --- qué estación toca --- */
      const choices=[{id:"auto",label:"Automática"}].concat(info.seasons.map(s=>({id:s.id,label:s.label})));
      host.append(block("Estación en uso",
        el("div",{className:"chips"},choices.map(c=>el("button",{
          text:c.label,"aria-pressed":info.setting===c.id?"true":"false",
          onClick:()=>{ vm.setSeasonSetting(c.id); draw(); }}))),
        hintLine("En automática cambia sola con la fecha.")));

      /* --- instalar como app --- */
      if(!isInstalled()){
        host.append(block("App",
          canInstall()
            ? el("button",{className:"btn full",text:"Instalar Menuse como app",onClick:async()=>{
                if(await promptInstall()) draw();
              }})
            : hintLine("Para instalarla como app: menú ⋮ de Chrome → «Instalar aplicación». Si sólo aparece «Añadir a pantalla de inicio», elige «Instalar», no «Crear acceso directo».",{marginTop:"0"}),
          hintLine("Instalada sale en el cajón de aplicaciones, se abre a pantalla completa y conserva tu menú y tu lista.")));
      }

      /* --- casa compartida --- */
      const house=vm.houseInfo();
      host.append(block("Casa compartida",
        house.code
          ? el("p",{className:"set-now"},"Estás en ",el("b",{text:"«"+house.name+"»"}),".")
          : el("p",{className:"set-now"},"No estás en ninguna casa: tus datos sólo están en este móvil."),
        el("button",{className:"btn ghost full",text:house.code?"Ver la casa":"Compartir con tu familia",onClick:()=>openHouseSheet(vm)}),
        house.code ? null : hintLine("Crea una casa o únete a una con un código: todos los móviles de la casa verán el mismo menú y la misma lista.")));

      /* --- apariencia --- */
      const cur=vm.theme();
      const th=cur==="dark"||cur==="light" ? cur : "auto";
      host.append(block("Apariencia",
        el("div",{className:"chips"},[{id:"auto",label:"Automática"},{id:"light",label:"Clara"},{id:"dark",label:"Oscura"}].map(t=>
          el("button",{text:t.label,"aria-pressed":th===t.id?"true":"false",
            onClick:()=>{ vm.setTheme(t.id); applyTheme(t.id); draw(); }})))));

      /* --- avisos del congelador --- */
      if(notifySupported()){
        const on=vm.notifyOn() && permission()==="granted";
        const status=el("p",{className:"hintline",style:{marginTop:"8px"}});
        const sw=switchBtn("Avisos del congelador en el móvil",on,async()=>{
          if(on){ vm.setNotifyOn(false); await publishPlan(vm); draw(); return; }
          const ok=await enableNotifications(vm);
          if(ok){ vm.setNotifyOn(true); testNotification(); }
          else if(permission()==="denied") status.textContent="El móvil tiene bloqueadas las notificaciones de Menuse. Actívalas en Ajustes del móvil → Aplicaciones → Menuse → Notificaciones.";
          draw();
        });
        host.append(block("Avisos del congelador",
          el("div",{className:"switchrow",style:{paddingTop:"0"}},el("span",{text:"Avisarme en el móvil la víspera"}),sw),
          status,
          hintLine("Marca con el copo ❄ los ingredientes que tengas congelados (en el editor de cada plato). La víspera sale el aviso en Hoy y, si lo activas, también como notificación.")));
        if(on) backgroundSupported().then(ok=>{
          status.textContent = ok
            ? "Activados. El móvil revisa la app un par de veces al día, así que el aviso llega a lo largo del día (desde las 8:00), no a una hora exacta."
            : "Activados, pero este móvil sólo deja avisar con la app instalada (Ajustes → App) y con Chrome. Mientras tanto lo verás al abrir la app, en Hoy.";
        });
      }

      /* --- gasto --- */
      host.append(block("Gasto en la compra",
        el("button",{className:"btn ghost full",text:"Ver el gasto por meses",onClick:()=>openSpendSheet(vm)})));

      /* --- copia de seguridad --- */
      host.append(block("Copia de seguridad",
        vm.backupReminder() ? hintLine("Hace tiempo que no guardas una copia de tu menú.",{marginTop:"0",marginBottom:"8px"}) : null,
        el("button",{className:"btn ghost full",text:"Guardar o restaurar una copia",onClick:()=>openDataSheet(vm)})));

      host.append(el("div",{className:"sheet-actions"},
        el("button",{className:"btn full",text:"Listo",onClick:closeSheet})));
    }
    draw();
    /* si Chrome avisa de que ya se puede instalar mientras el panel está abierto */
    const off=onInstallChange(()=>{ if(alive()) draw(); else off(); });
  });
}
