# EmprendeX — POS y caja para bodegas

Aplicación web **mobile-first** para dueños y cajeros de bodegas de barrio en Perú. Permite registrar ventas en segundos, cobrar con Yape o Plin mediante lectura de comprobantes, controlar los movimientos del día y cerrar la caja con un cuadre automático.

Interfaz en español, montos en soles (S/) y diseño de alto contraste pensado para usarse en un celular Android sobre el mostrador.

---

## Demo

| Dato | Valor |
| --- | --- |
| PIN de acceso | `1234` |
| Perfiles | Dueño / Cajero |
| Moneda | Soles peruanos (S/) |

> El acceso rápido del login permite entrar con el PIN `1234` sin digitar los cuatro dígitos.

---

## Funcionalidades

### Acceso y apertura de caja
- Login con PIN de 4 dígitos y teclado numérico.
- Selector de perfil **Dueño / Cajero**.
- Indicador y alternancia de estado **En línea / Modo offline**.
- Onboarding de primer uso: nombre de la bodega, productos frecuentes y **saldo inicial en efectivo**.

### Vender (POS de mostrador)
- Teclado gigante, montos rápidos y registro en pocos toques.
- Productos frecuentes en chips y selección de producto + cantidad.
- Métodos de pago: **Efectivo, Yape, Plin y Otros**.
- Registro de gastos de **Caja Chica**.
- Tutorial interactivo de 3 pasos.

### Escáner de comprobantes (Yape / Plin)
- Visor de cámara con guía *"Acerca el celular a 15 cm"*, linterna y animación de lectura.
- Extracción de monto, billetera y código de operación.
- Edición del monto antes de confirmar.
- Validación antifraude de **comprobantes duplicados**.
- Sonido de caja al guardar y aviso de privacidad: procesamiento efímero en RAM, sin guardar la foto.

### Movimientos
- Total vendido del día y número de operaciones.
- Desglose por **Efectivo, Yape, Plin y Otros**.
- Ganancia estimada, gastos de caja chica y margen estimado.
- Gráfico de ventas por hora y **Top de productos más vendidos**.
- Listado de transacciones con opción de anular.

### Cuadre de caja
- Fórmula: `Saldo inicial + Ventas en efectivo − Gastos de caja chica = Efectivo esperado`.
- Margen de tolerancia configurable.
- Estados: **CUADRADO**, **EN TOLERANCIA**, **SOBRANTE** y **FALTANTE**.
- Recomendaciones para revisar descuadres y guardado del cuadre del turno.

### Más (reportes y gestión)
- Reporte diario listo para compartir por **WhatsApp**.
- Exportación del historial a **CSV** y del perfil financiero a **JSON**.
- **Semáforo de crédito** con consentimiento del usuario.
- Catálogo CRUD: nombre, categoría, precio, costo y stock.
- Panel B2B de gremio y acceso al tutorial.

---

## Stack

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS 4** (`@tailwindcss/vite`)
- **Motion** para animaciones
- **Lucide React** para iconografía
- **localStorage** como persistencia del estado (sin backend)
- Google Fonts + Material Symbols

---

## Requisitos

- **Node.js 20.19+** (o 22.12+)
- npm

## Instalación y uso

```bash
npm install
npm run dev
```

La app queda disponible en `http://localhost:3000`.

### Scripts disponibles

| Script | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo en el puerto 3000 |
| `npm run build` | Compila la versión de producción en `dist/` |
| `npm run preview` | Previsualiza la build de producción |
| `npm run lint` | Verificación de tipos con TypeScript (`tsc --noEmit`) |
| `npm run clean` | Elimina `dist/` y `server.js` |

---

## Estructura del proyecto

```text
Formacion-Emprendex/
├── design/                     # Maquetas HTML de referencia (Google Stitch)
├── src/
│   ├── components/
│   │   └── ShellLayout.tsx     # Layout, navegación y cabecera
│   ├── screens/
│   │   ├── LoginScreen.tsx     # Acceso, PIN y onboarding
│   │   ├── PosVenderScreen.tsx # POS de mostrador
│   │   ├── OcrScannerScreen.tsx# Escáner Yape / Plin
│   │   ├── MovimientosScreen.tsx
│   │   ├── CuadreCajaScreen.tsx
│   │   └── MasReportesScreen.tsx
│   ├── store/
│   │   └── useEmprendeStore.ts # Estado, persistencia y métricas
│   ├── utils/
│   │   └── format.ts           # Formato de moneda y textos
│   ├── App.tsx                 # Enrutado por estado
│   ├── types.ts                # Tipos del dominio
│   ├── index.css               # Tokens de diseño y Tailwind
│   └── main.tsx                # Punto de entrada
├── index.html
├── metadata.json
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Arquitectura y datos

- El estado global vive en `src/store/useEmprendeStore.ts` y se expone mediante el hook `useEmprendeStore`.
- La navegación es por estado (`screen`), sin router: `login`, `vender`, `movimientos`, `cuadre`, `mas` y `ocr`.
- Las métricas del día se derivan con `useMemo` a partir de las transacciones y el saldo inicial.
- El estado se persiste automáticamente en `localStorage` con la clave `emprendex_app_state_v1`.
- Al iniciar sin sesión, la app siempre muestra el login.
- El catálogo, las transacciones y los productos frecuentes parten de datos de ejemplo realistas de una bodega.

---

## Despliegue en Vercel

1. Importa el repositorio en Vercel.
2. Framework preset: **Vite**.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. No se requieren variables de entorno para el funcionamiento actual.

El archivo `.env.example` se conserva como referencia de configuración opcional.

---

## Alcance actual

- Aplicación 100% frontend: no requiere API ni base de datos para funcionar.
- La lectura OCR está implementada como flujo local de demostración; la integración con cámara real y Tesseract.js queda como siguiente paso.
- Los datos de negocio, transacciones y reportes son de ejemplo y se reinician al limpiar el almacenamiento del navegador.

---

## Equipo

Proyecto académico del **Grupo 5 — EmprendeX S.A.C.**, Facultad de Ingeniería de Sistemas e Informática (FISI), Universidad Nacional Mayor de San Marcos (UNMSM).

- Luis Rodrigo Guevara Chavez
- Joseph Leonel Castillejo Huancas
- Joshua Nicolas Chavez Cerna
- Harian Aaron Bejar Mallma
- Ivan Joaquin Nuñez Cardenas

---

© EmprendeX S.A.C. — Uso académico.
