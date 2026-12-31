/* Pruebas de los menús preparados por estación (js/model/presets.js). */
import { test } from "node:test";
import assert from "node:assert/strict";

const mem=new Map();
globalThis.localStorage={
  getItem:k=>mem.has(k)?mem.get(k):null, setItem:(k,v)=>mem.set(k,String(v)),
  removeItem:k=>mem.delete(k), clear:()=>mem.clear(), get length(){ return mem.size; }, key:i=>[...mem.keys()][i]
};
const { PRESETS, buildPreset } = await import("../js/model/presets.js");
const { eachDish } = await import("../js/model/rules.js");
const { sectionFor } = await import("../js/model/sections.js");
const { norm } = await import("../js/model/text.js");
const { createAppViewModel } = await import("../js/viewmodel/appViewModel.js");
const all=Object.entries(PRESETS).flatMap(([s,l])=>l.map(p=>({s,id:p.id,menu:buildPreset(s,p.id)})));

test("hay 3 menús en primavera, otoño e invierno, de 4 semanas completas", ()=>{
  assert.deepEqual(Object.keys(PRESETS).sort(),["invierno","otono","primavera"]);
  assert.equal(all.length,9);
  all.forEach(({menu})=>{
    assert.equal(menu.length,4);
    menu.forEach(w=>{ assert.equal(w.length,7); w.forEach(d=>{
      assert.deepEqual(d.meals.map(m=>m.id),["comida","cena"]);
      d.meals.forEach(m=>assert.ok(m.dishes.length>0)); }); });
  });
});

test("legumbres, coliflor, brócoli y judías verdes: sólo en puré o crema", ()=>{
  const flat=/lenteja|garbanzo|alubia|judia|guisante|\bhabas?\b|coliflor|brocoli|espinaca|puerro|\bcol\b|repollo|acelga/;
  all.forEach(({s,id,menu})=>eachDish(menu,d=>{
    const txt=norm(d.name+" "+d.ingredients.map(i=>i.item).join(" "));
    if(flat.test(txt)) assert.match(d.name,/^(Puré|Crema) /,`${s}/${id}: ${d.name}`);
  }));
});

test("sin picante, setas, alcachofas, espárragos, maíz, frutos secos ni verdura cruda", ()=>{
  const no=/picante|guindilla|jalapeno|chorizo|seta|champi|alcachofa|esparrago|maiz|nuez|nueces|almendra|lechuga|pepino|cebolla|pimiento|integral|semilla/;
  all.forEach(({s,id,menu})=>eachDish(menu,d=>{
    const txt=norm(d.name+" "+d.ingredients.map(i=>i.item).join(" "));
    assert.doesNotMatch(txt,no,`${s}/${id}: ${d.name}`);
  }));
});

test("platos fáciles: 5 ingredientes como mucho, y todos con su pasillo del súper", ()=>{
  all.forEach(({menu})=>eachDish(menu,d=>{
    assert.ok(d.ingredients.length<=5,d.name);
    d.ingredients.forEach(i=>assert.notEqual(sectionFor(i.item),"otros",i.item));
  }));
});

test("elegir un menú, cambiar a otro y deshacer; lo apuntado a mano no se pierde", ()=>{
  localStorage.clear();
  const vm=createAppViewModel(()=>new Date(2026,11,31,12)); /* invierno */
  vm.setCurrentWeek(1);
  const key="menuCompraApp_w2_";
  const nota={key:"custom::1::pilas",item:"pilas",qty:null,unit:null};
  localStorage.setItem(key+"1",JSON.stringify({checked:{patata:true},overrides:{},removed:[],custom:[nota]}));
  const antes=JSON.stringify([...mem]), general=vm.hoy().meals[0].dishes[0].name;

  const undo=vm.setSeasonMenu("invierno","cuchara");
  assert.equal(vm.seasonBand().menuName,"De cuchara");
  assert.equal(vm.hoy().meals[0].dishes[0].name,"Pollo guisado con patatas");
  const st=JSON.parse(localStorage.getItem(key+"invierno_1"));
  assert.deepEqual(st.custom,[nota]); assert.deepEqual(st.checked,{});
  undo();
  assert.equal(JSON.stringify([...mem].sort()),JSON.stringify(JSON.parse(antes).sort()));
  assert.equal(vm.hoy().meals[0].dishes[0].name,general);

  vm.setSeasonMenu("invierno","cuchara");
  vm.setSeasonMenu("invierno","rapido");
  assert.equal(vm.seasonChoices("invierno").current,"rapido");
  assert.equal(JSON.parse(localStorage.getItem(key+"invierno_1")).custom.length,1);
  vm.setSeasonMenu("invierno","base");
  assert.equal(vm.seasonBand().menuName,"Menú general");
  assert.equal(JSON.parse(localStorage.getItem(key+"1")).custom.length,1);
  assert.equal(vm.hoy().meals[0].dishes[0].name,general);
});

test("elegir el menú de otra estación no toca el que se usa hoy ni el de verano", ()=>{
  localStorage.clear();
  const vm=createAppViewModel(()=>new Date(2026,11,31,12));
  vm.setCurrentWeek(1);
  vm.setSeasonMenu("verano","copy");
  const verano=localStorage.getItem("menuCompraApp_menu_verano"), hoy=JSON.stringify(vm.hoy().meals);
  vm.setSeasonMenu("primavera","casero");
  assert.equal(JSON.stringify(vm.hoy().meals),hoy);
  assert.equal(localStorage.getItem("menuCompraApp_menu_verano"),verano);
});
