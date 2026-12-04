# Prompt para preparar el prototipo Figma

Este archivo conserva el prompt de preparación del prototipo como evidencia del proceso. No se ejecuta como instrucción por leerlo.

El equipo proporcionó después el [enlace único de Figma](https://www.figma.com/make/uPPTpKXtZsQYqNmkykbHjO/SyncPass-Mobile-Design-System). Las vistas se eligen dentro del archivo. Su acceso de evaluación y correspondencia visual se revisan con la [matriz vigente](VIEWS_AND_BACKLOG.md#trazabilidad-de-cierre); no se afirma que esta auditoría haya ejecutado Figma o creado frames. No se solicita acceso al backend ni
credenciales reales; el prototipo debe utilizar datos ficticios.

> Diseña un prototipo de SyncPassWeb basado en las capturas implementadas de docs_2/evidence/views y en VIEWS_AND_BACKLOG.md. Conserva la identidad visual actual: Tailwind, fondo claro, tonos azul grisáceo, tarjetas redondeadas, foco visible y controles cómodos. No inventes módulos, permisos ni estadísticas.
>
> Crea versiones de escritorio y móvil para login, inicio docente/ADMIN, inicio participante, inicio estudiante/recepción, proyectos y su formulario compartido, eventos y su formulario compartido, inscripciones/QR, recepción por cámara o imagen, encuesta personal y consulta del docente. Representa una cuenta multirrol con ambas capacidades de encuesta. Incluye sección restringida y estados de carga, vacío, error, presencia pendiente y éxito.
>
> El flujo del prototipo es docente crea → participante se inscribe → recepción registra → participante responde → docente consulta. Inscribirse no marca presencia. La encuesta solo se habilita con asistencia confirmada; las puntuaciones son enteros de 1 a 5 y el comentario es opcional. Mantén borrador tras error y botones bloqueados durante envío.
>
> La recepción web no exige GPS ni afirma ubicación comprobada. Requiere confirmación del QR antes de enviar. El docente consulta solo sus proyectos; ADMIN tiene la capacidad administrativa y las cuentas multirrol acumulan capacidades. La validación definitiva pertenece al backend.
>
> Usa componentes y variantes reutilizables que correspondan a atoms, molecules, organisms y templates. Conecta la navegación y los diálogos con retorno y foco lógico. Evita desplazamiento innecesario, pero permite scroll por contenido, teclado o accesibilidad. No comprimas campos ni ocultes controles para forzar todo dentro de una pantalla.
>
> Entrega el enlace al prototipo, una lista de pantallas creadas y los estados pendientes. Distingue cualquier propuesta visual nueva de lo que ya está implementado para que podamos actualizar la matriz de trazabilidad sin afirmar trabajo no realizado.
