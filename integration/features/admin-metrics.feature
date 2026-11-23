# language: es
Característica: Consultar métricas como administrador
  El administrador revisa el workspace, filtra colaboradores por equipo y abre los detalles reales de cada uno.

  Escenario: Ver el panorama general y consultar el detalle de un equipo
    Dado que el administrador abre las métricas del workspace
    Entonces ve el cumplimiento global y a los colaboradores con cursos asignados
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

  Escenario: Mostrar solo equipos y colaboradores con cursos asignados
    Dado que el administrador abre las métricas del workspace
    Entonces no aparecen equipos ni colaboradores sin cursos asignados
    Cuando filtra los colaboradores por Zona Sur
    Entonces puede abrir el equipo aunque todavía no tenga plazos vencidos
