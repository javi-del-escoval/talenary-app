# Formato de catálogos de Talenary
Este documento describe el formato JSON utilizado para crear, distribuir e importar catálogos personalizados en Talenary.

Un catálogo es una colección de metadatos de libros y enlaces a sus fuentes. No contiene los libros propiamente dichos.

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
| `isbn`            | No          | String o array   | Identificador o identificadores ISBN, cuando estén disponibles. |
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

Las notas internas (`notes`) pueden conservarse en los catálogos de trabajo utilizados para administrar y revisar entradas, pero no deben incluirse en los catálogos reducidos destinados a compartir.

Los catálogos deben contener únicamente metadatos bibliográficos y enlaces a las fuentes.

No incluyas archivos de libros, capítulos, escaneos, imágenes de páginas ni fragmentos extensos de obras.
Las descripciones deben ser originales, no copiadas de editoriales u otros sitios web.

**Importante:** La ausencia de información sobre derechos de autor no significa que una obra sea de dominio público ni que pueda distribuirse libremente. Un enlace a una fuente tampoco constituye autorización para redistribuir una obra. Cada creador es responsable de que sus contribuciones y prácticas de distribución cumplan con la legislación aplicable.

## 6. Importación y distribución
Los catálogos personalizados pueden compartirse mediante archivos JSON en cualquier plataforma externa.
Para utilizarlos en Talenary:
1. Obtén el archivo JSON del catálogo.
2. Abre Talenary.
3. Selecciona la opción **Importar catálogo**.
4. Selecciona el archivo JSON.
5. Talenary validará su estructura y los campos admitidos.
6. Una vez completada la importación, los libros estarán disponibles en el explorador de catálogos.

Importar un catálogo no descarga ni importa los libros automáticamente. Los usuarios deberán obtener e importar individualmente los archivos EPUB de las obras que quieran leer.

## 7. Compatibilidad y evolución
Este documento define el formato público de intercambio de catálogos de Talenary.

Los catálogos deben respetar los campos obligatorios y los identificadores admitidos para garantizar su compatibilidad.

Las futuras versiones podrán incorporar campos opcionales adicionales. Siempre que sea posible, se mantendrá la compatibilidad con los catálogos existentes.
