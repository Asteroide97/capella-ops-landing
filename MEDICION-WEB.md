# Medición de la web pública

Las rutas comerciales permitidas están en `src/lib/public-pages.ts`. El sitemap incorpora esas rutas y los dos documentos legales. Las páginas legales no generan eventos de visita.

## Cómo atribuir una campaña

Usa la URL final canónica de la guía en www.capellaops.com. Por ejemplo, para una campaña de búsqueda de punto de venta usa `https://www.capellaops.com/punto-de-venta?utm_source=google&utm_medium=cpc&utm_campaign=pos_mx`. Los parámetros solo se conservan en la pestaña cuando pasan la validación de `campaignKey`. Usa identificadores de campaña genéricos, sin datos de personas. La aplicación no deduce la campaña a partir de un identificador de clic.

## Qué buscar en los registros de ejecución de la web

| Prefijo | Datos y uso |
| --- | --- |
| `capella_r11` | ID, fecha UTC, evento, ruta, plan y periodo. Cuenta ID distintos para vistas, clics de registro y solicitudes de demo aceptadas. |
| `capella_campaign` | ID y campaña admitida. Une por ID con el evento anterior. Esta línea adicional no representa otra conversión. |
| `capella_web` | Fecha UTC, evento, ruta de origen y campaña o guion. Los clics en planes, demo y enlaces de correo se registran exclusivamente en la web. |
| `capella_metrics_unavailable` | El colector externo no confirmó el evento. La línea incluye el mismo ID, el código HTTP o fallo de red, evento, ruta y campaña. Cuenta cada ID una sola vez. |

Los eventos `demo_click`, `plans_click`, `contact_click` y `register_click` representan intención. Un clic en una dirección de correo no confirma que se envió un mensaje. Solo `demo_accepted` indica que el servicio de correo aceptó la solicitud. La campaña puede atribuirse a varias páginas. No hay identificadores de usuario para reconstruir recorridos individuales.

El navegador solo registra desde el origen oficial. Con DNT o GPC no debe haber eventos ni atribución de campaña. Los ejercicios no envían sus valores. Las pruebas en `tests/commercial.test.cjs` simulan navegador, transporte de métricas y correo. No prueban la persistencia en el colector externo.

Los registros tienen la retención del alojamiento. No se han añadido etiquetas publicitarias ni se importan conversiones a Google Ads. Para comparar periodos históricos conserva los datos agregados necesarios antes de que caduquen los registros.

## Historial privado de las diez guías y las cuatro páginas informativas

En Vercel, abre Storage → capella-web-metrics desde capella-ops-landing. El SDK usa BLOB_STORE_ID y la identidad OIDC del proyecto. Mantén el almacén privado y la conexión en producción. Cada evento genera un JSON en la carpeta de su fecha UTC con ruta, evento, campaña validada, fecha e ID. Para contar eventos deduplica por ID y excluye las campañas de prueba con nombre que empiece por qa_. Los registros de ejecución son una segunda representación del mismo evento.

Solo las seis rutas de collectorPages conservan el envío anterior. Si falla la escritura privada, la API responde 503 y registra capella_storage_unavailable sin redirigir el evento. Revisa estas alertas y la cuota de operaciones de Blob, pues cada evento consume una escritura. El histórico comienza con el despliegue y no caduca junto con los logs. No se ha configurado borrado automático.
