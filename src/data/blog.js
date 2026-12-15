// Entradas del blog: contenido estático del negocio (consejos para clientes y contratistas)
export const ENTRADAS_BLOG = [
  {
    slug: "como-elegir-cemento",
    titulo: "Cómo elegir el cemento correcto para tu obra",
    fecha: "2026-11-10",
    autor: "Equipo Los Maestros",
    resumen: "Gris, blanco o mortero listo: qué usar en radieres, estucos y pegado de cerámica.",
    parrafos: [
      "El cemento gris es el más usado en obra gruesa: radieres, pilares y hormigones en general. Rinde mejor cuando se mezcla con áridos limpios y la cantidad justa de agua.",
      "El cemento blanco se reserva para terminaciones y fragües, porque su color no mancha la cerámica ni la piedra. Es más caro, así que conviene usarlo solo donde se ve.",
      "Para pegar cerámica o nivelar pisos, los morteros predosificados ahorran tiempo y errores de mezcla. Revisa en el catálogo el stock disponible antes de venir a retirar.",
    ],
  },
  {
    slug: "pedidos-en-linea-contratistas",
    titulo: "Contratistas: reserva tu material sin llamar por teléfono",
    fecha: "2026-11-24",
    autor: "Equipo Los Maestros",
    resumen: "Consulta el stock en línea, confirma tu pedido y queda registrado en tu cuenta corriente.",
    parrafos: [
      "Antes, para saber si teníamos un producto había que llamar y esperar que alguien fuera a bodega. Ahora el catálogo muestra el stock actualizado en cada momento.",
      "Al confirmar un pedido, el sistema descuenta el stock en el acto: nadie más puede comprar esas mismas unidades mientras vienes en camino.",
      "Si tienes cuenta corriente, el pedido queda como «Pago pendiente a fin de mes» y puedes revisar tu saldo e historial desde «Mis solicitudes».",
    ],
  },
  {
    slug: "seguridad-en-obra-epp",
    titulo: "Elementos de protección personal que no pueden faltar",
    fecha: "2026-12-05",
    autor: "Equipo Los Maestros",
    resumen: "Casco, lentes, guantes y protección auditiva: una lista rápida antes de empezar la jornada.",
    parrafos: [
      "El casco y el calzado de seguridad son la base en cualquier obra. Revisa que el casco no tenga golpes ni grietas y cámbialo según lo indique el fabricante.",
      "Al cortar o esmerilar, usa lentes de seguridad y protección auditiva. Los guantes deben ser adecuados al trabajo: no sirven los mismos para manipular fierro que para químicos.",
      "Encuentra todo esto en la categoría Seguridad y EPP del catálogo.",
    ],
  },
];

export function buscarEntrada(slug) {
  return ENTRADAS_BLOG.find((entrada) => entrada.slug === slug) || null;
}

// Fecha "2026-11-10" → "10 de noviembre de 2026" (sin depender de la zona horaria)
export function formatearFechaEntrada(fecha) {
  const [anio, mes, dia] = fecha.split("-").map(Number);
  const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
    "septiembre", "octubre", "noviembre", "diciembre"];
  return `${dia} de ${meses[mes - 1]} de ${anio}`;
}
