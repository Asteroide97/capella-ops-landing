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

## Historial privado de las 20 páginas comerciales

En Vercel, abre Storage → capella-web-metrics desde capella-ops-landing. El SDK usa BLOB_STORE_ID y la identidad OIDC del proyecto. Mantén el almacén privado y la conexión en producción. Cada evento genera un JSON en la carpeta de su fecha UTC con ruta, evento, campaña validada, fecha e ID. Para contar eventos deduplica por ID y excluye las campañas de prueba con nombre que empiece por qa_. Los registros de ejecución son una segunda representación del mismo evento.

Las 20 rutas guardan vistas y clics. Las seis originales conservan además el envío anterior, excepto las campañas qa_. Las demos aceptadas siguen su flujo de conversión independiente. El historial de las seis originales empieza al publicar esta ampliación. Si falla la escritura privada, la API responde 503 y registra capella_storage_unavailable sin redirigir el evento. Revisa estas alertas y la cuota de operaciones de Blob, pues cada evento consume una escritura. El histórico comienza con el despliegue y no caduca junto con los logs. No se ha configurado borrado automático.

## Panel privado

En https://www.capellaops.com/metricas el administrador puede consultar las 20 rutas en un intervalo de 1 a 31 días UTC. El periodo inicial abarca siete días. Las campañas cuyo nombre empieza por qa_ se excluyen salvo que se marque Incluir pruebas. Cada consulta enumera los meses implicados y lee los JSON coincidentes. Vigila la cuota de Blob conforme crezca el tráfico.

Solo producción debe tener WEB_ADMIN_ACTIVATION_SHA256, la huella hexadecimal SHA-256 de una clave aleatoria de 32 bytes codificada en base64url sin relleno. El alta requiere esa clave, una contraseña de al menos 14 caracteres y la confirmación con TOTP. El QR se genera en la web. Conserva la contraseña y una copia protegida del autenticador por separado. Una vez creada la cuenta, la clave de activación no permite recuperar el acceso ni registrar otra cuenta.

La cuenta única reside en el archivo privado admin/web-v1.json. El secreto TOTP se cifra mediante una clave derivada de la contraseña. Hay una sola sesión válida por vez, con caducidad de una hora. Cerrar sesión invalida la sesión en el servidor. La limitación de intentos en memoria es por instancia. Para deshabilitar el panel retira la variable de producción y vuelve a desplegar. No publiques el almacén ni expongas sus credenciales. El panel no forma parte del sitemap.

## Rendimiento orgánico en /metricas

La sección se consulta únicamente tras la validación del acceso privado con MFA. Para habilitarla, activa Search Console API en el proyecto de Google Cloud, concede a la cuenta de servicio acceso de lectura a la propiedad de dominio capellaops.com y configura GSC_CLIENT_EMAIL y GSC_PRIVATE_KEY (PEM) como variables privadas del proyecto de la web en Vercel. No guardes la clave en Git. Despliega y compara una semana cerrada con los mismos filtros de página y búsqueda web de Search Console.

Se solicitan exclusivamente las 22 rutas públicas de www. El filtro del panel selecciona una de las 20 rutas comerciales. Las dos legales se incluyen en el agregado de Google. Google usa hora del Pacífico y puede omitir consultas o devolver datos parciales. Los totales por página difieren del agregado por propiedad. Los botones de 7 y 28 días terminan en la fecha Hasta y comparan con el periodo anterior de igual duración.

Las conversiones se cuentan desde el despliegue, cuando el servicio de correo acepta la demo. Se guarda el evento demo_accepted en el almacenamiento privado bajo /demo sin incluir datos personales ni sumarlo a los clics. La referencia de Google sin etiquetas publicitarias es aproximada. Se respeta la campaña guardada y las señales de privacidad.

Para evaluar distribución, filtra las visitas de /ayuda por la campaña recursos_distribuidores. Solo comparte con destinatarios autorizados. Para menciones editoriales usa directamente https://www.capellaops.com/ayuda sin parámetros.
