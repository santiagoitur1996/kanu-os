> **Nota:** este repositorio también contiene **Stationary Studio OS** en la carpeta [`stationary/`](stationary/README.md), una aplicación independiente (en Vercel, usa `stationary` como *Root Directory*).

# Kanu OS · Propuesta interactiva para Kanu Center

Aplicación web que combina, en una sola URL:

1. **Propuesta comercial** (`/`): situación actual, ecosistema interactivo, antes y después, recorrido de las familias, beneficios, roadmap, inversión y simulador de ROI.
2. **Modo presentación** (`/presentacion`): capítulos a pantalla completa para reuniones.
3. **Nueva página web** (`/sitio`): propuesta visual del sitio de Kanu, con reservación de clase muestra.
4. **Portal de padres** (`/portal`): experiencia mobile-first para reservar, pagar, cancelar y reprogramar.
5. **Back Office** (`/admin`): dashboard, calendario, alumnos, finanzas, CRM y automatizaciones.

> Prototipo conceptual. Datos, precios, programas y métricas son ficticios. No procesa pagos reales, no envía mensajes y no guarda datos personales.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript estricto · Tailwind CSS 4 · componentes estilo shadcn/ui sobre Radix · Lucide · Recharts · Motion · LocalStorage.

## Ejecutar en local

Requiere Node.js 20.9 o superior.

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

`test:engine` ejecuta las pruebas del motor de reglas (cupos, duplicados, créditos, cancelaciones, lista de espera, reprogramación, pagos rechazados y clase muestra).

## Desplegar en Vercel

1. Sube el proyecto a un repositorio de GitHub.
2. En Vercel: **Add New → Project**, importa el repositorio. Vercel detecta Next.js automáticamente; no se necesitan variables de entorno.
3. Despliega y comparte la URL.

Con la CLI: `npx vercel` y luego `npx vercel --prod`.

Las páginas se generan como estáticas; todo el estado de la demo vive en el navegador de cada persona.

## Cómo funciona la demo

- **Estado compartido.** Portal, sitio web y Back Office leen y escriben el mismo estado (`src/lib/demo/store.ts`), persistido en `localStorage`. Si abres el portal y el Back Office en dos pestañas, los cambios se sincronizan entre ellas.
- **Motor de reglas** (`src/lib/demo/engine.ts`): funciones puras que aplican las reglas a cada acción: validan edad, cupo, duplicados y choques de horario; descuentan o devuelven créditos; registran pagos y reembolsos; avisan a la lista de espera; generan notificaciones y mensajes simulados.
- **Política de cancelación**: con 12 horas o más de anticipación se devuelve el crédito o se reembolsa el pago; con menos, se marca como cancelación tardía. Recepción puede cancelar "sin cargo" como excepción.
- **Pagos**: solo existen tarjetas de prueba (`•••• 4242` aprobada, `•••• 0002` rechazada). No hay campos para datos bancarios.
- **Restablecer**: menú `···` de la barra superior → *Restablecer datos de demo* (también en la barra lateral del Back Office). Los datos se regeneran automáticamente si tienen más de 30 días, y el calendario se extiende solo para que siempre haya clases próximas.

### Escenarios sugeridos para la reunión

1. Portal → *Entrar* → reservar con crédito y ver cómo baja el saldo.
2. Pagar una clase con la tarjeta `•••• 0002` para mostrar un rechazo.
3. Unirse a la lista de espera de una clase llena.
4. Abrir el Back Office: la reservación aparece en el calendario (etiqueta *Nueva*), en el expediente del alumno, en finanzas y en la bandeja de automatizaciones.
5. Sitio web → *Reservar clase muestra*: crea el prospecto en el CRM y el cobro pendiente en finanzas.

### Modo presentación

`/presentacion` (o el botón *Modo presentación*). Teclas: `→`/`Espacio` siguiente, `←` anterior, `1–9` ir a capítulo, `Inicio`/`Fin`, `F` pantalla completa, `H` ocultar controles, `?` ayuda. El capítulo actual queda en la URL (`#3`).

## Qué editar

| Qué | Dónde |
| --- | --- |
| Colores de marca | `src/app/globals.css` (variables `--kanu-*` en `:root`) |
| Inversión, roadmap y supuestos del ROI | `src/config/commercial.ts` |
| Programas, paquetes, precios, horarios, instructoras y política de cancelación | `src/config/demo.ts` |
| Fotografías reales | `src/config/media.ts` (coloca los archivos en `public/media/`) |
| Datos ficticios (familias, historial, prospectos) | `src/lib/demo/seed.ts`; si cambias la estructura, sube `DATA_VERSION` |

Mientras no haya fotografías autorizadas de Kanu, el sitio muestra ilustraciones identificadas como "Espacio para fotografía real de Kanu", para no presentar imágenes genéricas como si fueran las instalaciones.

## Estructura

```
src/
  app/                 rutas: /, /presentacion, /sitio, /portal, /admin/*
  components/
    proposal/          secciones de la propuesta y modo presentación
    site/              nueva página web y reservación de clase muestra
    portal/            portal de padres (pantallas, hojas, pagos de prueba)
    admin/             Back Office
    ui/                componentes base (estilo shadcn/ui)
    shell/, brand/, charts/
  config/              valores comerciales y catálogo de la demo
  lib/demo/            tipos, semilla, motor de reglas, selectores y store
tests/                 pruebas del motor de reglas
reference/             HTML original usado como referencia
```

## Siguientes pasos hacia producción (fuera de este prototipo)

Base de datos y autenticación reales, pasarela de pagos, envío de WhatsApp/correo, roles de usuario y aviso de privacidad. El motor de reglas está separado de la interfaz para facilitar esa migración.
