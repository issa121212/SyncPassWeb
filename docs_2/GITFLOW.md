# Organización con Gitflow

main conserva la línea estable y develop la integración. Las funcionalidades se desarrollan en ramas feature y se revisan mediante Pull Requests. El trabajo incluye autenticación, dashboards, proyectos, eventos, inscripciones y asistencia, con revisión entre integrantes.

La entrega 1.0.0 cuenta con rama release/1.0.0 y tag v1.0.0. La preparación se integró a main y a develop mediante los Pull Requests de release. Una rama hotfix sirve para correcciones urgentes de la línea estable cuando se necesite; no se afirma que se haya utilizado por describirla.

El repositorio móvil y el web tienen historiales independientes. Las contribuciones se demuestran con sus ramas y revisiones reales. Cambiar documentación local en develop no publica automáticamente una versión ni modifica producción.

## Entrega y documentación

Las ramas feature se revisan hacia develop. La consolidación documental forma parte de la PR de la etapa 4; no integra automáticamente a main ni genera una release. Las etiquetas v1.0.0 y v1.0.1 existen en el repositorio; no identifican por sí solas los cambios posteriores de develop.

Al preparar una nueva entrega, revisar versión, documentación, resultados y pendientes; después seguir el flujo de release aprobado por el equipo. Un tag identifica una revisión concreta, no confirma que EC2 o Vercel ejecuten esa revisión.

Los prompts y el proceso de IA se describen en [AI_WORKFLOW.md](AI_WORKFLOW.md). No se impone una convención de mensajes retrospectiva ni se inventa historial.
