/* MODEL · Menús preparados para elegir en cada estación (4 semanas cada uno, para 2 personas).
   Criterio: platos fáciles e ingredientes de cualquier súper, suaves para la digestión.
   - Las legumbres, la coliflor, el brócoli y las judías verdes van SIEMPRE en puré o crema.
   - No llevan picante, setas, alcachofas, espárragos, maíz, frutos secos ni ensaladas crudas.
   tests/presets.test.mjs lo comprueba: si añades un plato que no lo cumple, la prueba falla. */

/* abreviatura: [nombre del plato, ingredientes separados por «;» («150 g arroz», «sal»)] */
const DISHES={
  len:["Puré de lentejas","1 bote lentejas cocidas; 1 ud patatas; 1 ud zanahorias; aceite de oliva"],
  gar:["Puré de garbanzos","1 bote garbanzos cocidos; 1 ud patatas; 1 ud zanahorias; aceite de oliva"],
  alu:["Puré de alubias blancas","1 bote alubias blancas cocidas; 1 ud patatas; 1 ud zanahorias; aceite de oliva"],
  cal:["Crema de calabaza","400 g calabaza; 1 ud patatas; aceite de oliva"],
  clb:["Crema de calabacín","2 ud calabacines; 1 ud patatas; 2 ud quesitos"],
  zan:["Crema de zanahoria","400 g zanahorias; 1 ud patatas; aceite de oliva"],
  pue:["Crema de puerro y patata","2 ud puerros; 2 ud patatas; 100 ml leche"],
  col:["Crema de coliflor","300 g coliflor; 1 ud patatas; 100 ml leche"],
  bro:["Crema de brócoli","300 g brócoli; 1 ud patatas; 2 ud quesitos"],
  jud:["Puré de judías verdes","250 g judías verdes; 2 ud patatas; aceite de oliva"],
  gui:["Crema de guisantes","250 g guisantes congelados; 1 ud patatas; aceite de oliva"],
  esp:["Crema de espinacas","200 g espinacas; 2 ud patatas; 100 ml leche"],
  ver:["Puré de verduras","2 ud patatas; 2 ud zanahorias; 1 ud calabacines; aceite de oliva"],
  pa1:["Pollo a la plancha","2 ud pechugas de pollo; aceite de oliva; sal"],
  pv1:["Pavo a la plancha","2 ud filetes de pavo; aceite de oliva; sal"],
  lo1:["Lomo a la plancha","4 ud filetes de lomo; aceite de oliva; sal"],
  te1:["Ternera a la plancha","2 ud filetes de ternera; aceite de oliva; sal"],
  ml1:["Merluza a la plancha","2 ud filetes de merluza; aceite de oliva; sal"],
  tfr:["Tortilla francesa","4 ud huevos; aceite de oliva; sal"],
  jyq:["Jamón cocido y queso fresco","100 g jamón cocido; 150 g queso fresco"],
  tpa:["Tortilla de patata","4 ud huevos; 3 ud patatas; aceite de oliva; sal"],
  tca:["Tortilla de calabacín","4 ud huevos; 1 ud calabacines; aceite de oliva; sal"],
  tjq:["Tortilla de jamón y queso","4 ud huevos; 60 g jamón cocido; 60 g queso en lonchas; aceite de oliva"],
  rjm:["Revuelto de jamón","4 ud huevos; 80 g jamón en tacos; aceite de oliva"],
  rga:["Revuelto de gambas","4 ud huevos; 150 g gambas peladas; aceite de oliva"],
  hpl:["Huevos al plato con jamón","4 ud huevos; 150 g tomate frito; 60 g jamón en tacos"],
  hro:["Huevos rotos con jamón","4 ud huevos; 3 ud patatas; 80 g jamón serrano; aceite de oliva"],
  hre:["Huevos rellenos de atún","4 ud huevos; 1 lata atún en lata; mayonesa; tomate frito"],
  cub:["Arroz a la cubana","150 g arroz; 2 ud huevos; 150 g tomate frito"],
  mho:["Merluza al horno con patatas","2 ud filetes de merluza; 2 ud patatas; 1 ud limón; aceite de oliva"],
  mpu:["Merluza con puré de patata","2 ud filetes de merluza; 3 ud patatas; 100 ml leche"],
  msv:["Merluza en salsa verde","2 ud filetes de merluza; 1 diente ajo; perejil; harina; 200 ml caldo de pescado"],
  mre:["Merluza rebozada","2 ud filetes de merluza; 1 ud huevos; harina; aceite de oliva"],
  var:["Varitas de merluza con puré de patata","8 ud varitas de merluza; 3 ud patatas; 100 ml leche"],
  sar:["Salmón a la plancha con arroz","2 ud lomos de salmón; 150 g arroz; aceite de oliva"],
  sho:["Salmón al horno con patatas","2 ud lomos de salmón; 2 ud patatas; aceite de oliva"],
  bac:["Bacalao con tomate","300 g bacalao desalado; 200 g tomate frito; 2 ud patatas"],
  dor:["Dorada al horno con patatas","2 ud doradas; 2 ud patatas; 1 ud limón; aceite de oliva"],
  lub:["Lubina al horno con zanahorias","2 ud lubinas; 3 ud zanahorias; aceite de oliva"],
  pgp:["Patatas guisadas con merluza","3 ud patatas; 250 g merluza; 1 ud zanahorias; 400 ml caldo de pescado"],
  par:["Pollo a la plancha con arroz","2 ud pechugas de pollo; 150 g arroz; 1 ud limón; aceite de oliva"],
  ppu:["Pollo con puré de patata","2 ud pechugas de pollo; 3 ud patatas; 100 ml leche"],
  pas:["Pollo asado con patatas","2 ud cuartos de pollo; 3 ud patatas; 1 diente ajo; aceite de oliva"],
  pzo:["Pollo al horno con zanahorias","2 ud cuartos de pollo; 4 ud zanahorias; 1 ud limón; aceite de oliva"],
  pho:["Pollo al horno con calabacín y patata","2 ud cuartos de pollo; 1 ud calabacines; 2 ud patatas; aceite de oliva"],
  pbo:["Pollo asado con boniato","2 ud cuartos de pollo; 2 ud boniatos; aceite de oliva"],
  pem:["Pollo empanado con calabacín","2 ud pechugas de pollo; 1 ud huevos; pan rallado; 1 ud calabacines; aceite de oliva"],
  pgu:["Pollo guisado con patatas","300 g pollo troceado; 3 ud patatas; 2 ud zanahorias; 400 ml caldo de pollo"],
  alb:["Albóndigas con tomate y arroz","300 g carne picada; 1 ud huevos; pan rallado; 200 g tomate frito; 150 g arroz"],
  tgu:["Ternera guisada con patatas","300 g ternera para guisar; 3 ud patatas; 2 ud zanahorias; 400 ml caldo de carne"],
  lpu:["Lomo con puré de patata","4 ud filetes de lomo; 3 ud patatas; 100 ml leche"],
  lbo:["Lomo con boniato asado","4 ud filetes de lomo; 2 ud boniatos; aceite de oliva"],
  pvc:["Pavo con calabacín a la plancha","2 ud filetes de pavo; 1 ud calabacines; aceite de oliva"],
  pvz:["Pavo con zanahorias salteadas","2 ud filetes de pavo; 3 ud zanahorias; aceite de oliva"],
  cre:["Calabacines rellenos de carne","2 ud calabacines; 200 g carne picada; 150 g tomate frito; 60 g queso rallado"],
  ham:["Hamburguesa con patatas asadas","2 ud hamburguesas de ternera; 2 ud panes de hamburguesa; 60 g queso en lonchas; 2 ud patatas"],
  hpo:["Hamburguesa de pollo con queso","2 ud hamburguesas de pollo; 2 ud panes de hamburguesa; 60 g queso en lonchas"],
  mac:["Macarrones con tomate y carne","200 g macarrones; 200 g carne picada; 200 g tomate frito; 40 g queso rallado"],
  crb:["Espaguetis carbonara","200 g espaguetis; 100 g bacon; 2 ud huevos; 40 g queso rallado"],
  pcl:["Pasta con calabacín y queso","200 g macarrones; 1 ud calabacines; 60 g queso rallado; aceite de oliva"],
  pcb:["Pasta con calabaza","200 g macarrones; 200 g calabaza; 100 ml nata; 40 g queso rallado"],
  pat:["Pasta con atún y tomate","200 g macarrones; 2 lata atún en lata; 200 g tomate frito"],
  pga:["Espaguetis con gambas","200 g espaguetis; 200 g gambas peladas; 1 diente ajo; aceite de oliva"],
  pjq:["Pasta con jamón y nata","200 g macarrones; 80 g jamón cocido; 100 ml nata; 40 g queso rallado"],
  gno:["Gnocchi con tomate y queso","400 g gnocchi; 200 g tomate frito; 40 g queso rallado"],
  las:["Lasaña de carne","8 ud placas de lasaña; 250 g carne picada; 200 g tomate frito; 300 ml bechamel; 60 g queso rallado"],
  lca:["Lasaña de calabacín y jamón","8 ud placas de lasaña; 2 ud calabacines; 100 g jamón cocido; 300 ml bechamel; 60 g queso rallado"],
  apo:["Arroz con pollo","150 g arroz; 250 g pollo troceado; 1 ud zanahorias; 400 ml caldo de pollo"],
  aca:["Arroz caldoso con pollo","150 g arroz; 250 g pollo troceado; 1 ud zanahorias; 700 ml caldo de pollo"],
  acb:["Arroz con calabaza","150 g arroz; 250 g calabaza; 500 ml caldo de pollo; 40 g queso rallado"],
  agb:["Arroz con gambas","150 g arroz; 200 g gambas peladas; 400 ml caldo de pescado; aceite de oliva"],
  acj:["Arroz con calabacín y jamón","150 g arroz; 1 ud calabacines; 80 g jamón en tacos; 400 ml caldo de pollo"],
  a3d:["Arroz salteado con jamón y huevo","150 g arroz; 2 ud huevos; 80 g jamón cocido; 1 ud zanahorias; aceite de oliva"],
  sfi:["Sopa de fideos con huevo","600 ml caldo de pollo; 60 g fideos; 2 ud huevos"],
  spo:["Sopa de arroz con pollo","600 ml caldo de pollo; 60 g arroz; 1 ud pechugas de pollo"],
  spe:["Sopa de pescado con fideos","600 ml caldo de pescado; 60 g fideos; 200 g merluza"],
  cus:["Cuscús con pollo y calabacín","150 g cuscús; 200 g pollo troceado; 1 ud calabacines; aceite de oliva"],
  epa:["Ensalada de patata, huevo y atún","3 ud patatas; 2 ud huevos; 1 lata atún en lata; mayonesa"],
  epx:["Ensalada de pasta con atún y huevo","200 g macarrones; 1 lata atún en lata; 2 ud huevos; mayonesa"],
  eaz:["Ensalada de arroz con atún y huevo","150 g arroz; 1 lata atún en lata; 2 ud huevos; mayonesa"],
  san:["Sándwich mixto","4 rebanadas pan de molde; 60 g jamón cocido; 60 g queso en lonchas"],
  sap:["Sándwich de pavo y queso fresco","4 rebanadas pan de molde; 80 g pavo en lonchas; 100 g queso fresco"],
  que:["Quesadillas de pollo","4 ud tortillas de trigo; 1 ud pechugas de pollo; 80 g queso rallado"],
  qjq:["Quesadillas de jamón y queso","4 ud tortillas de trigo; 80 g jamón cocido; 80 g queso rallado"],
  piz:["Pizza de jamón y queso","1 ud masa de pizza; 100 g tomate frito; 100 g queso rallado; 80 g jamón cocido"],
  pzt:["Pizza de atún","1 ud masa de pizza; 100 g tomate frito; 100 g queso rallado; 1 lata atún en lata"],
  cro:["Croquetas de jamón","12 ud croquetas de jamón; aceite de oliva"],
  emp:["Empanadillas de atún","10 ud empanadillas de atún; aceite de oliva"],
  tos:["Tostas de salmón ahumado","4 rebanadas pan de molde; 80 g salmón ahumado; 60 g queso crema"]
};

/* Cada semana son 7 días separados por espacios: comida/cena. Con «+» van dos platos. */
export const PRESETS={
  invierno:[
    {id:"cuchara", name:"De cuchara", sub:"Guisos, purés y sopas", weeks:[
      "len+pa1/tca mho/cal+jyq mac/mpu tgu/sfi aca/hpl ham/piz pas/ver+tfr",
      "gar+lo1/tjq sho/col+tfr crb/var pgu/spo acb/tpa pem/que lbo/pue+jyq",
      "alu+pv1/rjm bac/zan+pa1 pcb/mre alb/sfi apo/hro cub/san tgu/cal+jyq",
      "len+te1/tpa dor/pue+tfr las/msv pgu/spo agb/rga mac/cro pzo/ver+tfr"]},
    {id:"rapido", name:"Rápido", sub:"Lo más fácil, listo en un rato", weeks:[
      "par/tfr+ver sar/sfi mac/mre lpu/qjq a3d/hro ham/piz crb/zan+pa1",
      "lpu/tca mpu/san crb/rga pvc/spo cub/cal+tfr pga/emp pem/sap",
      "a3d/rjm bac/cal+jyq pat/ml1+zan ppu/tjq apo/tos gno/cro ham/ver+tfr",
      "ppu/tjq var/que pjq/hpl par/sfi acj/clb+jyq hpo/pzt mac/san"]},
    {id:"verdura", name:"Más verdura", sub:"Cremas y verdura cocinada", weeks:[
      "len+pv1/tca lub/cal+pa1 pcb/esp+ml1 pvz/bro+tfr acb/jud+rga cre/piz pzo/ver+jyq",
      "col+lo1/zan+rjm sho/ver+jyq pcl/mpu pem/sfi acj/cal+tjq alb/qjq pho/pue+tfr",
      "gar+pa1/clb+tfr mho/pue+pv1 lca/col+ml1 cre/tca apo/rga ham/cro lbo/cal+jyq",
      "bro+te1/esp+tfr dor/jud+jyq pat/msv pvc/spo agb/zan+hpl las/san pas/clb+jyq"]}],
  primavera:[
    {id:"casero", name:"Casero", sub:"Platos de siempre", weeks:[
      "gui+pa1/tpa mho/ver+jyq mac/mpu alb/sfi apo/hpl ham/cro pas/clb+jyq",
      "gar+lo1/tca sho/clb+tfr crb/mre pgu/epa cub/rga pem/piz pzo/ver+tfr",
      "alu+pv1/tjq bac/zan+pa1 pcl/var ppu/spo agb/tpa mac/san pho/gui+jyq",
      "len+te1/rjm dor/gui+tfr las/msv tgu/hre acj/tca epx/emp lpu/zan+tfr"]},
    {id:"rapido", name:"Rápido", sub:"Lo más fácil, listo en un rato", weeks:[
      "par/tca sar/gui+jyq pat/mre pvc/qjq eaz/hro pga/piz pem/ver+pa1",
      "epa/rjm mpu/san pcl/ml1+zan lpu/tca cub/clb+tfr ham/emp mac/sap",
      "ppu/tfr+clb bac/sfi crb/rga par/que acj/tos epx/cro hpo/zan+tfr",
      "eaz/tjq var/tos pjq/hre pem/spo a3d/gui+tfr gno/pzt cus/san"]},
    {id:"verdura", name:"Más verdura", sub:"Cremas y verdura cocinada", weeks:[
      "gui+pv1/tca lub/clb+pa1 pcl/esp+ml1 pvc/jud+tfr acj/zan+hpl cre/qjq pho/ver+jyq",
      "jud+lo1/zan+tfr sho/gui+jyq lca/mpu cre/epa agb/clb+tjq alb/piz pzo/ver+pa1",
      "gar+pa1/esp+tfr mho/ver+pv1 pat/clb+ml1 cus/sfi apo/rga epx/tos pas/zan+jyq",
      "bro+te1/ver+tfr dor/zan+jyq pga/msv pvz/tca cub/esp+rjm las/cro pem/gui+pa1"]}],
  otono:[
    {id:"cuchara", name:"De cuchara", sub:"Guisos, purés y sopas", weeks:[
      "len+lo1/tpa pgp/cal+pa1 mac/mre pgu/sfi acb/hpl ham/cro pbo/ver+jyq",
      "gar+pa1/rjm mho/zan+tfr pcb/msv tgu/spo aca/rga cub/san pas/cal+tfr",
      "alu+te1/tca sho/pue+jyq crb/mpu alb/spe agb/tpa mac/piz lbo/ver+pa1",
      "len+pv1/tjq bac/cal+tfr las/var pgu/sfi apo/hro pem/que tgu/zan+jyq"]},
    {id:"rapido", name:"Rápido", sub:"Lo más fácil, listo en un rato", weeks:[
      "lpu/tjq mpu/sfi pcb/ml1+zan par/que cub/hro gno/piz crb/ver+pa1",
      "par/cal+tfr sar/qjq pat/mre pvz/tca acj/tos ham/emp pem/san",
      "ppu/tca var/cal+jyq mac/hpl pvc/spo a3d/ver+tfr pga/cro lbo/zan+tfr",
      "a3d/rjm bac/san pjq/rga lpu/sfi agb/clb+jyq hpo/pzt ham/sap"]},
    {id:"verdura", name:"Más verdura", sub:"Cremas y verdura cocinada", weeks:[
      "cal+pv1/tca mho/esp+pa1 pcl/clb+ml1 cre/sfi acb/zan+hpl alb/qjq pbo/ver+jyq",
      "len+pa1/col+tfr lub/cal+jyq pcb/msv pvz/jud+tfr apo/zan+rjm cre/cro pzo/clb+jyq",
      "jud+lo1/zan+tfr dor/ver+pv1 lca/bro+ml1 pem/tca acj/rga las/piz pho/cal+jyq",
      "gar+te1/clb+tfr sho/pue+jyq pga/mpu pvc/spo agb/esp+tjq ham/san lbo/zan+pa1"]}]
};

const UNITS=/^(\d+)\s+(g|ml|ud|lata|bote|diente|rebanadas)\s+(.+)$/;
function ingredient(txt){
  const m=txt.trim().match(UNITS);
  return m ? {qty:+m[1],unit:m[2],item:m[3]} : {qty:null,unit:null,item:txt.trim()};
}
function dish(id){ const [name,list]=DISHES[id]; return {name, ingredients:list.split(";").map(ingredient)}; }

export function presetsFor(season){ return PRESETS[season] || []; }
export function findPreset(season,id){ return presetsFor(season).find(p=>p.id===id) || null; }
/* convierte un menú preparado en un menú normal de la app, con todos sus platos editables */
export function buildPreset(season,id){
  return findPreset(season,id).weeks.map(week=>week.split(" ").map(day=>{
    const [comida,cena]=day.split("/").map(x=>x.split("+").map(dish));
    return {meals:[{id:"comida",name:"Comida",dishes:comida},{id:"cena",name:"Cena",dishes:cena}]};
  }));
}
