# language: es
Característica: Descarga de certificados del colaborador
  Un colaborador puede consultar sus certificados y descargarlos individualmente o en conjunto.

  Escenario: Descargar un certificado en PDF
    Dado que un colaborador inicia sesión y entra a su espacio de trabajo
    Cuando abre "Mis certificados" desde la navegación
    Entonces ve sus 22 certificados disponibles y los primeros 20 en la página
    Cuando descarga el PDF del primer certificado
    Entonces el navegador descarga el PDF con el nombre esperado
    Y el archivo descargado contiene datos de un PDF

  Escenario: Descargar varios certificados en un ZIP
    Dado que un colaborador inicia sesión y entra a su espacio de trabajo
    Y abre "Mis certificados" desde la navegación
    Cuando selecciona tres certificados
    Y pulsa "Descargar seleccionados"
    Entonces el navegador descarga "certificados.zip"
    Y la solicitud de descarga contiene exactamente los tres certificados seleccionados

  Escenario: No seleccionar más de veinte certificados
    Dado que un colaborador inicia sesión y entra a su espacio de trabajo
    Y abre "Mis certificados" desde la navegación
    Cuando selecciona los veinte certificados de la primera página
    Y pasa a la segunda página
    Y intenta seleccionar los certificados veintiuno y veintidós
    Entonces ve el aviso de límite de veinte certificados
    Y los dos certificados adicionales permanecen sin seleccionar
    Y el contador sigue indicando veinte seleccionados
    Y no se solicita una descarga al servidor
