# SyncPassWeb

Aplicación web para gestionar proyectos comunitarios, eventos, inscripciones y asistencia. Utiliza React, TypeScript y Vite, con Amazon Cognito para autenticación y la misma API que SyncPass Android.

Frontend publicado: [syncpassweb.vercel.app](https://syncpassweb.vercel.app/).

## Funcionalidades

- Inicio y cierre de sesión con Cognito y código de autorización con PKCE.
- Dashboards separados para docente, estudiante/voluntario y participante.
- CRUD de proyectos y eventos mediante la API, con restricciones por rol y responsable.
- Inscripción y consulta de actividades personales.
- QR del participante y recepción de asistencia por cámara o imagen.
- Encuestas: respuesta con presencia confirmada, actualización y consulta por docente responsable o ADMIN.
- Diseño responsivo con Tailwind, formularios validados y mensajes de error.

El backend compartido se identifica como fs2-api y está desplegado en EC2 detrás de Nginx y API Gateway. No se ejecuta dentro de Vercel. Room y la cola offline pertenecen a Android; esta aplicación web no los implementa. La recepción web funciona sin GPS mediante una excepción de canal autorizada por el backend y registrada como ubicación no verificada; Android conserva su geocerca. La activación de esa excepción requiere configuración operativa en Cognito/EC2 y no se aplica desde este repositorio.

## Ejecutar localmente

Requiere Node.js 22.12 o superior, npm, conexión a internet y una cuenta de prueba en Cognito.

```powershell
npm ci
npm run dev
```

Abrir [http://localhost:5173/](http://localhost:5173/). El puerto está fijado: si está ocupado, identificar la instancia existente antes de iniciar otra.

Los valores públicos de API y Cognito tienen configuración predeterminada. Para personalizarlos, copiar `.env.example` a `.env.local` si no existe y editarlo. No introducir secretos en variables VITE_: se incorporan al cliente. Cognito debe autorizar el callback y logout del origen utilizado, y el backend debe estar disponible.

## Comprobaciones

```powershell
npm test
npm run test:browser
npm run test:coverage
npm run lint
npm run format:check
npm run build
npm run preview
```

El build comprueba TypeScript y genera `dist/`. Preview sirve esa compilación; su origen también debe estar autorizado en Cognito y CORS para probar autenticación/API.

## Documentación

Consultar el [índice actual de docs2](docs2/README.md) para las etapas de Wouter, Atomic Design, encuestas y recepción web. El [índice de docs](docs/README.md) conserva la documentación histórica del proyecto.

La etapa 4 añade [Browser Mode y reportes](docs2/TESTING_AND_LIMITATIONS.md), [vistas y backlog](docs2/VIEWS_AND_BACKLOG.md) y modelos C4 C1–C3 en [arquitectura](docs2/ARCHITECTURE.md). Para ejecutar Chromium, instalarlo antes con `npx playwright install chromium`. El prototipo Figma y el ensayo operativo contra EC2 se identifican como pendientes.

La documentación describe la entrega funcional. Utilizar datos ficticios o anonimizados en demostraciones, sin publicar tokens, contraseñas ni claves.
