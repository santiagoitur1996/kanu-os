# Iturbide Herrera Studio · Digital Commerce & Studio OS

Demostración comercial interactiva para proponer a **Iturbide Herrera Studio** una infraestructura digital propia: venta directa, internacionalización, control de producción artesanal y canal mayorista.

> **No es un sistema productivo.** Pedidos, pagos, clientes, distribuidores, inventarios y métricas son ficticios. No se procesan pagos reales, no se conectan bases de datos ni servicios con credenciales, y no se guardan datos personales: todo vive en el navegador (LocalStorage).

## Seis experiencias conectadas

| Ruta | Experiencia | Idioma |
| --- | --- | --- |
| `/` | **Propuesta comercial** (13 capítulos con navegación y progreso) | ES |
| `/presentation` | **Modo presentación**: capítulos a pantalla completa, teclado (← → F ?), menú de demos | ES |
| `/shop/*` | **E-commerce premium**: Home, Shop, Collections, Bespoke Art, Our Story, Trade Program, Stockists, Journal, Contact, My Orders, Checkout | EN / ES |
| `/designer` | **Bespoke Designer**: configurador SVG con precio, ficha de producción y diseños guardados | EN / ES |
| `/account` | **Client Portal**: seguimiento, aprobación de diseño, pagos, comprobantes, mensajes, rastreo y entrega | EN / ES |
| `/studio/*` | **Studio Back Office**: Dashboard, Pedidos, Producción (Kanban), Inventario, Catálogo, CRM, Distribuidores, Finanzas, Logística | ES |
| `/trade` | **Trade Portal** (IH Studio Trade Program): catálogo mayorista, mínimos, volumen, cotizaciones, consignación, liquidaciones y reportes | EN / ES |

La barra oscura superior permite cambiar entre experiencias, abrir el modo presentación, ver el aviso de demostración y **reiniciar la demo**.

## Recorrido sugerido para la reunión

1. **Propuesta** → capítulo *Ecosistema* y *Personalización*.
2. **Bespoke Designer** → diseña una pieza con nombre y dedicatoria → *Commission this piece*.
3. **Checkout** → código `BESPOKE15`, moneda MXN, anticipo 50 %.
4. **Studio → Producción** → avanza la ficha a *Diseño* y *Aprobación* (intenta avanzar sin aprobación: el sistema lo bloquea).
5. **Client Portal** → aprueba el diseño y paga el saldo.
6. **Producción → Logística** → empaque, genera guía (no permite enviar con saldo pendiente).
7. **Client Portal** → ve la guía y confirma la entrega.
8. **Trade Portal** → pedido mayorista (valida mínimos) → aparece en Producción y Finanzas (cuenta por cobrar).
9. **Finanzas** → contribución marginal vs. utilidad neta, calculadora por obra y simulador.

## Estado compartido y reglas de negocio

- `src/lib/demo/types.ts` — modelo de datos único.
- `src/lib/demo/engine.ts` — funciones puras que aplican las reglas. Al comprar una obra: crea el pedido, registra pagos simulados, genera fichas de producción, reserva materiales, descuenta piezas terminadas, emite tarjetas de regalo y actualiza bitácora, CRM y portal.
  - Idempotencia en checkout y pedidos (sin duplicados).
  - Sin inventarios negativos (piezas terminadas, materiales, consignación, tarjetas de regalo).
  - Materiales: se reservan al crear la ficha y se consumen por etapa (papel/acuarela en elaboración, marcos en enmarcado, empaques en empaque). Las compras se asignan a faltantes.
  - No se avanza de *Aprobación* sin aprobación de la clienta; no se envía con saldo pendiente (salvo crédito B2B) ni con piezas del pedido en taller.
  - Cambios de etapa del Back Office se reflejan de inmediato en el portal de clientes y en el Trade Portal.
- `src/lib/demo/selectors.ts` — estatus, saldos, KPIs y finanzas se **calculan**, no se duplican.
- `src/lib/demo/store.ts` — persistencia en LocalStorage y sincronización entre pestañas.
- `src/lib/demo/seed.ts` — datos ficticios centralizados; el historial se genera con el mismo motor para que sea coherente.
- `src/lib/demo/art.ts` — paletas, marcos, tamaños, reglas de precio y lista de materiales del Bespoke Designer.
- `src/lib/demo/commerce.ts` — países, envíos por zona, promociones, tarjetas de regalo y totales del carrito.
- `src/lib/sim.ts` — simulador de crecimiento y calculadora de rentabilidad por obra.

## Precios y supuestos

- **Catálogo**: precios marcados como *referencia Etsy* están dentro del rango publicado (≈ $70–120 USD) y **deben validarse pieza por pieza**. Los títulos de piezas están inspirados en las categorías de la marca; no son listados reales.
- **Hipotético**: tamaños adicionales, obra personalizada, mayoreo, envíos, promociones, tipo de cambio (configurable en Finanzas → Supuestos), comisiones y todos los escenarios del simulador.
- **Casa Amariz** aparece solo como presencia comercial anunciada (Stockists); no se modelan sus condiciones ni se usa su identidad visual.
- **Planes**: Digital Essentials $7,500 · Commerce & Studio $12,500 · International Growth $15,000 MXN mensuales + IVA. Infraestructura, licencias, almacenamiento, APIs y costos transaccionales por cuenta del cliente. Alcances y tiempos por validar.

## Imágenes

El repositorio no contiene fotografías del estudio. Todas las imágenes son **placeholders identificados** (“Imagen provisional”). Para sustituirlas:

1. Copia la fotografía autorizada en `public/media/` (por ejemplo `public/media/dimensional-01.jpg`).
2. En `src/config/media.ts` asigna `src: "/media/dimensional-01.jpg"` a la clave correspondiente.

Las composiciones del Bespoke Designer son representaciones conceptuales generadas en SVG y se rotulan como tales; nunca se presentan como obras del estudio.

## Stack

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript estricto · Tailwind CSS 4 · componentes estilo shadcn/ui sobre Radix · Lucide · Recharts · Motion · LocalStorage · SVG.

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

`test:engine` valida la semilla y el flujo completo: personalizar → comprar → producir → aprobar → enviar → entregar; idempotencia; inventarios no negativos; mínimos mayoristas.

## Desplegar en Vercel

1. Sube el repositorio a GitHub.
2. En Vercel: **Add New → Project** e importa el repositorio. Vercel detecta Next.js; no se requieren variables de entorno.
3. Despliega y comparte la URL.

Con la CLI:

```bash
npx vercel
```

```bash
npx vercel --prod
```

Todas las rutas se generan como estáticas; el estado de la demo vive en el navegador de cada persona. Para empezar de cero usa **Reiniciar** en la barra superior.
