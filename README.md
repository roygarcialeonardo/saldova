# Saldova Cloudflare — PRUEBA estática con Google Sheets

Base estática de prueba, ampliando la prueba anterior (`finanzas-saldova-prueba`).
**No sustituye a Saldova v708 ni a su MySQL, no los toca y no lleva datos reales**
(todos los datos de ejemplo son inventados).

## Archivos

- `index.html` — la app completa en un solo archivo, sin build. Se puede subir tal
  cual a Cloudflare Pages (o abrir en el navegador) y funciona.
- `apps-script/Codigo.gs` — código genérico para pegar en Apps Script de la hoja.
  El mismo código va incrustado en la app (módulo Google Sheets → Conexión) para
  copiarlo desde ahí.
- `README.md` — este archivo.

## Qué incluye

- Marcada **PRUEBA** en acceso, menú y pantallas. Entra cualquier usuario y
  contraseña; el rol elegido (general / administrador del negocio / usuario)
  solo sirve para probar qué se ve: el **Panel solo lo ve el general** y está
  marcado como limitado.
- Negocios TCP / MIPYME / PDL con **separación estricta por `negocio_id`**:
  cada registro lleva `negocio_id`, cada módulo/opción declara su actor y lo de
  otro actor no sale (el Registro de Ingresos y Gastos solo aparece en TCP;
  en ONAT cada actor ve solo su opción de aportes). Borrar un negocio exige
  escribir su nombre exacto.
- **32 módulos navegables**, menú de opciones a la derecha (se oculta con el
  ojo) y solo se ve la opción elegida: Inicio/Resumen, Panel, Administración
  del negocio, Registro de Ingresos y Gastos (solo TCP), Contabilidad,
  Inventarios, Nómina, Punto de Venta, Producción, Activos Fijos, Banco, ONAT,
  Trimestre, Cierre, Gestión, Informes, Tasas, Ayuda, Costos, Precios,
  Auditoría, Diseñador, Complementos, Logística, Planificación, Información,
  FichaFactura, FactiCuba, FRANWE, Asesoría, Actividades y Google Sheets.
- Cada opción es una de tres cosas, sin fingir:
  - **Tabla CRUD genérica** (alta/editar/borrar/buscar) sobre una pestaña de
    Sheets con `negocio_id`.
  - **Cálculo en el navegador**: indicadores de Inicio, guía del 15%, POS que
    cobra, descuenta existencia y crea el ingreso en Banco, prenómina simple,
    nómina de socios, depreciación lineal de AFT, saldos de Banco, vector
    fiscal desde Banco/aportes, resumen trimestral, balance de comprobación,
    valorización, tasas editables y conversor, informes desde los datos,
    exportar CSV y respaldo JSON.
  - **Marcado «No disponible en Cloudflare/Sheets: requiere Saldova v708 en
    PC»** lo que depende de servidor/PHP/MySQL/instalador/puente/archivos
    locales o trámites oficiales (servidor e instalador, salvas, cierre
    definitivo, importar estados PDF, presentar DJ, ayudante, diseñador
    visual, instalar complementos, importar el Excel de FRANWE, asesor en
    línea, emisión oficial, etc.).

## Modo demo local

Sin conectar ninguna hoja, la app trabaja en **demo local**: datos de ejemplo
inventados guardados en `localStorage` de ese navegador. Al conectar una hoja
vacía se sube lo local en un volcado; si la hoja ya tiene datos, manda la hoja.

## Conectar Google Sheets

1. Crea una hoja de cálculo nueva en Google Sheets (sugerido:
   *Saldova Cloudflare Prueba*).
2. En la hoja: **Extensiones → Apps Script**.
3. Borra el código que traiga y pega el de `apps-script/Codigo.gs` (o cópialo
   desde la app: módulo Google Sheets → Conexión e instrucciones).
4. **Implementar → Nueva implementación → Aplicación web**. Ejecutar como:
   *Yo*. Acceso: *Cualquier persona*.
5. Copia la URL que termina en `/exec` y pégala en la app
   (Google Sheets → Conexión) → **Guardar y probar conexión**.

Apps Script es genérico por tabla: `listar` / `guardar` / `borrar` / `volcado`
(por tabla o de todas), crea las pestañas solo, añade columnas nuevas al final
y usa `LockService` en las escrituras. Toda tabla lleva `id` y `negocio_id`
como primeras columnas.

## Aviso de seguridad

**La URL `/exec` es pública para quien la conozca**: cualquiera con ella puede
leer y escribir la hoja entera. No hay contraseñas reales en esta prueba y la
separación por negocio/actor es de interfaz y de datos, no una barrera de
seguridad. Úsala **solo con datos inventados**, nunca con datos reales de
negocios, clientes o trabajadores. Para datos reales: Saldova v708 en tu PC
con su MySQL. Al terminar la prueba puedes borrar la hoja y la implementación.

## Límites honestos

- Sin cálculo fiscal, de nómina ni contable real: los cálculos son simples y
  están etiquetados como prueba; las normas y tasas reales viven en Saldova
  v708 guiado por la Gaceta.
- Google Sheets no es una base de datos transaccional: sirve para probar la
  forma (módulos, separación, CRUD, sincronización), no para operar.
- Sin usuarios/contraseñas reales, sin permisos de servidor, sin archivos
  locales, sin impresión oficial y sin conexión con ONAT/bancos.
