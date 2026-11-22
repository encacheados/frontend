# language: es
Característica: Ciclo completo de creación y asignación de cursos
  Un curso recorre la creación administrativa, preparación docente, publicación y asignación colaborativa.

  Escenario: El curso pasa de borrador a asignado para un colaborador
    Dado que un administrador crea un curso nuevo
    Cuando el administrador asigna un instructor al curso
    Y el instructor prepara los detalles, materiales y evaluación
    Y el instructor publica el curso
    Y el administrador asigna el curso publicado a un equipo con fecha límite
    Entonces el colaborador del equipo ve el curso asignado con progreso y vencimiento
