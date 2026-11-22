# language: es
Característica: Preparación de cursos por instructores
  Los instructores completan los datos, materiales y evaluaciones antes de publicar cursos.

  Escenario: El instructor prepara los detalles y la evaluación del curso
    Dado que un instructor abre un curso asignado que no está publicado
    Cuando el instructor ingresa el nombre y la descripción del curso
    Y guarda los detalles del curso
    Entonces la información se almacena
    Cuando el instructor define los intentos y el puntaje mínimo de aprobación
    Y guarda la configuración de evaluación
    Entonces la configuración de evaluación se almacena

  Escenario: El instructor gestiona los módulos del curso
    Dado que un instructor edita un curso asignado no publicado
    Cuando el instructor agrega o renombra un módulo
    Entonces el módulo se muestra en el curso
    Cuando el instructor sube un archivo compatible en formato PDF, Office, imagen o video
    Entonces la carga del archivo se completa y se asocia con el módulo
    Cuando el instructor reemplaza o elimina un módulo
    Entonces los materiales del curso se actualizan

  Escenario: El instructor gestiona las preguntas de evaluación
    Dado que un instructor edita un curso asignado no publicado
    Cuando el instructor agrega una pregunta con al menos dos opciones
    Y marca exactamente una opción como correcta
    Entonces la pregunta se almacena en el curso
    Cuando el instructor elimina una pregunta
    Entonces la pregunta se elimina de la evaluación

  Escenario: El instructor publica un curso completo
    Dado que un instructor ha preparado todos los requisitos del curso
    Cuando el instructor abre la sección de estado del curso
    Entonces el curso se reporta como listo
    Cuando el instructor elige publicarlo
    Entonces el curso pasa a estar publicado
    Y pasa a ser elegible para asignación
    Y los detalles, la evaluación y los materiales del curso dejan de estar disponibles para edición

  Escenario: El instructor no puede publicar un curso incompleto
    Dado que un instructor está preparando un curso
    Cuando falta información requerida del curso, módulos o elementos de evaluación
    Entonces la sección de preparación del curso enumera los requisitos faltantes
    Y la acción de publicar permanece no disponible

  Escenario: El contenido de un curso publicado está protegido
    Dado que un curso ya está publicado
    Cuando un instructor lo abre o intenta editarlo
    Entonces el curso se muestra como publicado
    Y las modificaciones a los detalles, evaluación, módulos y preguntas están deshabilitadas
