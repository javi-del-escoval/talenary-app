# Formato de catálogos de Talenary
Este documento describe el formato JSON utilizado para crear, distribuir e importar catálogos personalizados en Talenary.

Un catálogo es una colección de metadatos de libros y enlaces a sus fuentes. No contiene los libros propiamente dichos.

Para crear estos archivos de manera más fácil recomiendo usar la herramienta [CatalogHelper](/docs/catalog-helper-manual)

## 1. Estructura del archivo
Los catálogos deben ser archivos JSON codificados en UTF-8 (`.json`).

El elemento raíz debe ser un array de entradas de libros.

Cada catálogo debe contener libros de **un solo idioma de aprendizaje**.

```json
[
  {
    "id": "en-verne-around-the-world-in-eighty-days",
    "title": "Around the World in Eighty Days",
    "author": "Jules Verne",
    "translator": "George M. (George Makepeace) Towle",
    "language": "en",
    "genres": [
      "adventure",
      "general-fiction-classics"
    ],
    "format": "novel",
    "level": "C1",
    "source": {
      "name": "Project Gutenberg",
      "ebookId": "103",
      "url": "https://www.gutenberg.org/ebooks/103"
    },
    "publicationYear": 1872,
    "description": "Phileas Fogg apuesta que puede dar la vuelta al mundo en ochenta días y emprende un viaje lleno de obstáculos inesperados.",
    "notes": ""
  }
]
```

## 2. Campos de cada libro

| Campo             | Obligatorio | Tipo             | Descripción                                                     |
| ----------------- | ----------- | ---------------- | --------------------------------------------------------------- |
| `id`              | Sí          | String           | Identificador único y estable del libro.                        |
| `title`           | Sí          | String           | Título de la obra.                                              |
| `author`          | Sí          | String           | Nombre del autor.                                               |
| `translator`      | No          | String           | Nombre del traductor, cuando corresponda.                       |
| `language`        | Sí          | String           | Código de idioma ISO 639-1 (por ejemplo, `en`, `de`, `es`).     |
| `genres`          | Sí          | Array de strings | Uno o más identificadores de género admitidos.                  |
| `format`          | Sí          | String           | Formato de la obra.                                             |
| `level`           | Sí          | String           | Nivel de lectura estimado según el MCER.                        |
| `source`          | Sí          | Object           | Información sobre dónde obtener la obra.                        |
| `publicationYear` | No          | Integer          | Año de publicación original.                                    |
| `description`     | No          | String           | Descripción breve de la obra.                                   |
| `notes`           | No          | String           | Notas internas sobre la entrada del catálogo.                   |

### 2.1. Objeto `source`

| Campo     | Obligatorio | Tipo            | Descripción                                         |
| --------- | ----------- | --------------- | --------------------------------------------------- |
| `name`    | Sí          | String          | Nombre de la fuente o proveedor.                    |
| `ebookId` | No          | String o number | Identificador del libro utilizado por el proveedor. |
| `url`     | Sí          | String          | URL HTTPS de la página de información del libro.    |

Se recomienda utilizar enlaces a páginas informativas en lugar de enlaces directos de descarga.

## 3. Valores admitidos
### 3.1. Niveles MCER
Se utiliza el Marco Común Europeo de Referencia para las Lenguas (MCER).
| Valor | Nivel           |
| ----- | --------------- |
| `A1`  | Principiante    |
| `A2`  | Elemental       |
| `B1`  | Intermedio      |
| `B2`  | Intermedio alto |
| `C1`  | Avanzado        |
| `C2`  | Dominio         |

El nivel debe representar la dificultad lingüística estimada de la obra original, considerando vocabulario (con apoyo), gramática, estructura de las oraciones, expresiones idiomáticas y lenguaje histórico.

No debe asignarse únicamente en función del género, público objetivo o fecha de publicación.

### 3.2. Formatos
| Valor         | Descripción                                        |
| ------------- | -------------------------------------------------- |
| `novel`       | Novelas y otras obras narrativas extensas.         |
| `short-story` | Cuentos y relatos cortos.                          |
| `poetry`      | Poemas y colecciones de poesía.                    |
| `play`        | Obras teatrales.                                   |
| `other`       | Obras que no encajan en las categorías anteriores. |

### 3.3. Géneros
Utiliza exactamente los siguientes identificadores:
| Identificador              | Género                     |
| -------------------------- | -------------------------- |
| `adventure`                | Aventura                   |
| `mystery-detective`        | Misterio y detectives      |
| `romance`                  | Romance                    |
| `science-fiction`          | Ciencia ficción            |
| `fantasy`                  | Fantasía                   |
| `mythology-folklore`       | Mitología y folklore       |
| `comedy-humour`            | Comedia y humor            |
| `general-fiction-classics` | Ficción general y clásicos |
| `history`                  | Historia                   |
| `philosophy`               | Filosofía                  |
| `travel`                   | Viajes                     |
| `poetry`                   | Poesía                     |
| `drama-plays`              | Drama y teatro             |
| `childrens-literature`     | Literatura infantil        |

Un libro puede pertenecer a varios géneros. Selecciona únicamente las categorías relevantes.

## 4. Requisitos del catálogo
Antes de distribuir un catálogo, comprueba que:
1. El archivo contiene JSON válido.
2. Cada entrada incluye todos los campos obligatorios.
3. Cada libro tiene un identificador único y no vacío.
4. Todos los libros pertenecen al mismo idioma.
5. Los identificadores de género y formato coinciden exactamente con los valores admitidos.
6. Los niveles MCER utilizan identificadores válidos.
7. Las URL de las fuentes utilizan HTTPS y corresponden a la obra.
8. Las descripciones son originales y están redactadas por el creador del catálogo.

Se recomienda utilizar nombres descriptivos para los archivos:
- `en-best-of-2026.json`
- `de-begginer-friendly.json`
- `es-100-must-read.json`

## 5. Información excluida del formato compartido
El formato reducido destinado a la distribución comunitaria excluye deliberadamente:
- Estado de derechos de autor.
- Estado de verificación de derechos.
- Información sobre jurisdicciones y revisiones legales.
- Metadatos administrativos internos.
- Fechas de fallecimiento de autores y traductores.

Los catálogos deben contener únicamente metadatos bibliográficos y enlaces a las fuentes.

No incluyas archivos de libros, capítulos, escaneos, imágenes de páginas ni fragmentos extensos de obras.
Las descripciones deben ser originales, no copiadas de editoriales u otros sitios web.

**Importante:** La ausencia de información sobre derechos de autor no significa que una obra sea de dominio público ni que pueda distribuirse libremente. Un enlace a una fuente tampoco constituye autorización para redistribuir una obra. Cada creador es responsable de que sus contribuciones y prácticas de distribución cumplan con la legislación aplicable.

## 6. Importación y distribución
Los catálogos personalizados pueden compartirse mediante archivos JSON en cualquier plataforma externa.

### 6.1. Importar un catálogo
1. Obtén el archivo JSON del catálogo.
2. Abre Talenary y ve a **Ajustes → Catálogos**.
3. En **Importar un catálogo (.json)**, selecciona el archivo.
4. Talenary validará su estructura y los campos admitidos. Si hay errores, no se guarda nada y se muestran los primeros problemas encontrados.
5. Revisa el nombre del catálogo (por defecto, el del archivo) y pulsa **Importar**.
6. Una vez completada la importación, los libros estarán disponibles en el explorador.

Importar un catálogo no descarga ni importa los libros automáticamente. Los usuarios deberán obtener e importar individualmente los archivos EPUB (o PDF con texto) de las obras que quieran leer: al elegir un libro del explorador se abre su página de detalles, con la información del catálogo y un botón para importarlo.

Límites: archivos de hasta 2 MB y 2000 libros por catálogo. Los archivos deben estar codificados en UTF-8.

**Título de los libros.** Todo libro asociado a una entrada de un catálogo (el incluido en Talenary o uno importado) usa el `title` de esa entrada, no el que figure en los metadatos del EPUB o PDF. Esto vale tanto para los libros importados uno a uno como para los de un paquete. Los libros importados sin asociarlos a ningún catálogo conservan el título del archivo.

### 6.2. Gestión de catálogos
- Los catálogos importados **se suman** al catálogo incluido en Talenary y entre sí. El explorador muestra los catálogos del idioma que estás aprendiendo; los de otros idiomas se conservan y aparecen si cambias de idioma.
- Los catálogos se guardan en tu dispositivo (IndexedDB) y persisten entre sesiones.
- En **Ajustes → Catálogos** puedes quitar cualquier catálogo importado. El catálogo incluido no se puede quitar.
- Quitar un catálogo **no elimina** los libros que ya importaste ni tu progreso de lectura: cada libro conserva su propia copia de los metadatos del catálogo.

**Identidad.** El formato no incluye un identificador ni un nombre de catálogo, y no se ha modificado. Talenary identifica cada catálogo importado por una huella (hash SHA-256) de sus entradas: el mismo catálogo siempre tiene el mismo identificador, aunque cambie su formato de espacios, y no se puede importar dos veces. El nombre es una etiqueta que eliges al importar. El identificador de un libro (`id`) solo tiene que ser único dentro de su catálogo; Talenary distingue las entradas por la pareja catálogo + `id`.

**Libros repetidos entre catálogos.** Si el mismo libro (mismo título y autor) aparece en varios catálogos, el explorador lo muestra una sola vez, con los datos del primer catálogo: primero el incluido y después los importados, del más antiguo al más reciente. Al importar un archivo, la comparación con el catálogo tiene en cuenta todas las entradas; si hay varias coincidencias posibles, se te pide que elijas indicando a qué catálogo pertenece cada una.

### 6.3. Paquete de importación (catálogo y libros)
Un paquete es un archivo **ZIP** que contiene un catálogo y, opcionalmente, los archivos de algunas de sus obras. Se importa en **Ajustes → Catálogos → Importar un paquete (.zip)**.

Contenido del ZIP:

| Archivo                     | Descripción                                                                            |
| --------------------------- | -------------------------------------------------------------------------------------- |
| `talenary-package.json`     | Manifiesto. Debe estar en la raíz del ZIP.                                             |
| el catálogo (`.json`)       | Un catálogo normal, con el formato de este documento. No existe un segundo formato.    |
| archivos `.epub` / `.pdf`   | Libros EPUB o PDF con texto, en la ruta que indique el manifiesto.                     |

Manifiesto:

```json
{
  "version": 1,
  "catalog": "catalog.json",
  "files": [
    { "entryId": "en-example-book", "path": "books/example-book.epub" },
    { "entryId": "en-another-book", "path": "books/another-book.pdf" }
  ]
}
```

- `version`: siempre `1`.
- `catalog`: ruta del archivo de catálogo dentro del ZIP.
- `files`: lista de libros. `entryId` es el `id` de una entrada del catálogo y `path` la ruta del archivo en el ZIP. Cada libro se asocia por su `id`, nunca por el nombre del archivo ni por el título. Puede haber entradas sin archivo: se añaden al catálogo y se pueden importar después de forma individual.

Reglas (si no se cumplen, el paquete se rechaza antes de importar nada):
- Las rutas son relativas, usan `/` como separador y no pueden ser absolutas (`/…`, `C:…`), contener `..`, `.` ni segmentos vacíos, ni apuntar a carpetas.
- No puede haber rutas repetidas ni dos archivos para el mismo libro.
- Los archivos deben existir en el ZIP y tener extensión `.epub` o `.pdf`.
- Cada `entryId` debe existir en el catálogo, que debe ser válido (sección 4).
- El orden de los archivos dentro del ZIP no importa.
- Límites: ZIP de hasta 500 MB, 500 libros, 100 MB por libro.

Cómo se importa:
- Los libros se procesan uno a uno con el mismo proceso que la importación individual y, al final, se guarda el catálogo. Si algo falla (un archivo dañado, falta de espacio…), **se deshace todo**: se borran los libros guardados en ese intento y el catálogo no se guarda. El navegador no permite una única transacción para tantos libros sin tenerlos todos en memoria, por eso se usa este deshacer explícito.
- Los libros que ya estén en tu biblioteca (mismo identificador, mismo archivo o mismo título y autor) **no se sobrescriben**: se omiten, se indican en el resumen final y conservan su progreso.
- El título de cada libro es el `title` de su entrada del catálogo (ver «Título de los libros», en 6.1). En los PDF, también el autor es el de la entrada.
- Un catálogo que ya está importado no se puede volver a importar: quítalo primero en Ajustes.

Los paquetes se procesan solo en tu dispositivo. Los paquetes con libros no deben compartirse si no tienes derecho a redistribuir esas obras; para compartir, usa catálogos JSON (sección 5).

### 6.4. Archivos admitidos
Talenary importa archivos **EPUB** y **PDF con texto seleccionable**. No incluye reconocimiento de texto (OCR): un PDF escaneado, o formado por imágenes, se rechaza. En un PDF, cada página es un capítulo y el orden del texto es el de la capa de texto del PDF, por lo que las páginas con varias columnas o un diseño complejo pueden salir desordenadas. Los PDF protegidos con contraseña, dañados o de más de 100 MB o 2000 páginas no se pueden importar.

## 7. Compatibilidad y evolución
Este documento define el formato público de intercambio de catálogos de Talenary.

Los catálogos deben respetar los campos obligatorios y los identificadores admitidos para garantizar su compatibilidad.

Las futuras versiones podrán incorporar campos opcionales adicionales. Siempre que sea posible, se mantendrá la compatibilidad con los catálogos existentes.
