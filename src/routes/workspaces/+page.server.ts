import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
  // TODO: Conectar con el backend
  return {
    workspaces: [
      {
        name: "Workspace 1",
        id: "uuid1",
        description: "Curso de prueba para mostrar las tarjetas",
        members: 10,
        version: "1.0",
        published_at: "19/10/2026",
        role: "Administrador"
      },
      {
        name: "Workspace 2",
        id: "uuid2",
        description: "Curso de prueba para mostrar las tarjetas",
        members: 8,
        version: "1.1",
        published_at: "23/04/2025",
        role: "Colaborador"
      }
    ]
  }
}