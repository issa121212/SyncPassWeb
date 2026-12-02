# Tecnologías y conceptos

## Stack de la aplicación web

| Área           | Tecnología                                                                                 |
| -------------- | ------------------------------------------------------------------------------------------ |
| UI             | React 19, React DOM 19                                                                     |
| Lenguaje/build | TypeScript (~7), Vite 8, Node.js ≥ 22.12                                                   |
| Navegación     | Wouter                                                                                     |
| Datos y caché  | TanStack React Query 5                                                                     |
| Contratos      | Zod 4 (validación de entradas y respuestas)                                                |
| Autenticación  | `oidc-client-ts` y `react-oidc-context` con Authorization Code + PKCE                      |
| Estilos        | Tailwind CSS 4 y `prettier-plugin-tailwindcss`                                             |
| QR             | `@zxing/browser` (carga diferida) y `qrcode.react` para el QR personal                     |
| Formularios    | `react-hook-form` y `@hookform/resolvers` donde aplica                                     |
| Pruebas        | Vitest 5, Testing Library, jsdom, Browser Mode, Playwright/Chromium y vitest-browser-react |
| Reportes       | @vitest/ui para informe HTML y @vitest/coverage-v8 para cobertura Node/jsdom               |
| Calidad        | oxlint (`--deny-warnings`), Prettier, `tsc -b` dentro de `npm run build`                   |

El backend es una API Java/Spring Boot de otro repositorio (SyncPass); aquí solo se consumen sus endpoints.

## Conceptos TypeScript usados

- **Inferencia de tipos desde Zod**: esquemas como `scanSchema`, `attendanceSchema` o `eventoSchema` definen el tipo con `z.infer` para validar datos externos antes de usarlos.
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
