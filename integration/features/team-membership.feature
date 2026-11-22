# language: es
Característica: Membresía de equipos y asignaciones posteriores
  Los administradores pueden incorporar colaboradores a equipos existentes y asignarles cursos publicados.

  Escenario: Agregar un colaborador a un equipo permite asignarle cursos
    Dado que un equipo existente contiene colaboradores activos
    Cuando el administrador agrega un colaborador disponible al equipo
    Y asigna un curso publicado a ese equipo
    Entonces el equipo muestra al nuevo integrante
    Y el colaborador agregado recibe la asignación del curso
