# Saldova — Prueba con Google Sheets

Versión de **prueba** de Saldova, estática (HTML/CSS/JS sin build), para publicar en
Cloudflare Pages desde el repositorio `roygarcialeonardo/finanzas`, sustituyendo la
redirección anterior. Base de datos: **Google Sheets** mediante Apps Script.
No contiene datos reales, no toca Saldova v708 ni su MySQL.

## Qué trae

- Pantalla de acceso (en la prueba entra con cualquier usuario y contraseña).
- Panel Inicio con indicadores y gráfico ingresos/gastos + guía 15 %.
- Módulos navegables: Inicio, Banco, ONAT, Nómina, Inventarios, POS, Contabilidad,
  Negocios y Google Sheets.
- CRUD de prueba: negocios, operaciones (Banco), productos (Inventarios) y trabajadores
  (Nómina). El POS cobra y crea la operación de ingreso descontando existencia.
- Selector de negocio: cada negocio ve solo sus operaciones, productos y trabajadores.
- **Modo demo local** claramente marcado «PRUEBA»: sin conectar la hoja, los datos se
  guardan solo en el navegador (localStorage) y la app funciona igual.

## Conectar Google Sheets como base de datos

1. Crea una hoja de cálculo nueva en Google Sheets (nombre sugerido: *Saldova Prueba*).
2. En la hoja: menú **Extensiones → Apps Script**.
3. Borra el código que traiga y pega el de [`apps-script/Codigo.gs`](apps-script/Codigo.gs)
   (también está dentro de la app, menú 🔗 Google Sheets, con botón para copiarlo).
4. **Implementar → Nueva implementación → Aplicación web**.
   Ejecutar como: *Yo*. Acceso: *Cualquier persona*.
5. Copia la URL que termina en `/exec`, ábrela en la app (menú 🔗 Google Sheets),
   pégala y pulsa **Guardar y probar conexión**.

Al conectar, el script crea solo las pestañas `negocios`, `operaciones`, `productos` y
`trabajadores`. Si la hoja está vacía, se vuelcan los datos demo; si ya tiene datos,
manda la hoja. Cada alta, edición y borrado se guarda en la hoja al momento.
El botón **↻ Sincronizar** vuelve a leer la hoja.

> Aviso de prueba: la URL `/exec` con acceso «Cualquier persona» permite leer y escribir
> la hoja a quien la conozca. Solo para probar, sin datos reales. Para uso real haría
> falta autenticación y un servidor de verdad (Saldova v708 con MySQL).

## Archivos para subir al repositorio `finanzas`

Sustituyendo la redirección actual:

| Archivo | Destino en el repo |
|---|---|
| `index.html` | `index.html` (sustituye la redirección) |
| `README.md` | `README.md` |
| `apps-script/Codigo.gs` | `apps-script/Codigo.gs` |

Y borrar `pos/index.html` (también es redirección) para que no quede nada apuntando a
`negociosparticularescubanos.github.io`. Al hacer push a `main`, Cloudflare Pages
(`finanzas-8y3.pages.dev`) redespliega solo.
