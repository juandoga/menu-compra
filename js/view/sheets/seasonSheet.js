/* VIEW · «Elige el menú de invierno»: tus menús y los preparados, con sus platos a la vista. */

import { el, svg, ICON, openSheet, closeSheet, sheetHeader, hintLine, pick4, showUndo } from "../dom.js";

export function openSeasonSheet(vm,season){
  openSheet(host=>{
    let info=vm.seasonChoices(season);
    const name=info.label.toLowerCase();
    let sel=info.current;
    let week=0;

    /* poner un menú: se cierra la ventana y se puede deshacer */
    const use=(kind,msg)=>{ const undo=vm.setSeasonMenu(season,kind); closeSheet(); showUndo(msg,undo); };

    const option=x=>el("button",{className:"preset","aria-pressed":x.id===sel?"true":"false",onClick:()=>{ sel=x.id; draw(); }},
      el("span",null,el("b",{text:x.name}),x.sub+(x.id===info.current?" · en uso":"")),
      x.id===sel ? el("span",{className:"pcheck"},svg(ICON.check,"3.2")) : null);
    const group=(title,list)=>[el("p",{className:"pgroup",text:title}),
      el("div",{className:"presets s-"+season},list.map(option))];

    function draw(){
      const top=host.parentElement ? host.parentElement.scrollTop : 0;
      host.textContent="";
      sheetHeader(host,"Elige el menú de "+name,"Ahora: "+info.menuName);
      host.append(...group("Tuyos",info.yours));
      if(info.presets.length) host.append(...group("Estándar",info.presets));

      const p=info.yours.concat(info.presets).find(x=>x.id===sel);
      host.append(el("h3",{className:"stitle",text:"Los platos, semana a semana"}),
        pick4(week,w=>{ week=w; draw(); }),
        el("div",{className:"pweek"},vm.choiceWeek(season,sel,week).map(d=>el("div",{className:"pday"},
          el("b",{text:d.day.slice(0,3)}),
          el("div",null,d.meals.map(m=>el("span",{className:"dline"},el("i",{className:"sw "+m.kind,"aria-hidden":"true"}),
            el("span",{text:m.text,"aria-label":m.name+": "+m.text}))))))));

      const actions=el("div",{className:"sheet-actions"});
      if(sel!==info.current){
        actions.append(el("button",{className:"btn full",text:"Usar «"+p.name+"»",onClick:()=>use(sel,"Menú de "+name+": "+p.name)}),
          hintLine("Tus menús personalizados se guardan: puedes volver a ellos cuando quieras. Lo tachado en la lista empieza de cero; lo que apuntaste a mano se mantiene."));
        if(p.canDelete) actions.append(el("button",{className:"textdanger",text:"Borrar este personalizado",onClick:()=>{
          const undo=vm.deleteMine(season,sel); closeSheet(); showUndo("Menú personalizado borrado",undo);
        }}));
      }else{
        actions.append(el("button",{className:"btn full",text:"Editar platos",onClick:()=>{ closeSheet(); vm.viewSeason(season); }}));
        if(info.presets.some(x=>x.id===sel)) actions.append(hintLine("Si cambias algún plato pasará a llamarse «Personalizado». El estándar seguirá aquí por si quieres volver."));
      }
      actions.append(el("p",{className:"pgroup",style:{marginTop:"14px"},text:"Crear otro para "+name}),
        el("div",{className:"addrow",style:{marginTop:"0"}},
          el("button",{className:"btn ghost",style:{flex:"1"},text:"Copiar el mío",onClick:()=>use("copy","Menú de "+name+": copia del de siempre")}),
          el("button",{className:"btn ghost",style:{flex:"1"},text:"Empezar vacío",onClick:()=>use("empty","Menú de "+name+" vacío")})));
      host.append(actions);
      if(host.parentElement) host.parentElement.scrollTop=top;
    }
    draw();
  });
}
