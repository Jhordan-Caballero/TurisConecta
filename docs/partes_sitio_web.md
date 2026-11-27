# Partes del sitio web (rubro: turismo comunitario)

| # | Parte | Dónde está (React) |
|---|-------|-------------------|
| 1 | Logo o marca | `public/logo.svg`; `components/Layout.jsx` |
| 2 | Encabezados | `Layout.jsx`: barra superior (teléfono, correo, redes) y encabezado con logo |
| 3 | Menú de opciones | `Layout.jsx` (`#menu-principal`): cambia según el rol; se pliega en celular |
| 4 | Botones y controles internos/externos | Todas las páginas; externos con `target="_blank"` |
| 5 | Botones a redes sociales | `components/Redes.jsx` (encabezado y pie) |
| 6 | Imágenes y videos | `public/img/*.svg`; video en `pages/Inicio.jsx` |
| 7 | Banners | `components/Banner.jsx` en el inicio; aviso de temporada alta en `Layout.jsx` |
| 8 | Barras laterales | `pages/Servicios.jsx`, `ServicioDetalle.jsx`, `Localidad.jsx`, `Blog.jsx`, `Planificar.jsx` |
| 9 | Contenido del sitio | Servicios, localidades, blog, impacto y ranking (desde la API) |
| 10 | Contenido destacado | `pages/Inicio.jsx`: servicios de mayor precio y testimonios |
| 11 | Pie de página | `Layout.jsx` (`footer.pie`): enlaces internos, externos, contacto y redes |
| 12 | Página de inicio | `pages/Inicio.jsx`, ruta `/` |
| 13 | CTA | `components/CTA.jsx`, banner del inicio, pie de artículos |
| 14 | Blog | `pages/Blog.jsx`, `pages/BlogEntrada.jsx` |
| 15 | Formularios | `Registro.jsx`, `Ingresar.jsx`, `Planificar.jsx`, `ServicioDetalle.jsx`, `Valorar.jsx`, `Contacto.jsx`, `MisServicios.jsx` |
| 16 | Información de contacto | `Contacto.jsx` y pie de página; datos en `constants.js` |
| 17 | Enlaces internos | Menú, pie, migas de pan y tarjetas (React Router) |
| 18 | Enlaces externos | Pie, `Contacto.jsx`, `BlogEntrada.jsx`, `Impacto.jsx` (Promperú y SERNANP) |
