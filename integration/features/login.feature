# language: es
Característica: Acceso a la cuenta
  Los visitantes pueden conocer Trace y gestionar su sesión de cuenta.

  Escenario: El visitante abre la página de inicio de Trace
    Dado que un visitante abre la página principal de Trace
    Entonces el visitante ve la introducción de Trace
    Y el visitante ve la información sobre capacitación, seguimiento de fechas límite e historial de auditoría
    Y el visitante puede elegir iniciar sesión o crear una cuenta

  Escenario: Un usuario registrado inicia sesión
    Dado que un usuario registrado abre la página de inicio de sesión
    Cuando el usuario ingresa un correo electrónico y contraseña válidos
    Y envía el formulario de inicio de sesión
    Entonces el usuario queda autenticado
    Y el usuario es redirigido a la página de espacios de trabajo

  Escenario: El inicio de sesión falla con credenciales inválidas
    Dado que un usuario registrado abre la página de inicio de sesión
    Cuando el usuario ingresa un correo electrónico o contraseña inválidos
    Y envía el formulario de inicio de sesión
    Entonces la página de inicio de sesión permanece abierta
    Y el usuario ve un error de credenciales

  Escenario: Un nuevo visitante crea una cuenta
    Dado que un visitante abre la página de registro
    Cuando el visitante ingresa nombre, apellido, RUT, correo electrónico y contraseñas coincidentes
    Y envía el formulario de registro
    Entonces se crea la cuenta
    Y el visitante queda autenticado
    Y el visitante es redirigido a la página de espacios de trabajo

  Escenario: El registro valida la información requerida de la cuenta
    Dado que un visitante abre la página de registro
    Cuando el visitante envía información de cuenta incompleta
    Entonces se le indica al visitante que complete todos los campos obligatorios

  Escenario: El registro rechaza contraseñas que no coinciden
    Dado que un visitante abre la página de registro
    Cuando el visitante ingresa dos contraseñas diferentes
    Y envía el formulario de registro
    Entonces el visitante ve un error de contraseñas no coincidentes
    Y no se crea ninguna cuenta

  Escenario: El registro rechaza un RUT o correo electrónico ya existente
    Dado que un RUT o correo electrónico ya está registrado
    Y un visitante abre la página de registro
    Cuando el visitante envía ese RUT o correo electrónico
    Entonces se le informa al visitante que el RUT o correo electrónico ya está en uso

  Escenario: El usuario autenticado cierra sesión
    Dado que un usuario autenticado está en Trace
    Cuando el usuario elige cerrar sesión
    Entonces finaliza la sesión del usuario
    Y el usuario es redirigido a la página de inicio de sesión