# Tecnologías, librerías y conceptos de SyncPassWeb

Versión declarada: `1.0.1`. Node requerido: `>=22.12.0`. Rangos de package.json y versiones resueltas de package-lock.json; npm ci reproduce el lockfile. La versión declarada no confirma la revisión desplegada.

## Dependencias de la aplicación

| Dependencia           | Rango    | Resuelta | Función y motivo                                          |
| --------------------- | -------- | -------- | --------------------------------------------------------- |
| @hookform/resolvers   | ^6.0.2   | 6.0.2    | Conecta React Hook Form con esquemas Zod.                 |
| @tanstack/react-query | ^5.105.0 | 5.105.0  | Consultas, mutaciones, caché y refresco de datos remotos. |
| @zxing/browser        | ^0.2.1   | 0.2.1    | Lee QR de cámara o imagen; carga diferida.                |
| oidc-client-ts        | ^3.5.0   | 3.5.0    | Protocolo OIDC, tokens y Authorization Code con PKCE.     |
| qrcode.react          | ^4.2.0   | 4.2.0    | Dibuja el QR personal en la interfaz.                     |
| react                 | ^19.3.1  | 19.3.1   | Componentes, composición y hooks.                         |
| react-dom             | ^19.3.1  | 19.3.1   | Monta y renderiza componentes en el DOM.                  |
| react-hook-form       | ^7.91.0  | 7.91.0   | Estado y validación de formularios de proyectos/eventos.  |
| react-oidc-context    | ^3.3.1   | 3.3.1    | AuthProvider y useAuth para compartir sesión.             |
| wouter                | ^3.13.0  | 3.13.0   | Rutas SPA, enlaces y redirecciones.                       |
| zod                   | ^4.6.7   | 4.6.7    | Valida Request/Response y permite inferir tipos.          |

## Herramientas de desarrollo y pruebas

| Dependencia                 | Rango    | Resuelta | Función y motivo                                                 |
| --------------------------- | -------- | -------- | ---------------------------------------------------------------- |
| @tailwindcss/vite           | ^4.3.3   | 4.3.3    | Integra la compilación de Tailwind en Vite.                      |
| @testing-library/react      | ^16.3.3  | 16.3.3   | Renderiza componentes en pruebas Node/jsdom.                     |
| @testing-library/user-event | ^14.6.8  | 14.6.8   | Interacciones simuladas de las pruebas jsdom.                    |
| @types/node                 | ^24.19.2 | 24.19.2  | Tipos de Node para configuración y herramientas.                 |
| @types/react                | ^19.3.0  | 19.3.0   | Tipos de componentes, props y hooks.                             |
| @types/react-dom            | ^19.3.0  | 19.3.0   | Tipos de la integración React/DOM.                               |
| @vitejs/plugin-react        | ^6.1.2   | 6.1.2    | Transformación JSX y soporte de React en Vite.                   |
| @vitest/browser-playwright  | ^5.0.5   | 5.0.5    | Proveedor que ejecuta Browser Mode en Chromium.                  |
| @vitest/coverage-v8         | ^5.0.5   | 5.0.5    | Mide cobertura de las pruebas Node/jsdom con V8.                 |
| @vitest/ui                  | ^5.0.5   | 5.0.5    | Visor interactivo e informe HTML de pruebas.                     |
| jsdom                       | ^30.1.3  | 30.1.3   | DOM simulado para las pruebas de componentes existentes.         |
| oxlint                      | ^1.89.0  | 1.90.0   | Análisis estático; advertencias hacen fallar el comando de lint. |
| playwright                  | ^1.65.2  | 1.65.2   | Automatiza el navegador real de Browser Mode.                    |
| prettier                    | ^3.9.10  | 3.9.10   | Formato uniforme de fuentes y documentación.                     |
| prettier-plugin-tailwindcss | ^0.8.1   | 0.8.1    | Ordena clases Tailwind al formatear.                             |
| tailwindcss                 | ^4.3.3   | 4.3.3    | Estilos utilitarios y tokens visuales compilados.                |
| typescript                  | ~7.0.2   | 7.0.2    | Tipos estáticos y comprobación del build.                        |
| vite                        | ^8.3.5   | 8.3.5    | Servidor local, transformación y build estático.                 |
| vitest                      | ^5.0.5   | 5.0.5    | Ejecución y aserciones de pruebas.                               |
| vitest-browser-react        | ^2.3.0   | 2.3.0    | Renderizado React y locators para Browser Mode.                  |

Tailwind genera CSS durante desarrollo/build. Las dependencias del runner y la cobertura no se importan en la aplicación de producción. El build mantiene páginas y lector QR diferidos; sus tamaños no son un benchmark de usuarios concurrentes.

## Conceptos TypeScript usados

- **Inferencia de tipos desde Zod**: esquemas como `scanSchema`, `attendanceSchema` o `eventSchema` definen el tipo con `z.infer` para validar datos externos antes de usarlos.
- **Parseo seguro**: `safeParse` devuelve éxito/error sin lanzar; los servicios convierten un contrato inválido en un error controlado.
- **Tipos derivados del dominio**: `Asistente`, `Escaneo`, `Evento` y los payloads de formulario se separan de la respuesta HTTP cruda.
- **Uniones literales**: el estado del evento (`PROGRAMADO`, `EN_CURSO`, `FINALIZADO`, `CANCELADO`) y los roles se modelan con conjuntos de literales, no con cadenas libres.
- **Importaciones solo de tipo**: `import type` evita arrastrar código al bundle cuando solo se necesita el tipo.

## Conceptos React usados

- **Componentes de función y hooks**: `useState`, `useRef`, `useEffect`, `useMemo` donde existe una razón medida.
- **Context**: `IdentityContext` comparte identidad y roles; su valor se memoiza para no invalidar consumidores por cambios no relacionados.
- **Carga diferida**: `App.tsx` usa `lazy`/`Suspense` por página y `qrReader` se importa dinámicamente solo al abrir la cámara o leer una imagen.
- **React Query**: consultas con `staleTime`, mutaciones sin reintento automático, actualización de caché e invalidación de `attendance` y `events`.
- **Limpieza de efectos**: el lector de cámara usa `AbortController` y detiene las pistas del `MediaStream` al desmontar o cambiar de evento.
- **Refs para bloqueo inmediato**: `sending`/`readingRef` evitan dobles envíos antes de que React Query refleje el estado pendiente.

## Conceptos del dominio de recepción

- El contrato de escaneo envía `codigoQr`, `clientUuid`, `marcadoEn` y `esPresente`; el canal web no envía coordenadas.
- La idempotencia se apoya en `clientUuid` único y en el reintento manual con el mismo valor.
- La validación de geocerca y la excepción de canal viven en el backend; la web no decide ni simula ubicación.
- El QR personal identifica al participante, no al dispositivo que escanea.

## Fuera de alcance

No se usa MVVM de Android, ni una base de datos local web, ni una cola de sincronización offline. La etapa 4 incorpora cobertura, Browser Mode y modelos C4. Las nuevas dependencias de pruebas son de desarrollo: no forman parte del bundle de producción ni cambian los clientes fetch de la aplicación.

## Lenguaje y responsabilidades

`type` define modelos y uniones, `interface` puede expresar contratos de objetos y `z.infer` deriva tipos de un esquema que valida datos en ejecución. TypeScript desaparece al compilar: no protege por sí solo contra JSON inválido, por eso se utiliza Zod.

`unknown` representa datos externos todavía no validados. Los genéricos permiten escribir funciones de decodificación sin perder el tipo del resultado. `ReturnType` deriva el contrato del cliente HTTP. `import type` evita importaciones de ejecución innecesarias.

Las funciones async/await coordinan Promises de red. ApiError conserva estado y errores por campo; la vista muestra el rechazo sin inventar éxito. Las funciones puras de payload/reglas no realizan peticiones.

## Hooks, contextos y providers

Los hooks de React Query coordinan consultas y mutaciones; useState conserva selección/borrador, useRef bloquea acciones inmediatas y useEffect gestiona recursos, foco y cancelación. No todos los hooks son contextos.

AuthProvider expone la sesión OIDC. IdentityProvider traduce claims a nombre y capacidades de presentación mediante IdentityContext. QueryProvider aporta QueryClient y se recrea por sub, aislando la caché de cada cuenta. Un provider entrega un contexto a sus descendientes; no es un servidor ni valida por sí solo permisos de la API.

La separación permite cambiar una pieza visual sin reescribir HTTP y probar reglas con datos controlados sin depender de EC2. Los detalles del backend Java no se presentan como librerías TypeScript: ver ../docs/ARCHITECTURE.md y ../docs/API_ENDPOINTS.md.
