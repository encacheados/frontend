# language: es
Característica: Gestión administrativa de cursos y usuarios
  Los administradores administran miembros, equipos y la creación inicial de cursos.

  Escenario: El administrador gestiona personas y equipos del espacio de trabajo
    Dado que un administrador autenticado abre la gestión de usuarios del espacio de trabajo
    Entonces el administrador ve los miembros activos y sus roles
    Y el administrador puede cambiar a la gestión de equipos
    Y el administrador puede crear equipos y gestionar la membresía de los equipos

  Escenario: El administrador agrega a una persona registrada al espacio de trabajo
    Dado que un administrador autenticado abre la gestión de usuarios del espacio de trabajo
    Cuando el administrador ingresa el RUT válido de una persona registrada y elige un rol
    Y confirma la asignación
    Entonces la persona aparece en la lista de miembros activos con ese rol

  Escenario: El administrador no puede agregar a una persona no registrada o ya existente
    Dado que un administrador autenticado abre la gestión de usuarios del espacio de trabajo
    Cuando el administrador busca un RUT que no está registrado
    Entonces se le pide al administrador que solicite el registro en Trace
    Cuando el administrador busca a una persona que ya pertenece al espacio de trabajo
    Entonces se le informa al administrador que la persona ya está asignada
    Y no se crea una membresía duplicada

  Escenario: El administrador crea un equipo
    Dado que un administrador autenticado gestiona los equipos del espacio de trabajo
    Cuando el administrador crea un equipo y selecciona colaboradores
    Entonces el equipo aparece en la lista de equipos
    Y los colaboradores activos seleccionados se convierten en miembros del equipo

  Escenario: El administrador revisa y crea cursos
    Dado que un administrador autenticado abre la página de cursos del espacio de trabajo
    Entonces el administrador ve los cursos disponibles, sus estados e instructores
    Y los cursos retirados se excluyen de la lista de cursos disponibles
    Y el administrador puede abrir la página de asignación de cursos

  Escenario: El administrador crea un curso en borrador
    Dado que un administrador autenticado abre el diálogo de creación de cursos
    Cuando el administrador ingresa un título único y un puntaje de aprobación
    Y opcionalmente define un número máximo de intentos
    Y confirma la creación
    Entonces se agrega un curso en borrador a la lista de cursos del espacio de trabajo
    Y aún no se asigna ningún instructor

  Escenario: Un rol no autorizado no puede gestionar cursos ni usuarios
    Dado que un colaborador o instructor solicita una ruta exclusiva para administradores
    Cuando la ruta requiere permisos de administrador
    Entonces Trace deniega el acceso
