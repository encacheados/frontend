# language: es
Característica: Crear una auditoría de cumplimiento
  El administrador guarda una fotografía de un curso para uno o varios equipos y un auditor activo.

  Escenario: Crear una auditoría para dos equipos elegibles
    Dado que el administrador abre la creación de auditorías
    Entonces solo se ofrecen cursos publicados con equipos auditables
    Cuando selecciona el curso auditable
    Entonces aparecen los equipos que tienen el curso y colaboradores activos
    Cuando selecciona dos equipos y una auditora activa
    Y crea la auditoría
    Entonces ve la confirmación y el backend registra exactamente su selección

  Escenario: Recargar una selección que dejó de ser válida
    Dado que el administrador abre la creación de auditorías
    Cuando selecciona el curso auditable
    Y selecciona un equipo y una auditora activa
    Y ese equipo deja de ser auditable antes de guardar
    Y intenta crear la auditoría
    Entonces se le pide revisar las opciones actualizadas y no se crea una auditoría
