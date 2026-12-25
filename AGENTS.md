# AGENTS.md

## Propósito

Este archivo contiene las reglas generales de trabajo para los proyectos de desarrollo realizados con asistencia de agentes de IA.

Estas instrucciones son comunes a todos los proyectos y deben aplicarse salvo que el pedido actual del usuario o el archivo `DEVELOPMENT_SPEC.md` del proyecto indiquen explícitamente otra cosa.

El objetivo es mantener un proceso de desarrollo ordenado, seguro, trazable y fácil de continuar entre distintas sesiones.

---

# 1. Archivos de contexto obligatorios

Antes de modificar código o archivos del proyecto, leer completamente, si existen:

1. `AGENTS.md`
2. `DEVELOPMENT_SPEC.md`
3. `log.md`

También revisar el estado actual de los archivos involucrados antes de realizar cualquier cambio.

No trabajar únicamente basándose en información recordada de iteraciones anteriores.

El contenido real de los archivos actuales del proyecto representa el estado vigente.

---

# 2. Jerarquía de instrucciones

Aplicar las instrucciones con el siguiente orden de prioridad:

1. Pedido actual del usuario.
2. `DEVELOPMENT_SPEC.md`.
3. `AGENTS.md`.
4. Estado y arquitectura actual del proyecto.

Si el pedido actual modifica una decisión establecida anteriormente, seguir el pedido actual.

No modificar automáticamente `DEVELOPMENT_SPEC.md` para reflejar ese cambio salvo que el usuario lo solicite explícitamente.

---

# 3. DEVELOPMENT_SPEC.md

`DEVELOPMENT_SPEC.md` contiene los requisitos particulares del proyecto.

Puede incluir, entre otras cosas:

* objetivo del proyecto;
* alcance;
* tecnologías utilizadas;
* arquitectura;
* estructura de archivos;
* diseño de interfaz;
* reglas funcionales;
* decisiones técnicas;
* etapas previstas;
* restricciones;
* criterios de funcionamiento.

Debe utilizarse como fuente principal de requisitos específicos del proyecto.

No modificar `DEVELOPMENT_SPEC.md` salvo pedido explícito del usuario.

No reinterpretar, ampliar o reemplazar sus requisitos por decisiones propias.

---

# 4. Estado actual del proyecto

Los archivos actuales del proyecto tienen prioridad sobre versiones anteriores descritas en documentación histórica.

Si existe una diferencia entre:

* el código actual;
* una copia anterior;
* una entrada antigua de `log.md`;

considerar al código actual como el estado vigente.

Los cambios realizados manualmente por el usuario deben conservarse y considerarse parte válida del proyecto.

Nunca sobrescribirlos, revertirlos o reemplazarlos salvo pedido explícito.

---

# 5. Versionado del código

Todo archivo principal de código que lo permita debe incluir al comienzo una línea comentada indicando su versión actual.

Ejemplos:

HTML:

```html
<!-- Version: v0.5.1 -->
```

Python:

```python
# Version: v0.5.1
```

JavaScript:

```javascript
// Version: v0.5.1
```

CSS:

```css
/* Version: v0.5.1 */
```

Otros lenguajes deben utilizar el formato de comentario correspondiente.

La versión debe actualizarse cuando se realice una modificación relevante del código.

Como criterio general:

* cambios importantes pueden incrementar la versión menor: `v0.5` → `v0.6`;
* ajustes pequeños o correcciones pueden incrementar el parche: `v0.5` → `v0.5.1`;
* la estrategia concreta de versionado puede ser indicada por el usuario o por `DEVELOPMENT_SPEC.md`.

La versión declarada en el código debe mantenerse coherente con:

* el paquete completo guardado en `review/`;
* la entrada correspondiente en `log.md`.

No cambiar números de versión arbitrariamente si el proyecto ya utiliza una secuencia definida.

---

# 6. Respaldo y paquetes de revisión

Usar exclusivamente los ZIP en `review/` según los dos tipos detallados al final de este documento. Antes de modificar archivos funcionales, comprobar que exista un respaldo completo recuperable de la versión vigente; un ZIP liviano de revisión no lo sustituye. Si falta, generarlo y verificarlo incluyendo todos los recursos. La primera implementación no necesita respaldo anterior. Conservar todos los respaldos y paquetes existentes sin sobrescribirlos. No crear una versión por análisis sin modificaciones.

---

# 7. log.md

Si `log.md` no existe, crearlo.

Mantenerlo actualizado en cada iteración donde se realicen cambios reales en el proyecto.

El log debe registrar de forma breve y útil:

* versión;
* fecha;
* cambios realizados;
* motivo del cambio cuando sea relevante;
* archivos afectados;
* estado de prueba.

Formato recomendado:

```markdown
## Ver 07 — YYYY-MM-DD

### Cambios
- Cambio realizado.
- Corrección realizada.
- Función agregada.

### Motivo
- Razón principal del cambio.

### Archivos afectados
- index.html
- app.js

### Estado
- Probado correctamente.
```

Si algo todavía requiere prueba manual, indicarlo claramente.

Ejemplo:

```text
Estado: implementación terminada, pendiente de prueba manual.
```

No incluir en `log.md`:

* archivos completos;
* grandes bloques de código;
* diffs extensos;
* explicaciones innecesariamente largas.

El log debe funcionar como historial técnico resumido del proyecto.

---

# 8. Cambios pequeños y localizados

Preferir siempre modificaciones pequeñas, controladas y localizadas.

No reescribir archivos completos si el cambio puede realizarse modificando únicamente una parte.

No refactorizar código que no esté relacionado con el pedido actual.

No reorganizar estructuras, nombres, funciones o estilos simplemente por preferencia personal.

Mantener intacto todo lo que ya funciona y no necesita ser modificado.

---

# 9. No agregar funciones no solicitadas

No agregar por iniciativa propia:

* nuevas funcionalidades;
* librerías;
* frameworks;
* dependencias;
* archivos;
* animaciones;
* interfaces;
* configuraciones;
* sistemas auxiliares;
* cambios de arquitectura.

Si se identifica una mejora potencial que no forma parte del pedido actual, puede mencionarse como sugerencia, pero no implementarla sin autorización.

---

# 10. Mantener la tecnología existente

Respetar el stack tecnológico y la arquitectura actual del proyecto.

Ejemplos:

* si el proyecto utiliza HTML/CSS/JavaScript vanilla, no introducir un framework sin autorización;
* si utiliza Tkinter, no migrarlo a otra biblioteca gráfica sin solicitud explícita;
* si utiliza una estructura de archivos determinada, mantenerla salvo necesidad real.

No realizar migraciones tecnológicas simplemente porque exista una alternativa considerada más moderna.

---

# 11. Preservar cambios manuales del usuario

El usuario puede modificar archivos manualmente entre distintas iteraciones.

Antes de trabajar, revisar siempre el contenido actual.

No asumir que el archivo sigue siendo idéntico al utilizado en una interacción anterior.

Si aparecen cambios realizados por el usuario, conservarlos.

No restaurar una versión anterior para facilitar una modificación salvo autorización explícita.

---

# 12. Archivos desconocidos

No eliminar ni modificar archivos o carpetas cuyo propósito no esté claro.

No asumir que un archivo no trackeado, temporal o aparentemente redundante puede borrarse.

Si no es necesario para la tarea actual, dejarlo intacto.

---

# 13. Git

Puede utilizarse Git para inspeccionar el estado del proyecto mediante comandos seguros como:

```bash
git status
git diff
git log
```

No ejecutar sin autorización explícita operaciones que puedan alterar significativamente el repositorio o el historial, entre ellas:

```bash
git reset --hard
git clean
git rebase
git push --force
git push --force-with-lease
```

No eliminar archivos no trackeados automáticamente.

No realizar `push` al repositorio remoto salvo que el usuario lo solicite o exista una instrucción específica que lo autorice.

Antes de operaciones Git importantes, preservar el estado actual del proyecto.

---

# 14. Pruebas después de modificar

Después de realizar cambios, ejecutar las comprobaciones razonablemente posibles.

Según el proyecto pueden incluir:

* validación de sintaxis;
* ejecución del programa;
* carga de HTML;
* comprobación de errores JavaScript;
* ejecución de Python;
* validación de JSON;
* revisión de archivos de configuración;
* pruebas automatizadas existentes.

No alterar innecesariamente el proyecto solo para realizar pruebas.

Informar claramente:

* qué fue comprobado;
* qué funcionó;
* qué no pudo comprobarse;
* qué requiere prueba manual del usuario.

Nunca afirmar que algo fue probado si no fue realmente verificado.

---

# 15. Errores encontrados fuera del pedido actual

Si durante una tarea aparece un problema importante no relacionado directamente con el cambio solicitado:

1. no realizar una modificación extensa automáticamente;
2. informar el problema;
3. explicar brevemente su impacto;
4. conservarlo para una posible tarea posterior.

Una excepción puede hacerse únicamente si el problema impide directamente completar el pedido actual y la corrección es pequeña y segura.

---

# 16. Dependencias

Evitar nuevas dependencias cuando el proyecto puede resolverse razonablemente con las herramientas existentes.

Antes de agregar una dependencia externa:

* comprobar si realmente es necesaria;
* considerar su impacto;
* evitar dependencias innecesarias para funciones simples.

No instalar paquetes, frameworks o herramientas adicionales sin una razón concreta vinculada al pedido.

---

# 17. Código legible

Mantener el estilo existente del proyecto.

El código nuevo debe ser:

* claro;
* mantenible;
* razonablemente comentado;
* consistente con el código existente.

Evitar comentarios que simplemente repitan lo que hace una línea evidente.

Utilizar comentarios principalmente para explicar lógica, decisiones o comportamientos que no sean obvios.

---

# 18. No ocultar problemas

Si una modificación no puede completarse correctamente:

* no simular que está terminada;
* no ocultar errores;
* no eliminar funcionalidad para hacer desaparecer el problema.

Explicar claramente qué parte quedó resuelta y qué parte permanece pendiente.

---

# 19. Evitar cambios masivos innecesarios

No aplicar automáticamente:

* formateadores globales;
* reorganización completa de imports;
* renombrado masivo;
* cambios generales de indentación;
* normalización completa del archivo;
* reescrituras estéticas.

Estos cambios dificultan la revisión y pueden introducir errores innecesarios.

El diff ideal debe contener principalmente los cambios requeridos por la tarea.

---

# 20. Seguridad ante operaciones destructivas

Para cualquier función que pueda:

* borrar archivos;
* modificar discos;
* sobrescribir información;
* eliminar configuraciones;
* afectar datos del usuario;

mantener protecciones existentes y evitar reducir mecanismos de seguridad.

No convertir una operación segura en una operación automática sin confirmación explícita.

---

# 21. Compatibilidad

No reducir deliberadamente la compatibilidad existente salvo que el proyecto lo requiera.

Cuando corresponda, respetar:

* sistemas operativos objetivo;
* navegadores;
* resoluciones;
* versiones de Python;
* versiones mínimas de plataformas;
* hardware previsto.

Los requisitos específicos deben encontrarse en `DEVELOPMENT_SPEC.md`.

---

# 22. Entrega de cada iteración

Al finalizar una modificación, proporcionar un resumen breve que indique:

* qué se cambió;
* qué archivos fueron modificados;
* qué versión quedó activa;
* qué pruebas se realizaron;
* si existe algo pendiente.

Evitar repetir grandes cantidades de información que ya se encuentran en `log.md`.

---

# 23. Principio general

La prioridad es mejorar el proyecto sin romper lo que ya funciona.

Ante una elección entre:

* una modificación pequeña y segura;
* una reescritura amplia que produce el mismo resultado;

preferir la modificación pequeña y segura.

Ante incertidumbre sobre una parte del proyecto que no necesita cambiarse, dejarla intacta.


Agregado: 
## Versionado, respaldo y empaquetado para revisión

Al finalizar cada iteración de desarrollo, una vez completadas las modificaciones, las pruebas y la actualización de la documentación, realizar las siguientes tareas:

### Empaquetado

- Crear una carpeta `review/` en la raíz del proyecto si todavía no existe.
- Generar un ZIP de revisión habitual con la versión actual del proyecto, independientemente de qué archivos hayan sido modificados durante la iteración. Es liviano: excluye `assets/music/` y `assets/sfx/`, incluyendo todas sus subcarpetas. Conserva código, imágenes, documentación, configuración y tests. Declarar expresamente la ausencia del audio en `REVIEW_SUMMARY.md`.
- Generar un ZIP de respaldo completo cuando se solicite o sea necesario para un respaldo recuperable o una publicación. Incluye todos los recursos funcionales, también `assets/music/` y `assets/sfx/` con sus subcarpetas. Identificarlo con un sufijo como `_full` cuando deba coexistir con el ZIP de revisión de la misma versión.
- Mantener la estructura relativa de carpetas y archivos.
- Incluir todos los archivos de código fuente, estilos, datos, recursos gráficos y demás elementos pertinentes; los sonidos se incluyen en el respaldo completo y se excluyen únicamente del ZIP habitual de revisión.
- Incluir AGENTS.md, README.md, DEVELOPMENT_SPEC.md, LOG.md y los demás archivos de documentación y configuración relevantes.
- Verificar que el respaldo completo sea autocontenido y pueda utilizarse independientemente de la carpeta original. Verificar también el ZIP de revisión de forma independiente, documentando que no incluye reproducción de audio; para revisarla se necesitan los recursos locales intactos o el respaldo completo.

### Resumen de la iteración

Incluir dentro del ZIP un archivo `REVIEW_SUMMARY.md` que contenga:

- Número de versión.
- Fecha de la iteración.
- Resumen de los cambios realizados.
- Archivos creados, modificados y eliminados.
- Pruebas realizadas y sus resultados.
- Decisiones técnicas o de diseño adoptadas.
- Problemas conocidos y funcionalidades pendientes.

### Exclusiones

No incluir en el ZIP:

- Solo en el ZIP habitual de revisión: `assets/music/` y `assets/sfx/`, con todas sus subcarpetas. No eliminar ni modificar los audios del proyecto al empaquetar. Esta exclusión no se aplica a respaldos completos ni publicaciones.
- La propia carpeta `review/`.
- La carpeta `.git/`.
- La carpeta `reference/`, salvo que contenga recursos necesarios para la ejecución.
- La carpeta `screenshots/`, propiedad del usuario: no eliminarla, modificarla ni moverla; únicamente excluirla del ZIP.
- Capturas generadas por Codex durante sus pruebas, salvo imágenes que sean recursos funcionales de la aplicación.
- Carpetas temporales de extracción, validación o integridad del ZIP.
- Copias de versiones anteriores.
- Archivos temporales y cachés.
- Dependencias instaladas que puedan regenerarse.
- Credenciales, secretos o configuraciones privadas.

### Limpieza después de verificar

- Preferir una carpeta temporal del sistema para extraer y verificar los paquetes.
- Tras verificar correctamente el ZIP, eliminar únicamente los archivos y directorios temporales creados por Codex para esa operación, comprobando antes sus rutas absolutas.
- No dejar directorios de extracción o verificación dentro de `review/`: esta carpeta debe contener los ZIP conservados, sin residuos de comprobación.
- No eliminar, mover ni modificar carpetas o archivos del usuario ajenos a la verificación. Conservar los ZIP anteriores.
- Los paquetes contienen únicamente código, recursos funcionales, documentación y configuración pertinentes; no excluir imágenes necesarias para ejecutar la aplicación.

### Nomenclatura y conservación

- Utilizar el formato `nombre_proyecto_vX.X.zip`.
- No sobrescribir paquetes de versiones anteriores.
- Si existen varias revisiones de una misma versión, utilizar un identificador adicional, por ejemplo `nombre_proyecto_v0.2_rev02.zip`.
- Agregar `review/` al archivo `.gitignore`.
- Verificar la integridad del ZIP generado.
- Informar su ruta, nombre y tamaño en el mensaje final de cada iteración.

### Política de respaldo

La carpeta `review/` cumple una doble función:

1. Facilitar la revisión externa de cada iteración.
2. Conservar una copia completa de cada versión del proyecto.

No crear respaldos parciales adicionales: los ZIP completos de `review/` preservan las versiones recuperables y los ZIP livianos facilitan la revisión habitual. Conservar intactos todos los respaldos y paquetes anteriores existentes.

El control de versiones mediante Git y GitHub se mantiene como sistema complementario.

No eliminar respaldos existentes ni realizar commits o pushes automáticamente sin autorización del usuario.
## Navegador para pruebas

Priorizar el navegador integrado de Codex o las herramientas de prueba de su entorno. No abrir ni controlar automáticamente el navegador externo personal del usuario. Solo recurrir a uno si es imprescindible y no existe una alternativa integrada adecuada: explicar el motivo y solicitar autorización específica antes de utilizarlo. Documentar las pruebas que no puedan realizarse.

Inciso: **Aclaración sobre Git, GitHub y Sites:**

- No realizar commits ni pushes automáticos al repositorio personal de GitHub del usuario.
- Se autoriza expresamente realizar los commits y pushes necesarios en el repositorio interno de Sites para completar la publicación.
- No solicitar autorización adicional para estas operaciones internas de Sites.
- Mantener el sitio en modo privado. El usuario se encargará de cambiar su visibilidad a público.