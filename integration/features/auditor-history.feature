# language: es
Característica: Consultar auditorías históricas
  La auditora consulta fotografías de cumplimiento sin ver datos individuales.

  Escenario: Abrir la auditoría reciente y cambiar a una anterior
    Dado que la auditora tiene una auditoría reciente de dos equipos y otra anterior de uno
    Cuando abre el inicio de su workspace
    Entonces ve la auditoría más reciente con el total y el detalle de ambos equipos
    Cuando selecciona la auditoría anterior en el historial
    Entonces ve el resultado del equipo anterior sin detalle por colaborador

  Escenario: Aún no hay auditorías asignadas
    Dado que la auditora no tiene auditorías
    Cuando abre el inicio de su workspace
    Entonces ve que aún no tiene auditorías
