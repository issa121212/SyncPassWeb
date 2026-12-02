# Arquitectura

## Navegación

`App` es la única composición de rutas. Wouter selecciona las rutas públicas (`/` y `/auth/callback`) y privadas bajo `/app`. `RequireAuth` valida la sesión antes de montar `DashboardLayout`, providers de identidad o páginas de negocio. La ruta de módulo usa el parámetro `:module`; una ruta desconocida vuelve a un destino seguro.

Las páginas en `pages/` son vistas enrutadas. `components/templates/DashboardLayout.tsx` comparte el marco autenticado. `components/` se organiza en atoms, molecules, organisms y templates desde la etapa 2. `/app/encuestas` se carga de forma diferida como las demás páginas de negocio.

## Límites de código

- `auth/`: OIDC, identidad, expiración, retorno seguro y cierre de sesión.
- `providers/`: recursos compartidos de sesión e identidad, incluido el cliente de caché aislado por usuario.
- `hooks/`: coordinación reutilizable entre vistas, React Query y servicios.
- `clients/`: cliente HTTP centralizado, autenticado y reutilizable, y cliente de encuestas con contratos validados.
- `services/`: contratos de comunicación de dominio y validación de respuestas.
- `types/`: modelos, esquemas de validación y transformación de formularios hacia contratos HTTP.
- `config/`: URLs públicas y navegación declarativa.
- `utils/`: funciones puras cuando aparezcan necesidades transversales; no se crean módulos vacíos.

Los formularios conservan estado local. Las funciones `*Payload` de `types/` separan el estado de formulario de la carga enviada por HTTP.

## Encuestas

`types/encuesta.ts` define Request/Response, validaciones y funciones puras de capacidades. `clients/surveys.ts` conoce los endpoints y decodifica respuestas; reutiliza fetch a través del cliente HTTP existente. `hooks/useSurveys.ts` coordina consultas, mutaciones e invalidaciones con React Query. Los organismos representan el formulario, la asistencia personal y el listado. SurveysPage compone esas piezas y filtra eventos autorizados sin sustituir la validación del servidor.

No se implementa MVVM móvil en React ni se agregan capas vacías. Los contextos y providers existentes conservan identidad y caché por usuario.

## Recepción de asistencia

`AttendancePage` resuelve permisos y responsables; `AttendanceConsole` compone la lectura de QR, la confirmación y la lista de asistentes. El servicio `services/attendance.ts` valida las respuestas con Zod; `hooks/useAttendance.ts` coordina consultas, mutación e invalidación. `QrInput` y `services/qrReader.ts` aíslan cámara e imagen, con importación dinámica.

La política geográfica y la excepción de canal pertenecen al backend. El frontend no decide ubicación ni envía coordenadas: solo envía el QR, el UUID de operación y la marca temporal. El canal se identifica en el servidor por el `client_id` del access token verificado; la web no puede simular esa decisión con cabeceras o campos del cuerpo.

## Rendimiento y recursos

Se midió el build de producción antes de optimizar. Las páginas se cargan de forma diferida (`lazy`/`Suspense`), el lector QR (`@zxing/browser`) se importa solo al usarlo y la caché de React Query se comparte por sujeto autenticado con `staleTime`. `IdentityProvider` memoiza el valor de identidad para no invalidar consumidores por cambios ajenos.

No se agregaron `memo`, `useMemo` ni `useCallback` sin una medición que lo justifique, ni paginación donde la lista no lo requiere. Los efectos de cámara tienen limpieza explícita. La etapa 4 añade Browser Mode y los siguientes modelos C4.

## C1 — Contexto de SyncPassWeb

El sistema de interés es SyncPassWeb. Los usuarios acceden desde un navegador; Cognito ofrece identidad y la API compartida resuelve reglas y persistencia. Android consume esa misma API, pero no forma parte del frontend web.

```mermaid
flowchart LR
  P["Participante"] -->|"Inscribirse, QR y encuesta"| W["SyncPassWeb\nSistema web"]
  D["Docente responsable / ADMIN"] -->|"Gestionar y consultar"| W
  R["Estudiante / recepción"] -->|"Recibir participantes"| W
  W -->|"Inicio y cierre de sesión OIDC"| C["Amazon Cognito\nIdentidad externa"]
  W -->|"API HTTPS con access token"| A["SyncPass API\nBackend compartido"]
  M["SyncPass Android\nOtro cliente"] -->|"API HTTPS con access token"| A
```

Las capacidades se acumulan en cuentas multirrol. El sistema web anticipa permisos para orientar al usuario; la API los comprueba de nuevo. Cognito no está colocado entre cada petición y el servidor como un proxy.

## C2 — Contenedores y flujo de datos

Se distinguen aplicaciones ejecutables, almacenamiento y servicios de infraestructura. Vercel entrega los archivos del frontend; React se ejecuta en el navegador. Nginx y Spring Boot son procesos diferentes dentro de EC2. PostgreSQL es la persistencia compartida, no Supabase ni una base de datos del navegador.

```mermaid
flowchart LR
  subgraph CLIENTES["Clientes"]
    B["Navegador\nSPA React + TypeScript"]
    M["App Android\nKotlin + Compose"]
  end
  V["Vercel\nArchivos estáticos Vite"] -->|"HTML, JS y CSS"| B
  B -->|"Authorization Code + PKCE"| C["Cognito\nAutorización y tokens"]
  M -->|"Autenticación OIDC"| C
  B -->|"HTTPS + Bearer"| G["API Gateway\nEntrada pública de la API"]
  M -->|"HTTPS + Bearer"| G
  subgraph EC2["Instancia EC2"]
    N["Nginx\nProxy inverso HTTPS"] -->|"HTTP local 127.0.0.1:8080"| S["Spring Boot\nReglas, seguridad y REST"]
    S -->|"JPA / JDBC"| DB[("PostgreSQL\nDatos compartidos")]
  end
  G -->|"HTTPS hacia la integración"| N
  S -.->|"Claves JWKS para verificar JWT"| C
```

1. El navegador descarga la SPA e inicia sesión con Cognito mediante código y PKCE.
2. Usa el access token para llamar a la API por API Gateway y Nginx.
3. Spring Security valida el JWT, su emisor, uso y cliente autorizado; los servicios comprueban permisos, propiedad y reglas.
4. Los repositories acceden a PostgreSQL y se devuelve JSON al cliente.

La consulta de claves JWKS puede usar caché; no implica un login nuevo por cada petición. No se afirma que API Gateway tenga un autorizador adicional configurado. CORS permite orígenes del navegador; no sustituye autenticación ni permisos.

Este modelo describe la arquitectura documentada y configurada en los repositorios. La etapa 4 no inspecciona ni modifica el despliegue vivo de EC2, sus certificados o la integración de API Gateway.

## C3 — Componentes internos del frontend

El contenedor ampliado es la SPA React. Esta vista representa sus responsabilidades y dependencias; no aplica el MVVM de Android a React.

```mermaid
flowchart TD
  APP["App + Wouter\nRutas y carga diferida"] --> AUTH["AuthBoundary / RequireAuth\nSesión vigente"]
  AUTH --> ID["IdentityProvider + Context\nIdentidad y capacidades"]
  AUTH --> QP["QueryProvider\nCaché por sujeto autenticado"]
  AUTH --> T["Templates\nDashboardLayout / AppErrorBoundary"]
  T --> P["Pages\nComposición de vistas"]
  P --> O["Organisms\nFormularios, tarjetas y listados"]
  O --> UI["Molecules / Atoms\nDiálogos, campos, botones y carga"]
  P --> H["Hooks\nConsultas, mutaciones e invalidaciones"]
  O --> H
  ID -.->|"Roles y usuario"| P
  H --> QP
  H --> AD["Services y clients de dominio\nContratos de eventos, proyectos, recepción y encuestas"]
  AD --> TY["Types + Zod\nRequest, Response y reglas puras"]
  AD --> HTTP["clients/http\nfetch, Bearer, timeout y errores"]
  HTTP --> API["API compartida\nFuera del frontend"]
```

La ubicación física no se decide en un componente visual. Los clientes conocen HTTP y validan datos externos; los hooks coordinan el ciclo de consultas; los componentes muestran estados y conservan el borrador. La autorización definitiva sigue fuera de la SPA, en la API.

No existe Room, JPA, una base local de negocio ni cola offline en este contenedor. La sesión OIDC utiliza sessionStorage y React Query conserva su caché en memoria. Los tests Browser Mode montan estas piezas en Chromium con identidad y respuestas de API controladas, no con credenciales reales.

## Relación con código y evidencia

- Rutas: `src/App.tsx`; protección y contextos: `src/auth/` y `src/providers/`.
- Capas visuales: `src/components/atoms`, `molecules`, `organisms`, `templates` y `src/pages`.
- Comunicación: `src/hooks`, `src/services`, `src/clients` y `src/types`.
- Backend de referencia: repositorio SyncPass, carpeta `Backend/`; no se copia aquí su implementación.
- Evidencia y límites: [pruebas](../docs_2/TESTING_AND_LIMITATIONS.md) y [vistas/backlog](../docs_2/VIEWS_AND_BACKLOG.md).

## Mapa de archivos y responsabilidades

| Ruta            | Responsabilidad                                                          |
| --------------- | ------------------------------------------------------------------------ |
| src/main.tsx    | StrictMode, AppErrorBoundary y AuthProvider; monta App sin BrowserRouter |
| src/App.tsx     | Wouter, rutas públicas/privadas y lazy/Suspense                          |
| src/auth/       | OIDC, identidad, expiración, roles, retorno seguro y logout              |
| src/pages/      | Dashboards y composición de páginas de negocio                           |
| src/components/ | Atoms, molecules, organisms y templates reutilizables                    |
| src/providers/  | QueryClient y límite de caché por cuenta                                 |
| src/hooks/      | Coordinación de consultas, mutaciones y navegación                       |
| src/clients/    | Fetch autenticado y cliente de encuestas                                 |
| src/services/   | Adaptadores de proyectos/eventos/recepción y lector QR                   |
| src/types/      | Request/Response, esquemas Zod y transformación de formularios           |
| src/config/     | URLs públicas y navegación por capacidades                               |
| src/index.css   | Tokens Tailwind, foco y movimiento reducido                              |

## Organización del backend compartido

La implementación oficial está en Backend/ del repositorio SyncPass; fs2-api es su nombre funcional. Es un monolito Spring Boot por capas, no un servidor embebido en Vercel. controller recibe HTTP; dto define contratos; service contiene casos de uso y transacciones; repository accede mediante JPA; model define entidades; domain expresa errores de negocio; mapper convierte datos sin consultas; exception traduce errores a HTTP; security/config verifica JWT y configura CORS/OpenAPI; integration conecta con Cognito.

EventoService concentra CRUD/catálogo; InscripcionService maneja inscripción; AsistenciaService maneja recepción; EventoConsultaService compone proyecciones; EncuestaService gestiona encuestas. Swagger/OpenAPI pertenece al backend. Esta descripción no afirma que el JAR de EC2 ya corresponda a la última revisión de GitHub.
