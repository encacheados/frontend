# language: es
Característica: Consultar métricas como administrador
  El administrador revisa el workspace, filtra colaboradores por equipo y abre los detalles reales de cada uno.

  Escenario: Ver el panorama general y consultar el detalle de un equipo
    Dado que el administrador abre las métricas del workspace
    Entonces ve el cumplimiento global y a los colaboradores sin equipo
    Cuando filtra los colaboradores por Operaciones
    Entonces solo ve a los colaboradores de Operaciones y puede abrir sus métricas
    Cuando abre las métricas de Operaciones
    Entonces ve el resumen, el avance por curso y sus integrantes
    Cuando abre el detalle de Carlos desde el equipo
    Entonces ve el dashboard individual y el avance de sus cursos

  Escenario: Restringir las métricas organizacionales a administradores
    Dado que un colaborador inicia sesión
    Cuando intenta abrir las métricas del workspace
    Entonces el acceso a las métricas de administración se rechaza

  Escenario: No abrir un equipo sin datos de cumplimiento
    Dado que el administrador abre las métricas del workspace
    Entonces el equipo sin datos no tiene enlace a sus métricas
    Cuando consulta el motivo de la desactivación
    Entonces ve que faltan datos y permanece en la vista general
