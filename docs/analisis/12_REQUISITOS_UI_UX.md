# Requerimientos de UI/UX para PWA de Reportes Ciudadanos (DMQ)

## Contexto del Proyecto

La **PWA de Reportes Ciudadanos para el Distrito Metropolitano de Quito (DMQ)** es una **red de información colaborativa** diseñada para que todos los ciudadanos se conecten, se mantengan informados y se ayuden mutuamente. El propósito central es construir una comunidad más segura e integrada, mejorando el bienestar social y ayudando a prevenir peligros mediante el reporte colectivo de incidencias urbanas (emergencias, zonas de riesgo, infraestructura dañada, etc.).

A diferencia de los canales tradicionales, esta aplicación empodera al ciudadano para que no solo denuncie un problema, sino que conozca mejor su propio entorno gracias a la información compartida por otros. Para lograr este nivel de colaboración masiva, la herramienta debe ser **extremadamente amigable y utilizable por cualquier persona**, sin importar su nivel tecnológico. Además, como PWA, es "street-ready": no requiere instalación compleja y permite crear alertas incluso cuando no hay conexión a internet.

Este documento centraliza y traduce los documentos de arquitectura, historias de usuario y RNF en las reglas y directrices esenciales para el diseño y construcción de la interfaz de usuario (UI) y la experiencia de usuario (UX).

## 1. ¿Qué debe transmitir la Interfaz? (Filosofía de Diseño)

Dado el enfoque de crear una red ciudadana de apoyo mutuo y prevención, la UI debe centrarse en **cuatro pilares fundamentales**:

1. **Empatía, Comunidad y Amigabilidad**: La interfaz debe sentirse cercana y humana, invitando al usuario a ser parte de una red de ayuda. Debe evitar parecer un tedioso formulario gubernamental y, en su lugar, sentirse como una herramienta comunitaria de "vecinos ayudando a vecinos".
2. **Inclusión Total (Diseño para Todos)**: Puesto que el éxito de la red depende de que **todos se conecten**, el diseño debe ser universalmente intuitivo. Textos claros sin jerga técnica, iconografía muy gráfica (evidente de un vistazo) y adaptabilidad total para personas con poca experiencia digital o dispositivos de gama baja.
3. **Urgencia y Simplicidad ("Street-Ready")**: Al tratar con la prevención de peligros (ej. reportar un asalto o un semáforo dañado), la app se usará frecuentemente en la calle bajo estrés. La interfaz debe ser directa, eliminando todo paso o clic innecesario.
4. **Confiabilidad y Claridad**: Para que las personas confíen en la red, la aplicación debe ser robusta en su funcionamiento. Mensajes de estado contundentes y tranquilizadores ("Reporte publicado para la comunidad", "Guardado offline", etc.) son clave para mantener la confianza del usuario.

---

## 2. Directrices Globales y Restricciones (RNF)

Todo diseño o componente que se cree en la PWA debe pasar por el siguiente checklist global:

- **Mobile-First Estricto**: Mínimo soportado **320px de ancho**. Todo el layout principal debe pensar en la operación con una sola mano en la calle.
- **Regla de 3 Clics (Taps)**: El flujo core (hacer un reporte) **no debe requerir más de 3 interacciones** desde la pantalla base para estar listo para envío.
- **Contraste y Legibilidad (WCAG 2.1 AA)**: 
  - Contraste de colores mínimo **4.5:1**.
  - Tamaño de fuente base de lectura de al menos **16px** (sin textos miniatura).
- **Feedback Constante**: Toast/Snackbar tras TODA acción importante (Login, Enviar Reporte, Error GPS, Desconexión). El mensaje debe permanecer visible por **≥ 3 segundos**.

---

## 3. Requerimientos por Módulo del Sistema

### Módulo 1: Identidad y Acceso
- **Estado de Autenticación Visible**: UI debe distinguir si el usuario es "Invitado" (solo lectura) o "Autenticado".
- **Botones Claros**: "Continuar con Google" debe ser prominente frente al login tradicional para incentivar rapidez.
- **Acceso Invitado**: Modal amigable si un invitado intenta crear un reporte, explicando el beneficio de registrarse con opción a login.

### Módulo 2: Core Geoespacial (El Mapa)
- **Mapa como Protagonista**: La vista principal debe ser el mapa (MapLibre GL JS sobre teselas vectoriales Protomaps PMTiles), preferiblemente fullscreen (alto total en móviles).
- **Coherencia de tema**: el estilo del mapa (light/dark) sigue automáticamente al hook `useTheme` de la app, sin saltos visuales al alternar tema.
- **Geolocalización Continua (estilo Waze)**: la app pide permiso de ubicación al abrir el mapa y mantiene el marcador del usuario actualizándose en vivo. Modo follow activo por defecto, configurable por el usuario.
- **Pin Arrastrable (Drag & Drop)**: Interacción táctil natural para afinar el punto del reporte (marcadores tipo "pin drop"), apoyado por texto en UI indicando la dirección aproximada.

### Módulo 3: Reportes Ciudadanos
- **Formularios Ágiles (Bottom Sheets)**: El formulario de reporte debe emerger (tipo _Bottom Sheet_ o Modal inferior), no redirigir a una página aparte, para no perder el contexto temporal-espacial.
- **Categorización Visual**: Selector de categoría por iconos (Ej: 🚧 Movilidad, 🚨 Seguridad) más que de menús desplegables complejos.
- **Captura Integrada**: Al tocar "Subir Foto", la acción predeterminada debe aprovechar la cámara nativa del celular.
- **Bloqueo Visual de Geofencing**: UI debe alertar fuertemente (en rojo) e **inhabilitar el botón de envío** si el pin está fuera del Distrito Metropolitano de Quito (DMQ).

### Módulo 4: Visualización de Datos
- **Filtros Inmediatos**: Un panel de filtros de categorías a través de "Chips" interactivos, que no requieran botón "Aplicar" ni recarguen la pantalla.
- **Tarjetas de Detalle Rápidas**: Al tocar un marcador, mostrar mini-ficha flotante con: foto cargada, tiempo transcurrido (ej: "Hace 2 horas") y el estado.
- **Dashboard Personal**: Una sección de "Mi Perfil/Historial" para ver reportes propios, generando sentido de pertenencia y visualización del aporte ciudadano.

### Módulo 5: PWA y Comportamiento Offline (Resiliencia)
- **Iconografía de Conectividad**: Banner o icono de estado de red constante si se pierde la conexión.
- **Confirmación Offline**: Notificación ámbar o amarilla: *"Guardado localmente. Se enviará automáticamente al recuperar conexión."* Si la UI no avisa esto, el usuario sentirá que la app falló.
- **Instalación Orgánica**: Prompts sutiles pero visibles para realizar el "Add to Home Screen" e instalar la PWA como app nativa.
