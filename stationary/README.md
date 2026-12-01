# Stationary Studio OS · Propuesta interactiva

Aplicación web para presentar a **Stationary Photography** una propuesta de transformación digital. En una sola URL reúne cinco experiencias conectadas que comparten el mismo estado simulado:

| Ruta | Experiencia |
| --- | --- |
| `/` | **Propuesta comercial**: portada, diagnóstico, antes y después, ecosistema, experiencia del cliente, demos de reservación y galería, beneficios, roadmap, simulador financiero y propuesta económica. |
| `/presentacion` | **Modo presentación** por capítulos, a pantalla completa. |
| `/sitio` | **Nueva página web y portafolio**: inicio, portafolio por categorías, servicios, paquetes, disponibilidad, preguntas frecuentes, contacto y acceso de clientes. |
| `/portal` | **Portal de clientes** (mobile-first): reservación, anticipo, contrato, saldos, reprogramación, cancelación, preparación y estado del proyecto. |
| `/galerias` | **Galerías privadas**: favoritas, selección, fotografías adicionales, álbumes e impresiones, descarga simulada de finales. |
| `/admin` | **Back Office** (desktop-first): dashboard, CRM, agenda, proyectos, clientes, finanzas, catálogo y automatizaciones. |

> **Prototipo de demostración.** Servicios, precios, categorías, nombres, textos e imágenes son ficticios y están pendientes de validación con Stationary. No se procesan pagos, no se envían mensajes, no se piden credenciales ni datos bancarios. Todas las pantallas muestran la etiqueta “Demo · datos ficticios”.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript estricto · Tailwind CSS 4 · componentes estilo shadcn/ui sobre Radix · Lucide · Recharts · Motion · LocalStorage.

## Ejecutar en local

Requiere Node.js 20.9 o superior. Desde esta carpeta (`stationary/`):

```bash
npm install
```

```bash
npm run dev
```

Abre http://localhost:3000.

Otros comandos:

```bash
npm run build && npm run start
```

```bash
npm run lint
```

```bash
npm run test:engine
```

`test:engine` prueba el motor de reglas: bloqueo de horario, anticipo e indicadores, pago rechazado, cancelación con devolución, reprogramación, fotografías adicionales y publicación de galerías.

## Publicar en Vercel

Esta app vive en la carpeta `stationary/` del repositorio (la raíz contiene otro proyecto).

1. Sube el repositorio a GitHub.
2. En Vercel: **Add New → Project** e importa el repositorio.
3. En **Root Directory** elige `stationary`. Vercel detecta Next.js; no se necesitan variables de entorno.
4. **Deploy** y comparte la URL.

Con la CLI, desde `stationary/`:

```bash
npx vercel
```

```bash
npx vercel --prod
```

Todas las páginas se generan como estáticas; el estado de la demo vive en el navegador de cada persona.

## Cómo funciona la demo

- **Estado compartido** (`src/lib/demo/store.ts`): todas las experiencias leen y escriben el mismo estado, guardado en `localStorage`. Si abres el portal y el Back Office en dos pestañas, se sincronizan.
- **Motor de reglas** (`src/lib/demo/engine.ts`): funciones puras, separadas de la interfaz para migrarlas a un backend real.
  - **Reservar**: valida horario del estudio, 24 h de anticipación, duración del paquete + extras, intervalo entre sesiones y disponibilidad de espacios y fotógrafas. Si el pago se aprueba: bloquea el horario, crea la reservación y el proyecto, asocia al cliente (CRM), registra el anticipo, actualiza agenda e indicadores y calcula el saldo.
  - **Fotografías adicionales**: al elegir más de las incluidas se calcula el cargo; al pagarlo se actualizan la selección del proyecto y los ingresos.
  - **Cancelar**: aplica las reglas de devolución configurables (por defecto 100% con 14+ días, 50% con 7–13, 0% con menos de 7) y libera el horario. El Back Office puede autorizar un reembolso completo por excepción.
  - **Reprogramar**: desde el portal requiere 72 h de anticipación (configurable).
- **Pagos de prueba**: `•••• 4242` se aprueba y `•••• 0002` se rechaza. No existen campos para datos bancarios.
- **Restablecer**: menú `···` de la barra superior → *Restablecer demostración* (también en el Back Office). Los datos se regeneran solos si tienen más de 21 días, para que la agenda siempre luzca vigente.

### Guion sugerido para la reunión

1. `/presentacion`: recorrer los capítulos (→, ←, 1–0, F pantalla completa, H ocultar controles). Probar la mini reservación y la mini galería.
2. `/sitio`: portafolio por categoría, paquetes, disponibilidad. Enviar el formulario de contacto → aparece en el CRM.
3. `/portal` → *Entrar como Valeria Ortiz* → *Reservar*. Pagar primero con `•••• 0002` (rechazo) y luego con `•••• 4242`. Aceptar el contrato.
4. `/admin`: la sesión aparece en la agenda, el proyecto, el CRM y los indicadores.
5. `/galerias` → galería *Retrato editorial*: marcar favoritas, seleccionar más de 20, pagar adicionales y confirmar. En `/admin/proyectos` se ve la selección y en finanzas el ingreso.
6. En el portal, cancelar o reprogramar la sesión para mostrar la política de devolución.

## Qué editar

| Qué | Dónde |
| --- | --- |
| Paleta de marca | `src/app/globals.css` (variables `--st-*` en `:root`) |
| Inversión ($15,000 MXN + IVA × 6 meses), costos del cliente, roadmap, diagnóstico y supuestos del simulador | `src/config/commercial.ts` |
| Datos de la marca, categorías, servicios, paquetes, extras, productos, horario, espacios, equipo, anticipo y políticas | `src/config/studio.ts` |
| Fotografías | `src/config/media.ts` (archivos en `public/media/`) |
| Colores de gráficas | `src/config/chart.ts` |
| Datos ficticios (clientes, historial, prospectos) | `src/lib/demo/seed.ts`; si cambias la estructura, sube `DATA_VERSION` |

### Sustituir fotografías

Mientras no haya material autorizado, cada imagen es un **placeholder identificado** (composición abstracta con la paleta y la etiqueta “Placeholder”). Para usar una fotografía real, copia el archivo a `public/media/` y escribe su ruta en la entrada correspondiente de `src/config/media.ts` (`src: "/media/hero.jpg"`). No hay que tocar componentes. No uses fotografías de clientes sin su autorización.

## Estructura

```
src/
  app/                rutas: /, /presentacion, /sitio, /portal, /galerias, /admin/*
  components/
    proposal/         capítulos de la propuesta y modo presentación
    site/             sitio web y portafolio
    portal/           portal de clientes (reservación, sesión, pagos de prueba, contrato)
    gallery/          galerías privadas
    admin/            Back Office
    ui/               componentes base (estilo shadcn/ui)
    brand/, shell/, charts/
  config/             valores comerciales, catálogo, imágenes y colores
  lib/demo/           tipos, semilla, motor de reglas, selectores y store
tests/                pruebas del motor de reglas
```

## Hacia producción (fuera de este prototipo)

Base de datos y autenticación reales, pasarela de pagos, almacenamiento de originales y entregas, envío de correo/WhatsApp, roles de usuario, aviso de privacidad y contratos con validez legal. Infraestructura, almacenamiento, licencias y APIs se contratan a nombre de Stationary.
