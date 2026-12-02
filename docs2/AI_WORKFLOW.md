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
