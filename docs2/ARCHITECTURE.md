# Arquitectura

## Navegación

`App` es la única composición de rutas. Wouter selecciona las rutas públicas (`/` y `/auth/callback`) y privadas bajo `/app`. `RequireAuth` valida la sesión antes de montar `DashboardLayout`, providers de identidad o páginas de negocio. La ruta de módulo usa el parámetro `:module`; una ruta desconocida vuelve a un destino seguro.

Las páginas en `pages/` son vistas enrutadas. `layouts/` comparte el marco autenticado. `components/` agrupa piezas de interfaz; su reorganización visual se reserva para Atomic Design en la etapa 2.

## Límites de código

- `auth/`: OIDC, identidad, expiración, retorno seguro y cierre de sesión.
- `providers/`: recursos compartidos de sesión e identidad, incluido el cliente de caché aislado por usuario.
- `hooks/`: coordinación reutilizable entre vistas, React Query y servicios.
- `clients/`: cliente HTTP centralizado, autenticado y reutilizable.
- `services/`: contratos de comunicación de dominio y validación de respuestas.
- `types/`: modelos, esquemas de validación y transformación de formularios hacia contratos HTTP.
- `config/`: URLs públicas y navegación declarativa.
- `utils/`: funciones puras cuando aparezcan necesidades transversales; no se crean módulos vacíos.

Los formularios conservan estado local. Las funciones `*Payload` de `types/` separan el estado de formulario de la carga enviada por HTTP.
