# language: es
Característica: Navegación entre espacios de trabajo y paneles específicos por rol
  Una persona autenticada puede seleccionar un espacio de trabajo y trabajar según su rol asignado.

  Escenario: El usuario abre la lista de espacios de trabajo disponibles
    Dado que un usuario autenticado pertenece a uno o más espacios de trabajo
    Cuando el usuario abre la página de espacios de trabajo
    Entonces el usuario ve todos los espacios de trabajo disponibles para él
    Y cada espacio de trabajo muestra su nombre, empresa, cantidad de miembros y el rol del usuario

  Escenario: El usuario no tiene ningún espacio de trabajo disponible
    Dado que un usuario autenticado no pertenece a ningún espacio de trabajo
    Cuando el usuario abre la página de espacios de trabajo
    Entonces el usuario ve una lista vacía de espacios de trabajo
    Y se le informa al usuario que los espacios de trabajo aparecerán después de recibir una invitación

  Escenario: El usuario ingresa a un espacio de trabajo
    Dado que un usuario autenticado tiene acceso a un espacio de trabajo
    Cuando el usuario selecciona ese espacio de trabajo
    Entonces el nombre del espacio de trabajo se muestra en el contenedor de la aplicación
    Y la navegación y el panel coinciden con el rol del usuario
    Y el usuario puede volver a la lista de espacios de trabajo

  Escenario: El usuario no puede ingresar a un espacio de trabajo al que no pertenece
    Dado que un usuario autenticado solicita otro espacio de trabajo
    Cuando el espacio de trabajo solicitado no está asociado con ese usuario
    Entonces Trace muestra una respuesta de espacio de trabajo no encontrado

  Escenario: El administrador revisa el resumen del espacio de trabajo
    Dado que un usuario ha iniciado sesión como administrador
    Cuando el usuario abre la página de inicio del espacio de trabajo
    Entonces el usuario ve los cursos activos y los cursos en preparación
    Y el usuario ve la cantidad de personas inscritas
    Y el usuario ve el cumplimiento global
    Y el usuario ve el cumplimiento por equipo y las fechas límite de los cursos

  Escenario: El administrador revisa las fechas límite de un mes diferente
    Dado que un usuario ha iniciado sesión como administrador
    Y el calendario de fechas límite del espacio de trabajo está abierto
    Cuando el administrador selecciona otro mes
    Entonces la información de las fechas límite se actualiza para ese mes
    Cuando el administrador selecciona una fecha
    Entonces se muestran los cursos que vencen en esa fecha

  Escenario: El instructor revisa la preparación de los cursos asignados
    Dado que un usuario ha iniciado sesión como instructor
    Cuando el usuario abre la página de inicio del espacio de trabajo
    Entonces el usuario ve los cursos asignados para preparación
    Y el usuario puede abrir un curso que aún está en preparación
    Y los cursos publicados se muestran como no disponibles para edición

  Escenario: El instructor no tiene cursos asignados
    Dado que un usuario ha iniciado sesión como instructor
    Y no hay cursos asignados a ese instructor
    Cuando el usuario abre la página de inicio del espacio de trabajo
    Entonces se le informa al usuario que no tiene cursos asignados

  Escenario: El colaborador revisa la capacitación asignada
    Dado que un usuario ha iniciado sesión como colaborador
    Cuando el usuario abre la página de inicio del espacio de trabajo
    Entonces el usuario ve los cursos asignados, el progreso y las fechas de vencimiento
    Y cada curso muestra si está pendiente, en progreso, completado o vencido

  Escenario: El colaborador no tiene capacitación asignada
    Dado que un usuario ha iniciado sesión como colaborador
    Y no hay cursos asignados a ese colaborador
    Cuando el usuario abre la página de inicio del espacio de trabajo
    Entonces se le informa al usuario que no tiene cursos asignados

  Escenario: El usuario cambia el tema de la aplicación
    Dado que un usuario autenticado está dentro de un espacio de trabajo
    Cuando el usuario alterna el tema de la aplicación
    Entonces Trace cambia entre modo claro y modo oscuro
    Y el tema seleccionado permanece activo durante toda la sesión