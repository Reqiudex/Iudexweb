# Tarjeta digital · Luciano Ortubé Flores · CERICE 360

Página de contacto que abre la tarjeta NFC/QR: https://iudex.cerice360.com

Sitio estático (HTML, CSS y JavaScript sin dependencias) servido con nginx.

## Qué incluye

- Botón **Guardar contacto**: descarga `luciano-ortube.vcf` (vCard 3.0 con foto, teléfonos, correo, web y nota).
- WhatsApp, llamada, correo, compartir y código QR para mostrar en persona.
- Áreas de trabajo: Tecnología, Inmobiliaria y Agro.
- Fondo tridimensional dibujado en `canvas` (`assets/bg.js`), sin librerías.

## Cambios frecuentes

- **Activar una red social**: en `index.html`, sección "Redes sociales", cambiar
  `<span class="so off">…<small>Próximamente</small></span>` por
  `<a class="so" href="URL" target="_blank" rel="noopener">…</a>` y agregar la URL al `.vcf`.
- **Cambiar el número de WhatsApp**: buscar `wa.me/59170314442` en `index.html`.
- Después de editar CSS o JS, subir el número de versión `?v=` en `index.html`.

## Despliegue

Coolify, build pack Dockerfile, puerto 80 del contenedor.

```bash
docker build -t tarjeta . && docker run --rm -p 8080:80 tarjeta
```
