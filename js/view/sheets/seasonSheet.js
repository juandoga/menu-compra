/* VIEW · «Elige el menú de invierno»: los menús preparados de una estación, con sus platos a la vista. */

import { el, svg, ICON, openSheet, closeSheet, sheetHeader, hintLine, pick4, showUndo } from "../dom.js";

export function openSeasonSheet(vm,season){
  openSheet(host=>{
    const info=vm.seasonChoices(season), name=info.label.toLowerCase();
    let sel=info.current || (info.presets[0] && info.presets[0].id) || null;
    let week=0;

    /* poner un menú: se cierra la ventana y se puede deshacer */
    const use=(kind,msg)=>{ const undo=vm.setSeasonMenu(season,kind); closeSheet(); showUndo(msg,undo); };

    function draw(){
      host.textContent="";
      sheetHeader(host, info.presets.length ? "Elige el menú de "+name : "Menú de "+name, "Ahora: "+info.menuName);
      const p=info.presets.find(x=>x.id===sel);

      if(p){
        host.append(el("div",{className:"presets s-"+season},info.presets.map(x=>
          el("button",{className:"preset","aria-pressed":x.id===sel?"true":"false",onClick:()=>{ sel=x.id; draw(); }},
            el("span",null,el("b",{text:x.name}),x.sub+(x.id===info.current?" · en uso":"")),
            x.id===sel ? el("span",{className:"pcheck"},svg(ICON.check,"3.2")) : null))));

        host.append(el("h3",{className:"stitle",text:"Los platos, semana a semana"}),
          pick4(week,w=>{ week=w; draw(); }),
          el("div",{className:"pweek"},vm.presetWeek(season,sel,week).map(d=>el("div",{className:"pday"},
            el("b",{text:d.day.slice(0,3)}),
            el("div",null,d.meals.map(m=>el("span",{className:"dline"},el("i",{className:"sw "+m.kind,"aria-hidden":"true"}),
              el("span",{text:m.text,"aria-label":m.name+": "+m.text}))))))));
      }

      const actions=el("div",{className:"sheet-actions"});
      if(p && sel!==info.current){
        actions.append(el("button",{className:"btn full",text:"Usar «"+p.name+"»",onClick:()=>use(sel,"Menú de "+name+": "+p.name)}));
        if(info.hasMenu) actions.append(hintLine("Sustituye al menú de "+name+" que tienes ahora, con los cambios que le hayas hecho."));
      }
      if(info.hasMenu) actions.append(el("button",{className:"btn ghost full",text:"Editar los platos del que tengo",onClick:()=>{ closeSheet(); vm.viewSeason(season); }}));
      if(!info.hasMenu) actions.append(el("div",{className:"addrow",style:{marginTop:"0"}},
        el("button",{className:"btn ghost",style:{flex:"1"},text:"Copiar el general",onClick:()=>use("copy","Menú de "+name+": copia del general")}),
        el("button",{className:"btn ghost",style:{flex:"1"},text:"Empezar vacío",onClick:()=>use("empty","Menú de "+name+" vacío")})));
      else actions.append(el("button",{className:"textdanger",text:"Quitarlo y usar el menú general",onClick:()=>use("base",info.label+" usa ahora el menú general")}));
      if(p) actions.append(hintLine("Después puedes cambiar cualquier plato con el lápiz. Lo que habías tachado en la lista empieza de cero; lo que apuntaste a mano se mantiene."));
      host.append(actions);
    }
    draw();
  });
}
