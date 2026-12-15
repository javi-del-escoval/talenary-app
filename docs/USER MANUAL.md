# Book Catalogue Helper

[Download User Catalog Helper](/CatalogHelper.exe)

## Workflow

1. **Import catalogue** (`.txt`, `.md`, `.csv`). Every candidate becomes a checklist item.
2. Select a book and review/edit its fields.
3. Paste the source URL (e.g. a Project Gutenberg page such as `https://www.gutenberg.org/ebooks/11`) and click **Fetch from URL**.
4. Check every field (labels show what was *fetched*, *edited by you* or *from import*).
5. **Approve entry**, then **Export approved** to the catalogue JSON.
6. **Save project** at any time; reopen it later with **Open project**.

## Public Talenary catalogue format

The **Export approved** action writes the public Talenary JSON format:

a UTF-8 JSON array containing only `id`, `title`, `author`, `language`, `genres`, `format`, `level`, `source` and non-empty optional fields (`translator`, `publicationYear`, `description`, `notes`).

The nested `source` contains `name`, `url` and optional `ebookId`. Empty optional values are omitted.

- A catalogue export must contain books in exactly one learning language.
- Source URLs must be HTTPS.
- CEFR levels are A1, A2, B1, B2, C1 or C2.
- Genres and formats use the exact identifiers documented by Talenary.
- Descriptions must be original. Gutenberg's generated summary is displayed as a reference only and is never copied into the description field.
- Internal rights-review fields remain in the private project file only; they are never included in the public catalogue JSON.
- When exporting into an existing catalogue, the helper refuses a mixed-language result, replaces matching IDs and preserves other entries after confirmation.

The project file is an editable working document and is not itself importable into Talenary.

Use **Export approved** to create the public catalogue file.

## Details worth knowing

**States** are stored explicitly and saved with the project:
checklist state (`unreviewed`, `in_progress`, `needs_source`, `ready_for_review`, `approved`, `skipped`, `error`), and fetch state (`not_fetched`, `fetching`, `success`, `partial`, `failed`).

- Editing an **approved** entry returns it to `ready_for_review`; approve it again.
- **Mark needs review** sets `ready_for_review` if a valid URL exists, otherwise `needs_source`.
- **Skip book** hides it as `skipped`; the same button then reads **Restore**. Items in `error` can be returned to `in_progress` with the same button.
- **Approval is not rights clearance.** Exports always use `"availability": "external-download"` and carry the rights state separately (for user generated catalog always `unchecked`). A Gutenberg "public domain in the USA" note is shown only as information and is never copied into the rights fields.

**Importing**
- `.txt`: one book per line: `Title`, or `Title - Author`
  (an unspaced hyphen, as in *Jean-Christophe*, is never treated as a separator).
  Ambiguous lines keep the whole text as the title and leave the author blank.
- `.md`: only bullet and numbered list items are read; headings and prose are ignored.
- `.csv`: columns `title`/`book`/`name` (required), `author`/`writer`; `language`,
  `genre`, `level`, `format` are used only if the value matches an allowed value
  exactly (and are labelled "from import"). Other columns are ignored. Rows with no
  title are still imported, in state `error`.
- Likely duplicates (same normalised title and author, or an unknown author) are
  marked ⚠ in the list and reported. Nothing is merged or removed automatically.
- Other formats show an "unsupported" message; nothing is imported.

**Fetching**
- Only Gutenberg landing pages (`gutenberg.org/ebooks/<number>`, also `m.` and `/etext/`)
  are fetched. Any other URL gets a message and no network request; enter it manually.
- Fetched values fill empty fields, or fields that still hold an earlier fetched value.
  A value you typed is **kept**, and the fetch message lists what differed.
- Failures (timeouts, 403/429/503, non-HTML, parse problems) never touch your URL or
  saved fields; the item moves to `error` and you can retry. Blocks are not worked around.
- The last result is cached on the entry; the button reads **Retry fetch** afterwards.
- Subjects, Gutenberg release date, Gutenberg's rights note and download links are shown
  as read-only suggestions. Release date is **not** used as the publication year, and
  death years, translator (unless a row is explicitly labelled "Translator") and genres
  are never inferred.
- The description, when present, is Gutenberg's auto-generated summary: rewrite it.

**Export**
- Only entries in state `approved` that still validate are exported (all, or only the
  selected approved ones; you are asked when some are selected).
- If the target file exists you are asked to confirm, a timestamped `.bak` copy is made,
  entries with the same `id` are replaced and every other existing entry is kept.
  A file that is not a JSON list is refused and left untouched.

**Saving**
- A working copy is autosaved shortly after each change to
  `%APPDATA%\UserCatalogHelper\working_copy.json`. If the app closes with unsaved
  project changes, you are offered a restore next time.
- Closing with unsaved changes asks whether to save the project file.

## Known limitations

- The Gutenberg parser reads the label/value rows of the "About this eBook" table
  (Author, Title, Language, Subject, EBook-No., ...). It was tested against sample HTML
  built from the labels seen on the live page, not against a saved copy of the real
  markup. If Gutenberg changes its layout, or a field is missing, the entry stays editable
  and the field is simply left blank.
- Language names are mapped to ISO codes from a built-in list of common languages;
  anything else is left blank.
