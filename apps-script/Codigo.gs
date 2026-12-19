// Saldova Prueba — base de datos en Google Sheets
// Pega este código en Extensiones → Apps Script de tu hoja,
// luego Implementar → Nueva implementación → Aplicación web
// (Ejecutar como: Yo · Acceso: Cualquier persona).
var TABLAS = {
  negocios:     ["id","nombre","tipo","nit"],
  operaciones:  ["id","negocio","fecha","concepto","tipo","importe"],
  productos:    ["id","negocio","nombre","precio","existencia"],
  trabajadores: ["id","negocio","nombre","cargo","salario"]
};
function hoja(nombre){
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var h = ss.getSheetByName(nombre);
  if(!h){ h = ss.insertSheet(nombre); h.appendRow(TABLAS[nombre]); }
  return h;
}
function leerTabla(nombre){
  var h = hoja(nombre), cols = TABLAS[nombre];
  var filas = h.getDataRange().getValues(), out = [];
  for(var i=1;i<filas.length;i++){
    if(!filas[i][0]) continue;
    var o = {}; cols.forEach(function(c,j){ o[c]=filas[i][j]; });
    out.push(o);
  }
  return out;
}
function doGet(e){
  var datos = {};
  Object.keys(TABLAS).forEach(function(t){ datos[t]=leerTabla(t); });
  return ContentService.createTextOutput(JSON.stringify(datos))
    .setMimeType(ContentService.MimeType.JSON);
}
function doPost(e){
  var req = JSON.parse(e.postData.contents);
  if(req.accion === "volcar"){
    Object.keys(TABLAS).forEach(function(t){
      var h = hoja(t); h.clearContents(); h.appendRow(TABLAS[t]);
      (req.datos[t]||[]).forEach(function(r){
        h.appendRow(TABLAS[t].map(function(c){ return r[c] ?? ""; }));
      });
    });
  } else if(req.accion === "guardar"){
    var h = hoja(req.tabla), cols = TABLAS[req.tabla];
    var filas = h.getDataRange().getValues(), fila = -1;
    for(var i=1;i<filas.length;i++) if(filas[i][0]===req.registro.id) fila=i+1;
    var valores = cols.map(function(c){ return req.registro[c] ?? ""; });
    if(fila>0) h.getRange(fila,1,1,cols.length).setValues([valores]);
    else h.appendRow(valores);
  } else if(req.accion === "borrar"){
    var h2 = hoja(req.tabla), filas2 = h2.getDataRange().getValues();
    for(var j=filas2.length-1;j>=1;j--)
      if(filas2[j][0]===req.registro.id) h2.deleteRow(j+1);
  }
  return ContentService.createTextOutput(JSON.stringify({ok:true}))
    .setMimeType(ContentService.MimeType.JSON);
}
