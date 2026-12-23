/**
 * Adrián Taus / ATH - recepción de consultas desde la web (versión con protección anti-spam).
 *
 * Cambios respecto de la versión anterior:
 * - Campo trampa "hp": si llega con texto, es un bot. Se responde OK pero no se escribe nada.
 * - Límite de largo por campo (evita filas gigantes).
 * - Solo se aceptan combinaciones negocio + tipo conocidas.
 *
 * Cómo actualizarlo (la cuenta dueña del script es la de la empresa):
 * 1. Abrir https://script.google.com y el proyecto existente.
 * 2. Reemplazar el contenido de Código.gs por este archivo y guardar.
 * 3. Menú "Implementar" > "Administrar implementaciones" > lápiz > Versión: "Nueva versión" > Implementar.
 *    La URL /exec NO cambia, así que la web sigue funcionando sin tocar nada más.
 */

const ID_ATH = '1EiX_tE7j3w8MMJ0M8_kBwxOHIeNk7kygD9FsMzFATe4';  // ATH - Consultas, pedidos y clientes
const ID_AT  = '1Lk0gpeFtPGQZYHM3AbJZ_KoUjsBzhEJ9xEq66HDExCg';  // Adrián Taus - Solicitudes, presupuestos y clientes
const MAX_CAMPO = 500;

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);

    // Campo trampa: los humanos no lo ven, los bots lo completan.
    if (String(d.hp || '').trim() !== '') return respuesta({ok: true});

    // Limpiar y acotar todos los textos.
    Object.keys(d).forEach(k => { if (typeof d[k] === 'string') d[k] = d[k].slice(0, MAX_CAMPO); });

    const fecha = new Date(d.fecha || new Date());
    const clave = d.negocio + '|' + d.tipo;
    const ids = {ATH: ID_ATH, AT: ID_AT};
    if (!ids[d.negocio]) return respuesta({ok: false, error: 'Negocio no reconocido'});
    const ss = SpreadsheetApp.openById(ids[d.negocio]);

    if (clave === 'ATH|Consulta') {
      // Fecha, Nombre, Teléfono, Email, Tipo, Detalle, Origen, Estado, Próxima acción, Notas
      ss.getSheetByName('Consultas').appendRow([fecha, d.nombre || '', d.telefono || '', d.email || '', 'Consulta', d.detalle || '', d.origen || 'Web', 'Nuevo', '', d.zona ? 'Zona: ' + d.zona : '']);
    } else if (clave === 'ATH|Pedido') {
      // Fecha, Nombre, Teléfono, Productos, Total, Entrega, Dirección, Estado, Notas
      ss.getSheetByName('Pedidos').appendRow([fecha, d.nombre || '', d.telefono || '', d.detalle || '', '', '', '', 'Recibido', ['Pedido desde la web', d.email && 'Email: ' + d.email].filter(Boolean).join(' · ')]);
    } else if (clave === 'AT|Presupuesto') {
      // Fecha, Cliente, Servicio, Monto, Estado, Notas
      ss.getSheetByName('Presupuestos').appendRow([fecha, d.cliente || '', d.servicio || '', '', 'Pendiente', [d.zona && 'Zona: ' + d.zona, d.telefono && 'Tel: ' + d.telefono, d.email && 'Email: ' + d.email, d.cuit && 'CUIT: ' + d.cuit, d.notas, d.detalle].filter(Boolean).join(' · ')]);
    } else if (clave === 'AT|Relevamiento') {
      // Fecha, Cliente, Equipo, Tipo, Estado, Notas
      ss.getSheetByName('Relevamientos y urgencias').appendRow([fecha, d.empresa || '', d.equipos || '', 'Relevamiento', 'Pendiente', ['Dirección: ' + d.direccion, 'Contacto: ' + d.contacto, d.telefono && 'Tel: ' + d.telefono, d.email && 'Email: ' + d.email, 'Disponibilidad: ' + d.disponibilidad].join(' · ')]);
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
