# Guía de publicación de destacados

Generado por `node generar.mjs` a partir de `contenido.json`. No lo edités a mano: cambiá `contenido.json` y volvé a generar.

## Cómo regenerar

```bash
cd redes/destacados-seven
node generar.mjs                 # todo
node generar.mjs sevenlab:empeza # solo portadas + un destacado (prueba rápida)
```

Requisitos: Node 18+ y Playwright con Chromium (`npm i playwright && npx playwright install chromium` si no está instalado). Para editar una pieza en vivo: servir la carpeta (`npx serve .`) y abrir `plantillas/historia.html?marca=sevenlab&d=empeza&n=1&guias=1`.

## Antes de subir

1. Instagram muestra primero, a la izquierda, el destacado que se creó o actualizó de último. Creá los destacados **en orden inverso (8 → 1)** para que queden en el orden de esta guía. Si después agregás una historia a uno, revisá el orden.
2. Subí cada historia como historia normal (podés ocultarla de tu lista de mejores amigos o publicarla en horario de poco tráfico) y agregala al destacado al terminar.
3. La portada se pone en *Editar destacado → Editar portada*: elegí el PNG de `portadas/` y dejalo centrado (el ícono está dentro del círculo de 420 px).
4. En las historias con sticker de enlace, agregá el sticker en Instagram y colocalo sobre el área libre: **700 × 160 px, centrada, entre y = 1330 y y = 1490 px** (justo arriba de la franja inferior de la interfaz). Abrí `plantillas/historia.html?…&guias=1` para ver el área marcada.
5. Solo se suben los PNG de `exports/`. Lo que está en `pendientes/` todavía tiene datos sin confirmar.

## SevenLab (@sevenlab7)

### 1. Empezá

Portada: `exports/sevenlab/portadas/sevenlab-01-empeza.png` · 4 de 4 historias listas.

| # | Archivo | Estado | Sticker | URL |
|---|---|---|---|---|
| 1 | `exports/sevenlab/historias/01-empeza/sevenlab-01-empeza-01.png` | Lista | — | — |
| 2 | `exports/sevenlab/historias/01-empeza/sevenlab-01-empeza-02.png` | Lista | — | — |
| 3 | `exports/sevenlab/historias/01-empeza/sevenlab-01-empeza-03.png` | Lista | — | — |
| 4 | `exports/sevenlab/historias/01-empeza/sevenlab-01-empeza-04.png` | Lista | WhatsApp SevenLab · texto: «AGENDÁ TU CLASE» | https://wa.me/506[NÚMERO]?text=Hola%2C%20quiero%20agendar%20mi%20clase%20de%20prueba%20en%20SevenLab **(falta el número de WhatsApp)** |

### 2. Horarios

Portada: `exports/sevenlab/portadas/sevenlab-02-horarios.png` · 2 de 4 historias listas.

| # | Archivo | Estado | Sticker | URL |
|---|---|---|---|---|
| 1 | `exports/sevenlab/historias/02-horarios/sevenlab-02-horarios-01.png` | Lista | — | — |
| 2 | `pendientes/sevenlab/02-horarios/sevenlab-02-horarios-02.png` | Pendiente: horario de lunes a viernes y fecha desde la que rige | — | — |
| 3 | `pendientes/sevenlab/02-horarios/sevenlab-02-horarios-03.png` | Pendiente: horario de sábado, domingo y feriados, y fecha desde la que rige | — | — |
| 4 | `exports/sevenlab/historias/02-horarios/sevenlab-02-horarios-04.png` | Lista | WhatsApp SevenLab · texto: «AGENDÁ TU CLASE» | https://wa.me/506[NÚMERO]?text=Hola%2C%20quiero%20agendar%20mi%20clase%20de%20prueba%20en%20SevenLab **(falta el número de WhatsApp)** |

### 3. Planes

Portada: `exports/sevenlab/portadas/sevenlab-03-planes.png` · 2 de 4 historias listas.

| # | Archivo | Estado | Sticker | URL |
|---|---|---|---|---|
| 1 | `exports/sevenlab/historias/03-planes/sevenlab-03-planes-01.png` | Lista | — | — |
| 2 | `pendientes/sevenlab/03-planes/sevenlab-03-planes-02.png` | Pendiente: vigencia del precio del plan Ilimitado y qué incluye | — | — |
| 3 | `pendientes/sevenlab/03-planes/sevenlab-03-planes-03.png` | Pendiente: nombres, precios y condiciones de los otros planes | — | — |
| 4 | `exports/sevenlab/historias/03-planes/sevenlab-03-planes-04.png` | Lista | WhatsApp SevenLab · texto: «AGENDÁ TU CLASE» | https://wa.me/506[NÚMERO]?text=Hola%2C%20quiero%20agendar%20mi%20clase%20de%20prueba%20en%20SevenLab **(falta el número de WhatsApp)** |

### 4. Comunidad

Portada: `exports/sevenlab/portadas/sevenlab-04-comunidad.png` · 2 de 5 historias listas.

| # | Archivo | Estado | Sticker | URL |
|---|---|---|---|---|
| 1 | `exports/sevenlab/historias/04-comunidad/sevenlab-04-comunidad-01.png` | Lista | — | — |
| 2 | `pendientes/sevenlab/04-comunidad/sevenlab-04-comunidad-02.png` | Pendiente: foto, nombre, tiempo en el box, frase textual y permiso firmado del miembro 1 | — | — |
| 3 | `pendientes/sevenlab/04-comunidad/sevenlab-04-comunidad-03.png` | Pendiente: foto, nombre, tiempo en el box, frase textual y permiso firmado del miembro 2 | — | — |
| 4 | `pendientes/sevenlab/04-comunidad/sevenlab-04-comunidad-04.png` | Pendiente: foto, nombre, tiempo en el box, frase textual y permiso firmado del miembro 3 | — | — |
| 5 | `exports/sevenlab/historias/04-comunidad/sevenlab-04-comunidad-05.png` | Lista | WhatsApp SevenLab · texto: «AGENDÁ TU CLASE» | https://wa.me/506[NÚMERO]?text=Hola%2C%20quiero%20agendar%20mi%20clase%20de%20prueba%20en%20SevenLab **(falta el número de WhatsApp)** |

### 5. Coaches

Portada: `exports/sevenlab/portadas/sevenlab-05-coaches.png` · 2 de 6 historias listas.

| # | Archivo | Estado | Sticker | URL |
|---|---|---|---|---|
| 1 | `exports/sevenlab/historias/05-coaches/sevenlab-05-coaches-01.png` | Lista | — | — |
| 2 | `pendientes/sevenlab/05-coaches/sevenlab-05-coaches-02.png` | Pendiente: foto, nombre, especialidad y qué le apasiona al coach 1 (y cuántos coaches van) | — | — |
| 3 | `pendientes/sevenlab/05-coaches/sevenlab-05-coaches-03.png` | Pendiente: foto, nombre, especialidad y qué le apasiona al coach 2 (y cuántos coaches van) | — | — |
| 4 | `pendientes/sevenlab/05-coaches/sevenlab-05-coaches-04.png` | Pendiente: foto, nombre, especialidad y qué le apasiona al coach 3 (y cuántos coaches van) | — | — |
| 5 | `pendientes/sevenlab/05-coaches/sevenlab-05-coaches-05.png` | Pendiente: foto, nombre, especialidad y qué le apasiona al coach 4 (y cuántos coaches van) | — | — |
| 6 | `exports/sevenlab/historias/05-coaches/sevenlab-05-coaches-06.png` | Lista | WhatsApp SevenLab · texto: «AGENDÁ TU CLASE» | https://wa.me/506[NÚMERO]?text=Hola%2C%20quiero%20agendar%20mi%20clase%20de%20prueba%20en%20SevenLab **(falta el número de WhatsApp)** |

### 6. HYROX

Portada: `exports/sevenlab/portadas/sevenlab-06-hyrox.png` · 4 de 5 historias listas.

| # | Archivo | Estado | Sticker | URL |
|---|---|---|---|---|
| 1 | `exports/sevenlab/historias/06-hyrox/sevenlab-06-hyrox-01.png` | Lista | — | — |
| 2 | `exports/sevenlab/historias/06-hyrox/sevenlab-06-hyrox-02.png` | Lista | — | — |
| 3 | `exports/sevenlab/historias/06-hyrox/sevenlab-06-hyrox-03.png` | Lista | — | — |
| 4 | `pendientes/sevenlab/06-hyrox/sevenlab-06-hyrox-04.png` | Pendiente: fecha, hora y cupos del próximo simulacro | — | — |
| 5 | `exports/sevenlab/historias/06-hyrox/sevenlab-06-hyrox-05.png` | Lista | WhatsApp SevenLab · texto: «AGENDÁ TU CLASE» | https://wa.me/506[NÚMERO]?text=Hola%2C%20quiero%20agendar%20mi%20clase%20de%20prueba%20en%20SevenLab **(falta el número de WhatsApp)** |

### 7. Equipo

Portada: `exports/sevenlab/portadas/sevenlab-07-equipo.png` · 3 de 4 historias listas.

| # | Archivo | Estado | Sticker | URL |
|---|---|---|---|---|
| 1 | `exports/sevenlab/historias/07-equipo/sevenlab-07-equipo-01.png` | Lista | — | — |
| 2 | `exports/sevenlab/historias/07-equipo/sevenlab-07-equipo-02.png` | Lista | — | — |
| 3 | `pendientes/sevenlab/07-equipo/sevenlab-07-equipo-03.png` | Pendiente: porcentaje de beneficio para miembros de SevenLab en Seven Move y sus condiciones | — | — |
| 4 | `exports/sevenlab/historias/07-equipo/sevenlab-07-equipo-04.png` | Lista | Catálogo Seven Move (mientras no exista, usar WhatsApp Seven Move) · texto: «VER CATÁLOGO» | https://wa.me/506[NÚMERO]?text=Hola%2C%20quiero%20ver%20el%20cat%C3%A1logo%20con%20precios%20de%20Seven%20Move **(falta la URL del catálogo; falta el número de WhatsApp)** |

### 8. FAQ

Portada: `exports/sevenlab/portadas/sevenlab-08-faq.png` · 3 de 6 historias listas.

| # | Archivo | Estado | Sticker | URL |
|---|---|---|---|---|
| 1 | `exports/sevenlab/historias/08-faq/sevenlab-08-faq-01.png` | Lista | — | — |
| 2 | `exports/sevenlab/historias/08-faq/sevenlab-08-faq-02.png` | Lista | — | — |
| 3 | `pendientes/sevenlab/08-faq/sevenlab-08-faq-03.png` | Pendiente: qué hay que llevar a la primera clase | — | — |
| 4 | `pendientes/sevenlab/08-faq/sevenlab-08-faq-04.png` | Pendiente: dirección exacta y si hay parqueo | Ubicación SevenLab · texto: «SevenLab · Lagunilla, Heredia» | Sticker de ubicación de Instagram: buscar el lugar del box. [CONFIRMAR que el lugar exista en Instagram] **(confirmar el lugar en Instagram)** |
| 5 | `pendientes/sevenlab/08-faq/sevenlab-08-faq-05.png` | Pendiente: edad mínima para entrenar | — | — |
| 6 | `exports/sevenlab/historias/08-faq/sevenlab-08-faq-06.png` | Lista | WhatsApp SevenLab · texto: «AGENDÁ TU CLASE» | https://wa.me/506[NÚMERO]?text=Hola%2C%20quiero%20agendar%20mi%20clase%20de%20prueba%20en%20SevenLab **(falta el número de WhatsApp)** |

## Seven Move (@sevenmove)

### 1. Catálogo

Portada: `exports/sevenmove/portadas/sevenmove-01-catalogo.png` · 2 de 6 historias listas.

| # | Archivo | Estado | Sticker | URL |
|---|---|---|---|---|
| 1 | `exports/sevenmove/historias/01-catalogo/sevenmove-01-catalogo-01.png` | Lista | — | — |
| 2 | `pendientes/sevenmove/01-catalogo/sevenmove-01-catalogo-02.png` | Pendiente: vigencia del precio de los sandbags y si incluye impuestos | — | — |
| 3 | `pendientes/sevenmove/01-catalogo/sevenmove-01-catalogo-03.png` | Pendiente: categoría 1: nombre, foto del producto y precio | — | — |
| 4 | `pendientes/sevenmove/01-catalogo/sevenmove-01-catalogo-04.png` | Pendiente: categoría 2: nombre, foto del producto y precio | — | — |
| 5 | `pendientes/sevenmove/01-catalogo/sevenmove-01-catalogo-05.png` | Pendiente: categoría 3: nombre, foto del producto y precio | — | — |
| 6 | `exports/sevenmove/historias/01-catalogo/sevenmove-01-catalogo-06.png` | Lista | Catálogo Seven Move (mientras no exista, usar WhatsApp Seven Move) · texto: «VER CATÁLOGO» | https://wa.me/506[NÚMERO]?text=Hola%2C%20quiero%20ver%20el%20cat%C3%A1logo%20con%20precios%20de%20Seven%20Move **(falta la URL del catálogo; falta el número de WhatsApp)** |

### 2. SevenLab

Portada: `exports/sevenmove/portadas/sevenmove-02-sevenlab.png` · 3 de 3 historias listas.

| # | Archivo | Estado | Sticker | URL |
|---|---|---|---|---|
| 1 | `exports/sevenmove/historias/02-sevenlab/sevenmove-02-sevenlab-01.png` | Lista | — | — |
| 2 | `exports/sevenmove/historias/02-sevenlab/sevenmove-02-sevenlab-02.png` | Lista | — | — |
| 3 | `exports/sevenmove/historias/02-sevenlab/sevenmove-02-sevenlab-03.png` | Lista | WhatsApp SevenLab · texto: «AGENDÁ TU CLASE» | https://wa.me/506[NÚMERO]?text=Hola%2C%20quiero%20agendar%20mi%20clase%20de%20prueba%20en%20SevenLab **(falta el número de WhatsApp)** |

### 3. Guías

Portada: `exports/sevenmove/portadas/sevenmove-03-guias.png` · 2 de 4 historias listas.

| # | Archivo | Estado | Sticker | URL |
|---|---|---|---|---|
| 1 | `exports/sevenmove/historias/03-guias/sevenmove-03-guias-01.png` | Lista | — | — |
| 2 | `pendientes/sevenmove/03-guias/sevenmove-03-guias-02.png` | Pendiente: pesos de kettlebell por nivel, revisados por un coach | — | — |
| 3 | `pendientes/sevenmove/03-guias/sevenmove-03-guias-03.png` | Pendiente: pesos de sandbag por nivel, revisados por un coach | — | — |
| 4 | `exports/sevenmove/historias/03-guias/sevenmove-03-guias-04.png` | Lista | WhatsApp Seven Move · texto: «ESCRIBINOS» | https://wa.me/506[NÚMERO]?text=Hola%2C%20quiero%20ver%20el%20cat%C3%A1logo%20con%20precios%20de%20Seven%20Move **(falta el número de WhatsApp)** |

### 4. En uso

Portada: `exports/sevenmove/portadas/sevenmove-04-en-uso.png` · 2 de 5 historias listas.

| # | Archivo | Estado | Sticker | URL |
|---|---|---|---|---|
| 1 | `exports/sevenmove/historias/04-en-uso/sevenmove-04-en-uso-01.png` | Lista | — | — |
| 2 | `pendientes/sevenmove/04-en-uso/sevenmove-04-en-uso-02.png` | Pendiente: foto del atleta 1 de SevenLab usando el producto, su nombre, el producto y su permiso | — | — |
| 3 | `pendientes/sevenmove/04-en-uso/sevenmove-04-en-uso-03.png` | Pendiente: foto del atleta 2 de SevenLab usando el producto, su nombre, el producto y su permiso | — | — |
| 4 | `pendientes/sevenmove/04-en-uso/sevenmove-04-en-uso-04.png` | Pendiente: foto del atleta 3 de SevenLab usando el producto, su nombre, el producto y su permiso | — | — |
| 5 | `exports/sevenmove/historias/04-en-uso/sevenmove-04-en-uso-05.png` | Lista | WhatsApp SevenLab · texto: «AGENDÁ TU CLASE» | https://wa.me/506[NÚMERO]?text=Hola%2C%20quiero%20agendar%20mi%20clase%20de%20prueba%20en%20SevenLab **(falta el número de WhatsApp)** |

### 5. Novedades

Portada: `exports/sevenmove/portadas/sevenmove-05-novedades.png` · 2 de 4 historias listas.

| # | Archivo | Estado | Sticker | URL |
|---|---|---|---|---|
| 1 | `exports/sevenmove/historias/05-novedades/sevenmove-05-novedades-01.png` | Lista | — | — |
| 2 | `pendientes/sevenmove/05-novedades/sevenmove-05-novedades-02.png` | Pendiente: producto nuevo, foto, precio y unidades disponibles | — | — |
| 3 | `pendientes/sevenmove/05-novedades/sevenmove-05-novedades-03.png` | Pendiente: fecha del próximo pedido | — | — |
| 4 | `exports/sevenmove/historias/05-novedades/sevenmove-05-novedades-04.png` | Lista | WhatsApp Seven Move · texto: «ESCRIBINOS» | https://wa.me/506[NÚMERO]?text=Hola%2C%20quiero%20ver%20el%20cat%C3%A1logo%20con%20precios%20de%20Seven%20Move **(falta el número de WhatsApp)** |

### 6. Envíos

Portada: `exports/sevenmove/portadas/sevenmove-06-envios.png` · 2 de 4 historias listas.

| # | Archivo | Estado | Sticker | URL |
|---|---|---|---|---|
| 1 | `exports/sevenmove/historias/06-envios/sevenmove-06-envios-01.png` | Lista | — | — |
| 2 | `pendientes/sevenmove/06-envios/sevenmove-06-envios-02.png` | Pendiente: zonas de envío, tiempos de entrega y costo | — | — |
| 3 | `pendientes/sevenmove/06-envios/sevenmove-06-envios-03.png` | Pendiente: dirección y horario del showroom para retiro | — | — |
| 4 | `exports/sevenmove/historias/06-envios/sevenmove-06-envios-04.png` | Lista | WhatsApp Seven Move · texto: «ESCRIBINOS» | https://wa.me/506[NÚMERO]?text=Hola%2C%20quiero%20ver%20el%20cat%C3%A1logo%20con%20precios%20de%20Seven%20Move **(falta el número de WhatsApp)** |

### 7. Fisio

Portada: `exports/sevenmove/portadas/sevenmove-07-fisio.png` · 2 de 4 historias listas.

| # | Archivo | Estado | Sticker | URL |
|---|---|---|---|---|
| 1 | `exports/sevenmove/historias/07-fisio/sevenmove-07-fisio-01.png` | Lista | — | — |
| 2 | `pendientes/sevenmove/07-fisio/sevenmove-07-fisio-02.png` | Pendiente: servicios de fisioterapia, profesional a cargo y sus credenciales | — | — |
| 3 | `pendientes/sevenmove/07-fisio/sevenmove-07-fisio-03.png` | Pendiente: precio de la cita, horario y forma de agendar | — | — |
| 4 | `exports/sevenmove/historias/07-fisio/sevenmove-07-fisio-04.png` | Lista | WhatsApp Seven Move · texto: «ESCRIBINOS» | https://wa.me/506[NÚMERO]?text=Hola%2C%20quiero%20ver%20el%20cat%C3%A1logo%20con%20precios%20de%20Seven%20Move **(falta el número de WhatsApp)** |

### 8. FAQ

Portada: `exports/sevenmove/portadas/sevenmove-08-faq.png` · 2 de 5 historias listas.

| # | Archivo | Estado | Sticker | URL |
|---|---|---|---|---|
| 1 | `exports/sevenmove/historias/08-faq/sevenmove-08-faq-01.png` | Lista | — | — |
| 2 | `pendientes/sevenmove/08-faq/sevenmove-08-faq-02.png` | Pendiente: confirmar formas de pago (SINPE o tarjeta) | — | — |
| 3 | `pendientes/sevenmove/08-faq/sevenmove-08-faq-03.png` | Pendiente: condiciones de garantía | — | — |
| 4 | `pendientes/sevenmove/08-faq/sevenmove-08-faq-04.png` | Pendiente: recomendaciones de cuidado del equipo | — | — |
| 5 | `exports/sevenmove/historias/08-faq/sevenmove-08-faq-05.png` | Lista | WhatsApp Seven Move · texto: «ESCRIBINOS» | https://wa.me/506[NÚMERO]?text=Hola%2C%20quiero%20ver%20el%20cat%C3%A1logo%20con%20precios%20de%20Seven%20Move **(falta el número de WhatsApp)** |
