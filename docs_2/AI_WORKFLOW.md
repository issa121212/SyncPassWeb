# Trabajo verificable con IA

## Principios

El uso de IA en SyncPassWeb se apoya en cambios revisables y evidencia reproducible, no en afirmaciones de resultado. Ninguna etapa se despliega, ni se modifican Cognito o EC2, como efecto automático de una sesión de trabajo con IA.

- Cada cambio parte de `develop` actualizado del repositorio correspondiente y se aísla en una rama.
- Backend y frontend se separan; los resultados de pruebas de uno no se suman a la cobertura del otro.
- Toda afirmación de éxito debe respaldarse con una salida de comando o un archivo de evidencia.
- Lo que no se ejecutó se declara como pendiente: activación, tokens reales, base PostgreSQL o ensayo en EC2.

## Flujo aplicado en la etapa 3

1. **Investigación previa**: revisar el estado real de ambos repositorios antes de implementar. En esta etapa se comprobó que el backend de recepción web ya estaba fusionado hasta PR #24, por lo que no se reimplementó.
2. **Diseño técnico**: documentar contrato, límites de seguridad, configuración y rendimiento antes de tocar archivos.
3. **Rama por repositorio**: el frontend y la documentación viven en `feat/stage3-web-reception`; el backend se toma tal como está en `origin/develop`.
4. **Verificación funcional**: confirmar que el escaneo web no envía coordenadas y que conserva UUID, permisos, cupos e idempotencia.
5. **Medición antes de optimizar**: medir build y peticiones; no agregar memoización, paginación ni caché adicional sin una causa observada.
6. **Pruebas y evidencia**: ejecutar las comprobaciones, registrar comandos y resultados, y distinguir lo probado localmente de lo que requiere activación real.
7. **Entrega**: preparar la PR con riesgos, configuración pendiente y referencia al backend ya fusionado.

## Evidencia usada en esta etapa

Frontend:

```powershell
npm test
npm run lint
npm run format:check
npm run build
```

Resultado registrado: 12 archivos y 115 pruebas aprobadas; lint, formato y build sin errores. El build lista el lector QR como chunk diferido y no se aplicaron optimizaciones adicionales.

Backend (solo verificación del estado fusionado):

```powershell
.\Backend\gradlew.bat -p Backend test bootJar --console=plain
```

Resultado agregado de los reportes JUnit: 62 casos, 0 fallos, 0 errores y 5 omitidos por requerir PostgreSQL/Docker. No se presentan como integración PostgreSQL aprobada ni se mezclan con la cobertura React.

## Límites de la evidencia

- Las pruebas frontend usan fetch controlado y jsdom; no demuestran permisos reales de cámara, medidas visuales ni navegación en un navegador real.
- Las pruebas backend de recepción web usan JWT sintéticos; no demuestran autenticación criptográfica contra Cognito ni el despliegue en EC2.
- La excepción geográfica web requiere configuración operativa (`ATTENDANCE_WEB_CLIENT_IDS`) que esta entrega no aplica.
- Los diagramas C4 finales y Browser Mode se completan en la etapa 4.

## Regla para futuras etapas

Ante una instrucción amplia, primero se contrasta con el código y el historial reales. Si una parte ya está implementada y fusionada, se declara y se evita duplicarla; si falta información para implementar, se resuelve o se documenta como dependencia antes de continuar.

## Trabajo de IA en la etapa 4

Se presentó un plan breve y se creó una rama aislada desde origin/develop. Al comprobar que la etapa 3 todavía estaba abierta, se avanzó con la configuración independiente de pruebas; después de que el usuario confirmó su fusión, se actualizó la base por fast-forward. No se mezcló código local de una implementación descartada.

Se consultó la documentación oficial de Vitest y las declaraciones de tipos instaladas para configurar Browser Mode con Playwright, React, informes y cobertura. La IA escribió fixtures de identidad/API ficticias y siete recorridos con interacciones de Chromium. Las comprobaciones se ejecutaron; los fallos iniciales de configuración y de una expectativa de texto se corrigieron antes del resultado final aprobado.

Se inspeccionaron capturas generadas por los tests y se ajustó su captura de página completa para evitar zonas blancas producidas por los límites del iframe del runner. La comprobación móvil conserva un viewport de 390 × 844 antes de ampliar la altura solo para tomar la imagen.

Solo después de aprobar los tests se añadieron los modelos C4 C1–C3, la matriz de vistas/backlog y las instrucciones de reportes. Se corrigió una afirmación documental sobre antigüedad: el canal web autorizado omite la validación geográfica/temporal; no se cambió la regla del backend.

La evidencia se encuentra en `evidence/testing-summary.json` y `evidence/views/`, y se puede regenerar con los scripts documentados. La IA no crea evidencia de Figma, Cognito, cámara física o EC2 que no haya ejecutado. El prompt de Figma es trabajo preparado, no una entrega del prototipo.

Fuentes técnicas consultadas: [Browser Mode](https://vitest.dev/guide/browser/), [pruebas de componentes](https://vitest.dev/guide/browser/component-testing) y [proveedor Playwright](https://vitest.dev/config/browser/playwright). La configuración final se contrastó con las APIs de las versiones instaladas.

## Auditoría posterior de documentación y evidencia

La revisión del 4 de diciembre contrastó los ocho documentos principales con
código y contratos; encontró pendientes desactualizados de Figma y cámara.
Se consolidaron en la matriz actual con un único enlace y selección interna
de vistas, separando funcionalidad implementada, evidencia y backlog futuro.

Las pruebas añadidas cubren proyectos y casos de navegador antes no cubiertos.
No se crearon pruebas repetidas solo para aumentar el número. El ensayo físico
lo realizó el usuario; el asistente observó el estado del participante en PC.
La actualización de CORS EC2 se hizo tras autorización explícita, con respaldo
privado y comprobaciones. No se exportaron tokens ni contraseñas al repositorio.
