# Dito

Dito es una app web open source de organización personal diseñada para adaptarse a ti. Sus funciones son totalmente personalizables y mejorables según tus necesidades. Es de uso libre para la comunidad y te permite conectar servicios de Google como Calendar para centralizar tu flujo de trabajo y maximizar tu productividad.

## Funcionalidades

- **Organización** — Gestión de tareas, mapa de actividad (heatmap) y vista de calendario.
- **Calendario de Google** — Conexión con Google Calendar para ver y crear eventos.
- **Recursos** — Acceso rápido a herramientas y enlaces útiles.
- **Finanzas** — Control de gastos, ingresos y presupuestos *(en construcción)*.

## Stack

- [Next.js](https://nextjs.org) 16
- [React](https://react.dev) 19
- [Tailwind CSS](https://tailwindcss.com) 4
- [Google Calendar API](https://developers.google.com/calendar)

## Requisitos previos

- [Node.js](https://nodejs.org) 18.18 o superior
- Un proyecto en [Google Cloud Console](https://console.cloud.google.com) con la API de Google Calendar habilitada

## Instalación

1. Clona el repositorio e instala las dependencias:

   ```bash
   npm install
   ```

2. Copia el archivo de variables de entorno:

   ```bash
   cp .env.example .env.local
   ```

3. Llena las variables de `.env.local` con tus datos (ver la siguiente sección).

## Configuración de Google Calendar

1. En [Google Cloud Console](https://console.cloud.google.com) crea un proyecto y habilita la API **Google Calendar API**.
2. Configura el **OAuth consent screen** (tipo *External*) y agrégate como usuario de prueba.
3. Crea credenciales **OAuth 2.0 Client ID** de tipo *Web application*.
4. Copia el `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET` en `.env.local`.
5. Genera el refresh token (solo hace falta una vez):

   ```bash
   node --env-file=.env.local scripts/google-auth.mjs
   ```

6. Completa las variables opcionales de personalización:
   - `USER_NAME` — tu nombre, se muestra en el saludo.
   - `CALENDAR_TIMEZONE` — zona horaria en formato IANA (ej: `America/Bogota`, `Europe/Madrid`).

## Desarrollo

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

Otros scripts:

```bash
npm run build   # compila la aplicación para producción
npm run start   # inicia el servidor de producción
npm run lint    # ejecuta el linter
```

## Estructura del proyecto

```
src/
├── app/              # Rutas y páginas (App Router)
│   ├── api/calendar/ # Endpoints de Google Calendar
│   ├── finanzas/     # Página de finanzas
│   └── organizacion/ # Página principal de organización
├── components/       # Componentes de UI
├── hooks/            # Hooks personalizados
└── lib/              # Integraciones (Google Calendar, tareas)
scripts/              # Utilidades (google-auth.mjs)
```

## Contribuir

Dito es de uso libre para la comunidad. Las contribuciones son bienvenidas: abre un issue o envía un pull request con tus mejoras.
