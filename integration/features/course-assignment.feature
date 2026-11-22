# language: es
Característica: Asignación de cursos
  Los administradores asignan instructores y cursos, y los colaboradores revisan sus asignaciones.

  Escenario: El administrador asigna un instructor a un curso
    Dado que un administrador autenticado abre la asignación de cursos
    Y existe un instructor activo y un curso sin asignar
    Cuando el administrador selecciona el curso y el instructor
    Y confirma la asignación
    Entonces el curso muestra al instructor asignado
    Y el instructor puede preparar el curso

  Escenario: El administrador asigna un curso publicado a un equipo
    Dado que un administrador autenticado abre la asignación de cursos
    Y existe un curso publicado y un equipo con colaboradores activos
    Cuando el administrador selecciona el curso y el equipo
    Y opcionalmente establece una fecha de vencimiento futura
    Y revisa y confirma la asignación
    Entonces los colaboradores activos del equipo reciben la asignación del curso
    Y los colaboradores que ya tienen el curso son omitidos
    Y el administrador ve la cantidad de asignaciones creadas y omitidas

  Escenario: El colaborador revisa el estado de los cursos asignados
    Dado que un colaborador ha iniciado sesión
    Cuando el colaborador abre la página de inicio del espacio de trabajo
    Entonces cada curso asignado muestra progreso, estado, fecha de inicio y fecha de vencimiento
    Y los cursos sin fecha de inicio o fecha de vencimiento se identifican claramente
