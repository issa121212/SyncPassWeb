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

La documentación principal adaptada a web está en `docs/`:

- [Alcance y requisitos](docs/01_SCOPE_AND_REQUIREMENTS.md).
- [Reglas de negocio](docs/02_BUSINESS_RULES.md).
- [Casos de uso y flujos](docs/03_USE_CASES_AND_FLOWS.md).
- [Arquitectura C4 C1–C3](docs/ARCHITECTURE.md).
- [Flujo de datos](docs/DATA_FLOW.md).
- [Base de datos y almacenamiento](docs/DATABASE.md).
- [Contratos y seguridad de la API](docs/API_ENDPOINTS.md).
- [Sistema de diseño y Atomic Design](docs/DESIGN_SYSTEM.md).

El [índice complementario de docs_2](docs_2/README.md) reúne tecnologías, IA, pruebas, vistas/backlog, ejecución/despliegue, Gitflow, Figma, caso, prompts y evidencias.

Para ejecutar Chromium, instalarlo antes con `npx playwright install chromium`; ver [Browser Mode y reportes](docs_2/TESTING_AND_LIMITATIONS.md). La [revisión ampliada](docs_2/WEB_REVIEW_2026-12-04.md) registra pruebas automatizadas y ensayo real de Preview, cámara y asistencia, con sus límites.

La [matriz de trazabilidad](docs_2/VIEWS_AND_BACKLOG.md#trazabilidad-de-cierre)
relaciona roles, rutas, código y evidencias. El [registro de cierre](docs_2/FINAL_VALIDATION.md)
distingue las comprobaciones nuevas de los ensayos pendientes. El [enlace único de Figma](https://www.figma.com/make/uPPTpKXtZsQYqNmkykbHjO/SyncPass-Mobile-Design-System) fue proporcionado por el equipo; las vistas se seleccionan dentro del archivo y se comparan con la matriz.

La documentación describe la entrega funcional y distingue el código implementado de lo publicado o ensayado en producción. Utilizar datos ficticios o anonimizados en demostraciones, sin publicar tokens, contraseñas ni claves.

## Estado de validación actual

123 pruebas locales y 9 Chromium aprobadas; cobertura de líneas 80,93 % y
ramas 81,03 %. Build, lint y formato correctos. El ensayo de Preview incluyó
login real, cámara física, confirmación de asistencia, reescaneo sin duplicados
y encuesta/actualización; el informe distingue observación directa de reporte del usuario.

La Preview develop (`c81f754`) y producción main (`7d62391`) eran distintas al
revisarlas. Esta documentación y las pruebas nuevas se integran primero en
develop mediante PR; no constituyen una publicación automática en producción.
