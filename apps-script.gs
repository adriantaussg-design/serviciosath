/**
 * Adrián Taus / ATH - recepción de consultas desde la web.
 *
 * Cómo instalarlo (una sola vez):
 * 1. Abrí https://script.google.com con la cuenta de Melina y creá un proyecto nuevo.
 * 2. Pegá todo este código en el archivo Código.gs (borrá lo que venga).
 * 3. Menú "Implementar" > "Nueva implementación" > tipo "Aplicación web".
 *    - Ejecutar como: Yo
 *    - Quién tiene acceso: Cualquiera
 * 4. Autorizá el acceso a las hojas cuando lo pida y copiá la URL que termina en /exec.
 * 5. Pasame esa URL: la pongo en la web y queda conectada.
 */

const ID_ATH = '1EiX_tE7j3w8MMJ0M8_kBwxOHIeNk7kygD9FsMzFATe4';  // ATH - Consultas, pedidos y clientes
const ID_AT  = '1Lk0gpeFtPGQZYHM3AbJZ_KoUjsBzhEJ9xEq66HDExCg';  // Adrián Taus - Solicitudes, presupuestos y clientes

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    const fecha = new Date(d.fecha || new Date());
    const ss = SpreadsheetApp.openById(d.negocio === 'AT' ? ID_AT : ID_ATH);
    const clave = d.negocio + '|' + d.tipo;

    if (clave === 'ATH|Consulta') {
      // Fecha, Nombre, Teléfono, Email, Tipo, Detalle, Origen, Estado, Próxima acción, Notas
      ss.getSheetByName('Consultas').appendRow([fecha, d.nombre || '', d.telefono || '', d.email || '', 'Consulta', d.detalle || '', d.origen || 'Web', 'Nuevo', '', d.zona ? 'Zona: ' + d.zona : '']);
    } else if (clave === 'ATH|Pedido') {
      // Fecha, Nombre, Teléfono, Productos, Total, Entrega, Dirección, Estado, Notas
      ss.getSheetByName('Pedidos').appendRow([fecha, d.nombre || '', d.telefono || '', d.detalle || '', '', '', '', 'Recibido', 'Pedido desde la web']);
    } else if (clave === 'AT|Presupuesto') {
      // Fecha, Cliente, Servicio, Monto, Estado, Notas
      ss.getSheetByName('Presupuestos').appendRow([fecha, d.cliente || '', d.servicio || '', '', 'Pendiente', [d.zona && 'Zona: ' + d.zona, d.cuit && 'CUIT: ' + d.cuit, d.notas, d.detalle].filter(Boolean).join(' · ')]);
    } else if (clave === 'AT|Relevamiento') {
      // Fecha, Cliente, Equipo, Tipo, Estado, Notas
      ss.getSheetByName('Relevamientos y urgencias').appendRow([fecha, d.empresa || '', d.equipos || '', 'Relevamiento', 'Pendiente', ['Dirección: ' + d.direccion, 'Contacto: ' + d.contacto, 'Disponibilidad: ' + d.disponibilidad].join(' · ')]);
    } else if (clave === 'AT|Consulta') {
      // Fecha, Código, Nombre, Teléfono, Email, Tipo persona, Servicios, Dirección, Visita, Estado, Notas
      ss.getSheetByName('Solicitudes').appendRow([fecha, '', d.nombre || '', d.telefono || '', d.email || '', '', 'Consulta web', d.zona || '', '', 'Nueva', d.detalle || '']);
    } else {
      return respuesta({ok: false, error: 'Tipo no reconocido: ' + clave});
    }
    return respuesta({ok: true});
  } catch (err) {
    return respuesta({ok: false, error: String(err)});
  }
}

function respuesta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
