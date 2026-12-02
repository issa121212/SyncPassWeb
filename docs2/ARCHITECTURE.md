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

No se agregaron `memo`, `useMemo` ni `useCallback` sin una medición que lo justifique, ni paginación donde la lista no lo requiere. Los efectos de cámara tienen limpieza explícita. La cobertura de navegador real y los diagramas finales se completan en la etapa 4.
