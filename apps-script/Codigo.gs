// Saldova Cloudflare (PRUEBA) — base de datos genérica en Google Sheets
// Pega este código en Extensiones -> Apps Script de tu hoja de prueba,
// luego Implementar -> Nueva implementación -> Aplicación web
// (Ejecutar como: Yo · Acceso: Cualquier persona).
//
// AVISO DE SEGURIDAD: la URL /exec es pública para quien la conozca.
// No pongas datos reales en esta prueba. No sustituye a Saldova v708 ni a su MySQL.
//
// API genérica por tabla (la pestaña se crea sola si no existe):
//   GET  ?accion=ping
//   GET  ?accion=listar                 -> todas las tablas {tabla:[registros]}
//   GET  ?accion=listar&tabla=productos -> {tabla:"productos",registros:[...]}
//   POST {accion:"guardar", tabla:"productos", columnas:[...], registro:{id,negocio_id,...}}
//   POST {accion:"borrar",  tabla:"productos", id:"..."}
//   POST {accion:"volcado", tabla:"productos", columnas:[...], registros:[...]}
//   POST {accion:"volcado", datos:{productos:[...], negocios:[...]}}  (varias tablas)
// Toda tabla lleva como primeras columnas: id, negocio_id.

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function nombreValido_(tabla) {
  return typeof tabla === "string" && /^[a-z][a-z0-9_]{0,60}$/.test(tabla);
}

function hoja_(tabla, columnas) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var h = ss.getSheetByName(tabla);
  if (!h) {
    h = ss.insertSheet(tabla);
    var cols = columnas && columnas.length ? columnas.slice() : ["id", "negocio_id"];
    if (cols.indexOf("id") < 0) cols.unshift("id");
    if (cols.indexOf("negocio_id") < 0) cols.splice(1, 0, "negocio_id");
    h.appendRow(cols);
    h.setFrozenRows(1);
  } else if (columnas && columnas.length) {
    // Añade al final cualquier columna nueva que aún no exista.
    var actuales = encabezados_(h);
    var nuevas = columnas.filter(function (c) { return actuales.indexOf(c) < 0; });
    if (nuevas.length) {
      h.getRange(1, actuales.length + 1, 1, nuevas.length).setValues([nuevas]);
    }
  }
  return h;
}

function encabezados_(h) {
  var ultima = h.getLastColumn();
  if (ultima < 1) return [];
  return h.getRange(1, 1, 1, ultima).getValues()[0].filter(function (c) { return c !== ""; });
}

function leerTabla_(tabla) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var h = ss.getSheetByName(tabla);
  if (!h) return [];
  var cols = encabezados_(h);
  if (!cols.length) return [];
  var filas = h.getDataRange().getValues();
  var out = [];
  for (var i = 1; i < filas.length; i++) {
    if (filas[i][0] === "" || filas[i][0] === null) continue;
    var o = {};
    cols.forEach(function (c, j) {
      var v = filas[i][j];
      if (v instanceof Date) v = Utilities.formatDate(v, Session.getScriptTimeZone(), "yyyy-MM-dd");
      o[c] = v;
    });
    out.push(o);
  }
  return out;
}

function columnasDe_(registros, columnas) {
  var cols = ["id", "negocio_id"];
  (columnas || []).forEach(function (c) { if (cols.indexOf(c) < 0) cols.push(c); });
  (registros || []).forEach(function (r) {
    Object.keys(r || {}).forEach(function (c) { if (cols.indexOf(c) < 0) cols.push(c); });
  });
  return cols;
}

function guardar_(tabla, registro, columnas) {
  var cols = columnasDe_([registro], columnas);
  var h = hoja_(tabla, cols);
  var encabezados = encabezados_(h);
  var valores = encabezados.map(function (c) {
    var v = registro[c];
    return v === undefined || v === null ? "" : v;
  });
  var filas = h.getDataRange().getValues();
  for (var i = 1; i < filas.length; i++) {
    if (String(filas[i][0]) === String(registro.id)) {
      h.getRange(i + 1, 1, 1, encabezados.length).setValues([valores]);
      return "actualizado";
    }
  }
  h.appendRow(valores);
  return "creado";
}

function borrar_(tabla, id) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var h = ss.getSheetByName(tabla);
  if (!h) return 0;
  var filas = h.getDataRange().getValues();
  var borrados = 0;
  for (var i = filas.length - 1; i >= 1; i--) {
    if (String(filas[i][0]) === String(id)) { h.deleteRow(i + 1); borrados++; }
  }
  return borrados;
}

function volcadoTabla_(tabla, registros, columnas) {
  var cols = columnasDe_(registros, columnas);
  var h = hoja_(tabla, cols);
  h.clearContents();
  h.appendRow(cols);
  h.setFrozenRows(1);
  if (registros && registros.length) {
    var valores = registros.map(function (r) {
      return cols.map(function (c) {
        var v = r[c];
        return v === undefined || v === null ? "" : v;
      });
    });
    h.getRange(2, 1, valores.length, cols.length).setValues(valores);
  }
  return registros ? registros.length : 0;
}

function doGet(e) {
  var p = (e && e.parameter) || {};
  var accion = p.accion || "listar";
  if (accion === "ping") return json_({ ok: true, app: "Saldova Cloudflare PRUEBA" });
  if (accion === "listar") {
    if (p.tabla) {
      if (!nombreValido_(p.tabla)) return json_({ ok: false, error: "tabla no válida" });
      return json_({ ok: true, tabla: p.tabla, registros: leerTabla_(p.tabla) });
    }
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var datos = {};
    ss.getSheets().forEach(function (h) {
      var nombre = h.getName();
      if (nombreValido_(nombre)) datos[nombre] = leerTabla_(nombre);
    });
    return json_({ ok: true, datos: datos });
  }
  return json_({ ok: false, error: "acción GET no reconocida: " + accion });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var req = JSON.parse(e.postData.contents);
    if (req.accion === "guardar") {
      if (!nombreValido_(req.tabla) || !req.registro || !req.registro.id) {
        return json_({ ok: false, error: "guardar necesita tabla válida y registro.id" });
      }
      var r = guardar_(req.tabla, req.registro, req.columnas);
      return json_({ ok: true, resultado: r, tabla: req.tabla, id: req.registro.id });
    }
    if (req.accion === "borrar") {
      if (!nombreValido_(req.tabla) || !req.id) {
        return json_({ ok: false, error: "borrar necesita tabla válida e id" });
      }
      return json_({ ok: true, borrados: borrar_(req.tabla, req.id), tabla: req.tabla, id: req.id });
    }
    if (req.accion === "volcado") {
      if (req.tabla) {
        if (!nombreValido_(req.tabla)) return json_({ ok: false, error: "tabla no válida" });
        var n = volcadoTabla_(req.tabla, req.registros || [], req.columnas);
        return json_({ ok: true, tabla: req.tabla, registros: n });
      }
      if (req.datos) {
        var resumen = {};
        Object.keys(req.datos).forEach(function (tabla) {
          if (nombreValido_(tabla)) {
            resumen[tabla] = volcadoTabla_(tabla, req.datos[tabla] || [], null);
          }
        });
        return json_({ ok: true, tablas: resumen });
      }
      return json_({ ok: false, error: "volcado necesita tabla+registros o datos" });
    }
    return json_({ ok: false, error: "acción POST no reconocida: " + req.accion });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
