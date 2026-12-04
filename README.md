# Fluxo — Bienestar financiero cotidiano (⁠◍⁠•⁠ᴗ⁠•⁠◍⁠)⁠✧

**Fluxo** es una aplicación web enfocada en reducir la ansiedad financiera diaria. En lugar de mostrar un saldo bancario total donde está todo mezclado, aparta automáticamente tus gastos fijos y metas de ahorro para responder una sola pregunta con claridad: **¿cuánto puedo gastar hoy sin comprometer mi mes?**

- **Demo en vivo:** [https://fluxo-zeta-pearl.vercel.app/](https://fluxo-zeta-pearl.vercel.app/)
- **Autora:** Vanesa Herbas Quispe

---

## El problema que resuelve 

Mirar el saldo total en una cuenta bancaria suele generar estrés y decisiones impulsivas, porque ese monto incluye dinero comprometido para alquiler, servicios o ahorros. Las herramientas financieras tradicionales exigen cargar planillas complejas cuando lo que las personas necesitan en su día a día es **tranquilidad mental y visibilidad inmediata**.

---

## Funcionalidades principales

- **Margen diario seguro:** Calcula en tiempo real cuánto podés gastar hoy dividiendo tu saldo libre real entre los días restantes hasta tu próximo cobro. Si un día gastás de más, el excedente se absorbe suavemente entre los días que quedan del período, sin bloqueos ni culpa.
- **Carga rápida en lenguaje natural:** Permite registrar movimientos cotidianos escribiendo frases simples (por ejemplo, `15mil café`) y recalcula el margen al instante.
- **Gestión de fijos y ahorros:** Apartado claro de compromisos mensuales y metas de ahorro para proteger el dinero que no debe tocarse.
- **Fluxy (acompañante visual):** Mascota interactiva que refleja el ritmo de gasto diario de manera amable y sin juicios.
- **Radar preventivo (GPS + OpenStreetMap):** Consulta comercios y shoppings reales alrededor de tu ubicación mediante Overpass API. Si permanecés en una zona comercial, Fluxy envía una pausa consciente adaptada a tu margen del día (*luz verde*, *pausa consciente* o *modo escudo*).
- **Respaldo local y tema dual:** Persistencia automática en `localStorage`, exportación/importación de respaldos en JSON y diseño Bento UI en modo claro y oscuro.

---

## Stack tecnológico

- **Frontend:** React + Vite
- **Estilos:** CSS modular (arquitectura Bento UI responsive, soporte móvil/desktop y tema claro/oscuro)
- **Iconografía:** Lucide React + mascota vectorial personalizada (`Fluxy`)
- **Geolocalización y datos reales:** API nativa `navigator.geolocation` + Overpass API (OpenStreetMap)
- **Despliegue:** Vercel

---

## Estructura del proyecto 

```text
src/
├── components/
│   ├── layout/        # Navegación inferior flotante (BottomNav)
│   ├── onboarding/    # Configuración inicial de saldo y fecha de cobro
│   ├── radar/         # Banner de alerta contextual y diálogo de Fluxy
│   └── Tabs/          # Vistas principales: Hoy, Fijos, Ahorros, Ajustes y FluxyBuddy
├── hooks/             # Lógica de Radar geolocalizado (useTemptationRadar)
├── styles/            # Hojas de estilo modulares (nav, onboarding, radar, cards, forms)
└── utils/             # Cálculo de margen diario, fechas y formato monetario (ARS)
