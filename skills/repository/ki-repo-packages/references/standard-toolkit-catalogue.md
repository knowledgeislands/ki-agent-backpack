---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-08T23:20:45Z
ki-status: in force
---

# Toolkit catalogue standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Shape](#41-shape)
  - [4.2 Components](#42-components)
  - [4.3 Custom elements and stories](#43-custom-elements-and-stories)
  - [4.4 Tokens](#44-tokens)
  - [4.5 Glyphs](#45-glyphs)
  - [4.6 Tiles](#46-tiles)
  - [4.7 How it works](#47-how-it-works)
  - [4.8 Identity and merging](#48-identity-and-merging)
  - [4.9 Where the files sit](#49-where-the-files-sit)
  - [4.10 Versioning](#410-versioning)
  - [4.11 Validation](#411-validation)
- [5. Reference](#5-reference)
  - [5.1 Top-level properties](#51-top-level-properties)

## 1. Introduction

A **toolkit catalogue** is the one JSON file, `catalogue.json`, in which a vendored package describes what it offers: its components, tokens, glyphs and tiles, with the status, summary and previews of each, so that a catalogue reader can show many packages side by side without reading their source. Its shape is fixed by [the canonical schema](catalogue.schema.json), JSON Schema draft 2020-12 with the `$id` `urn:ki:schema:toolkit-catalogue:1`. This standard says what the schema means, why it is shaped as it is, and where the files sit. It extends [the package repository standard](standard-package-repositories.md), and the sources behind it are in [the sources file](sources.md). Three examples, all fictional, sit in [`catalogue-examples/`](catalogue-examples/): [Atrium](catalogue-examples/atrium.catalogue.json), [Stoa](catalogue-examples/stoa.catalogue.json) and [Tessera tiles](catalogue-examples/tessera-tiles.catalogue.json).

The rules begin with the shape of the file and each of its sections, components, custom elements and stories, tokens, glyphs and tiles ([4.1](#41-shape) to [4.6](#46-tiles)), then say how a package's own documents are referenced ([4.7](#47-how-it-works)), how identity is kept and packages are merged ([4.8](#48-identity-and-merging)), where the files sit ([4.9](#49-where-the-files-sit)), how the schema is versioned ([4.10](#410-versioning)) and what a package's drift test checks ([4.11](#411-validation)). The list of top-level properties is in [section 5](#5-reference).

[Back to contents](#contents)

## 2. Scope

The catalogue file, its schema, its versioning and the checks a toolkit repository keeps on it.

### 2.1 In scope

- The shape of `catalogue.json` and the reason for each choice.
- Where the canonical schema, each package's catalogue and each repository's copy of the schema sit.
- How the schema is versioned and what a reader does with a version it does not know.
- What a package's drift test checks.

[Back to contents](#contents)

### 2.2 Out of scope

- How a component library is designed: [`ki-design-system`](../../../design/ki-design-system/SKILL.md).
- The vendoring contract, locks and releases: [the package repository standard](standard-package-repositories.md).
- How a catalogue reader displays the data: each reader's own documentation.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Toolkit catalogue** | The `catalogue.json` at a package's root, valid against the canonical schema. **Standard:** this one, [1](#1-introduction) |
| **Toolkit repository** | A package repository whose packages ship a catalogue. **Standard:** this one, [4.9](#49-where-the-files-sit) |
| **Catalogue reader** | An application that reads the catalogues of the packages its lock lists and shows them. **Standard:** this one, [4.8](#48-identity-and-merging) |
| **Catalogue major** | The `catalogue` property: the schema's major version, `1` at present. **Standard:** this one, [4.10](#410-versioning) |
| **Extension** | Toolkit-specific data kept under `extensions` in a reverse-domain key. **Standard:** this one, [4.1](#41-shape) |
| **Drift test** | The package's own test that regenerates and checks its catalogue. **Standard:** this one, [4.11](#411-validation) |

[Back to contents](#contents)

## 4. Rules

The shape and the reasons for it, identity, placement, versioning and validation.

### 4.1 Shape

One `catalogue.json` per package, at the package root. Its top level names the document and the schema major it follows, describes the package, and then lists what the package offers in sections for components, tokens, glyphs, tiles, how it works and demos, with a place for toolkit-specific extensions. Three properties are required: `ki-document-type` (`toolkit-catalogue`), `catalogue` (the catalogue major, `1`) and `package`. Every other property is optional, so a package writes only the sections it has. The full list of top-level properties and what each holds is in [5.1](#51-top-level-properties); the parts of this section that follow explain the sections one by one.

The schema stays general. A package's own drift test may require more, as [4.11](#411-validation) sets out. Data a toolkit wants to keep that the schema does not name goes under `extensions` in a reverse-domain key, and a reader shows none of it unless it knows the key.

[Back to contents](#contents)

### 4.2 Components

- **Status.** `status` is `stable`, `experimental` or `deprecated`. A deprecated component says since when and what replaces it, in `deprecation`.
- **Kind.** `kind` is `component`, `page`, `web-component`, `render-function`, `module`, `template`, `rule` or `style`. A `page` is a whole page a unit ships. A pure state model, such as a tab model or a route model, is a `module`. A reader shows an unknown kind as text, so a new kind is an additive change.
- **Levels.** `appLevel` is one of nine levels of an application model: `window-shell`, `scope`, `destination`, `navigation`, `page`, `local-views`, `content-template`, `tray` and `overlays`. It is optional because a website component serves no application level; `atomicLevel` carries the atom-to-page layering for those.
- **Entry.** `entry` says how to load a unit: an import specifier and export, or a custom-element tag.
- **Elements.** `elements[]` lists every custom-element tag name a unit defines. A unit map without a `status` or `summary` is given them by its owner, and any field of the map the schema does not name goes under the component's `extensions`.
- **Concept and preview.** `concept` is a lower-case kebab-case name by which kits that spell a thing alike are matched. `preview` is `visual`, `composition` or `none`. `none` needs `previewReason`, one line saying why, with some non-whitespace content; `composition` needs `previewDemo`, the id of a demo, which `visual` may also carry when a standalone builder names a related composition demo; `previewEntry` (`specifier` and `export`, no other keys) is allowed only with `visual`. `previewSheets` is a non-empty array of distinct package-relative stylesheet specifiers (no leading slash, no `..` segment, ending in `.css`) naming exactly the stylesheets a consumer must load to draw the preview; `previewSize` is `{ width, height }`, both integers of at least 1 (pixels, no other keys), the natural frame of the specimen. Both are allowed only when `preview` is `visual` or `composition`, never with `none`. Any of the five `preview*` companions needs `preview`. The schema holds these rules and the shapes; whether a `specifier` resolves to an export, a `previewSheets` entry exists and is exported, or a `previewDemo` names a real demo is the generator's check in each library, not the schema's.

[Back to contents](#contents)

### 4.3 Custom elements and stories

A web component's attributes, events, slots and parts already have a standard home, the `custom-elements.json` manifest of [the package repository standard](standard-package-repositories.md#45-the-custom-elements-manifest). The catalogue does not repeat them. `customElements` points at a declaration there: one declaration, or an array of them for a unit that defines several custom elements, because the manifest ties each class to exactly one tag name. `customElements.package` names a sibling package where the manifest lives there, and an optional `cssProperties` count is for display only. The catalogue holds what the manifest does not: status, application level, summary, previews and documents.

`story` is a Storybook story id in `title--name` form, after the Component Story Format. `demos.storybook.index` points at a package's published `index.json`, so that a host composes packages as Storybook's `refs` composes Storybooks: it reads the package's own index and copies nothing. A demo needs a `story` or a `route`, and a `route` is a route in an application that shows it, never a package path.

[Back to contents](#contents)

### 4.4 Tokens

Items are [Design Tokens Community Group](https://www.designtokens.org/) (DTCG) tokens, flattened: `$type`, `$value`, `$description`, `$deprecated` and `$extensions` carry DTCG's meaning, so a DTCG reader reads them as such. The additions are:

- `name`, the CSS custom property or the dotted DTCG path;
- `group`, the reader's grouping, such as colour, type or spacing;
- `themes`, the value in each theme where it differs, because DTCG leaves modes to extensions;
- `skinnable`, whether an application may set it, false by default;
- `referencedBy`.

`files[]` says where the real token files are and in which format, and is the primary route: a package that already builds DTCG JSON or CSS lists it and need not copy every value. `items[]` is optional and generated, and may hold only the skinnable tokens. A package's drift test may require more, as an application toolkit does when it lists every public token as a point where an application may reskin it.

[Back to contents](#contents)

### 4.5 Glyphs

One `sets[]` serves icons, symbols and glyphs. Each set has a `source`, which is a sprite, a folder, a data file or a JavaScript or TypeScript module, and a `viewBox` or `size`; it may carry a `prefix`. `format` is `svg-sprite`, `svg-folder`, `json` or `js-module`, the last for an ES module that exports the glyph data or render functions, and is left out where the source is none of these. [Iconify](https://iconify.design/docs/types/iconify-json.html)'s icon-set JSON, one data file per set, is the model for `json`; a module is the same data as code.

`items[]` is optional, for a set small enough to list, and may carry `status`, `meaning` and `category`. A large set gives a `names` path and a `count`.

[Back to contents](#contents)

### 4.6 Tiles

Tiles are named in the schema, not left to an extension, because a gallery's tile overlay reads the lattice: the width, top face, plinth, row step, odd-row offset, anchor and mask bit order. `canvas` is the cell, the top face plus the plinth. `lattice.level` (one height level in pixels) and `lattice.maskOrder` (the neighbour mask's bit order, in upper-case direction names) belong to the lattice, not to each tile, and a package writes them only where its own source fixes them. Only a package that holds tiles writes `tiles`, and it generates any constants from the same geometry, so there is one source.

[Back to contents](#contents)

### 4.7 How it works

`howItWorks.documents[]` are references and never copies: `{ catalogue: <board id> }`, a board id unique within one `docs/design/_index.json`, which nests boards as `pages[].boards[].id` and whose board `file` may point anywhere in the repository; or `{ path }` for a file inside the package. `layers` maps a layer name to component ids, and the reader maps the name to a route.

Every layer must resolve. A bare id is one of the package's own components, and a component of another package is written `<package>:<id>`, resolving within that repository's packages. The drift test requires it. A reader resolves `<package>:<id>` against the packages its lock lists, and shows a name it cannot find as plain text with a problem line.

[Back to contents](#contents)

### 4.8 Identity and merging

- **Identity.** `package.name` and `package.version` are the package's own. The version is the repository's one version, the same in every package of that repository, and is read from the workspace packages, never from the repository root `package.json`, which stays unreleased and may carry another number.
- **Ids.** Ids are unique within a package and within their list. JSON Schema cannot say this, so the drift test checks it.
- **Merging.** When a catalogue reader merges packages, an id becomes `<package>:<id>`, so two packages' units never collide, and a reference to another package's unit is written that way, as in `deprecation.replacedBy`. An application takes the subset of packages its lock lists, and the merge is a union over those and never invents a package.
- **No fetching.** A reader holds no network code. `demos.storybook.index` and `story` are for linking out only: a host shows them as links and never reads them.

[Back to contents](#contents)

### 4.9 Where the files sit

- **The canonical schema** is [`catalogue.schema.json`](catalogue.schema.json) in this skill's `references/`, and its bytes are the ones toolkit repositories copy.
- **Each package's catalogue** is `catalogue.json` at the package root, as in `packages/<package>/catalogue.json`, listed in `package.json` `exports` and `files`, so that the lock hashes it when the package is vendored.
- **Each toolkit repository** holds a copy of the schema at `docs/design/catalogue.schema.json`, kept byte-identical to the canonical one under a drift check ([PKG-8](rubric.md)). The copy is not vendored into consumers.
- **A reader's own check.** A catalogue reader checks the shape in TypeScript without a schema validator, and reports each problem as a line, never a crash. A schema validator such as [Ajv](https://ajv.js.org/) belongs to the drift tests alone.

[Back to contents](#contents)

### 4.10 Versioning

`catalogue` is the schema's major version. Additive changes, such as a new optional property or a new enum value a reader can show as text, keep the major and are documented in the schema's changelog. A removed or renamed property, a tightened type or a changed meaning raises it, and the schema's `$id` ends in the new number. A reader:

- ignores properties it does not know, at every level, which the schema allows;
- refuses a catalogue whose `catalogue` is higher than it knows, with a plain line saying so, and shows the rest of the page;
- treats an unknown enum value as text, not an error;
- reads the previous major for as long as its owner says it does.

[Back to contents](#contents)

### 4.11 Validation

Each package's drift test:

1. generates `catalogue.json` afresh and compares it byte for byte with the committed file;
2. validates the file against the schema;
3. checks `package.version` against the package's `package.json` and the repository's one version;
4. checks id uniqueness, that every layer resolves as in [4.7](#47-how-it-works), and that every `tokens`, `docs`, `entry.specifier` and `source` path resolves inside the package;
5. for a `{ catalogue }` document, checks that the entry exists in the repository's design index.

A package's drift test may add rules of its own: an application toolkit may require `appLevel` on every `component`, `page` and `template`, exempting `module`, `rule` and `style`; a site toolkit and a tile toolkit set theirs the same way. The audit item [PKG-8](rubric.md) checks only the copy of the schema, the catalogue's presence and listing, and its identity; full validation stays with the package's drift test.

[Back to contents](#contents)

## 5. Reference

Precise detail that the rules in section 4 point to. It adds no rule; each part is read with the rule that cites it.

### 5.1 Top-level properties

[4.1](#41-shape) describes the top level of `catalogue.json`. Its properties are:

| Property | Required | Holds |
| --- | --- | --- |
| `ki-document-type` | yes | `toolkit-catalogue` |
| `catalogue` | yes | The catalogue major, `1` |
| `package` | yes | `name`, `version`, `repository`, `charter`, and optionally `doesNotOwn` and `siblings` |
| `components[]` | no | `id`, `name`, `kind`, `summary`, `status`, and optionally `appLevel`, `atomicLevel`, `entry`, `customElements`, `elements`, `states`, `tokens`, `docs`, `story`, `previews`, `since`, `deprecation`, `concept`, `preview`, `previewReason`, `previewDemo`, `previewEntry`, `previewSheets`, `previewSize` |
| `noPart[]` | no | Concepts the package has no part for: `concept`, `reason` |
| `uncatalogued[]` | no | Parts that exist without a unit: `concept`, `name`, `atomicLevel`, `where` |
| `tokens` | no | `files[]` (path, format, prefix, themes, digest) and `items[]` (DTCG tokens) |
| `glyphs` | no | `sets[]` (id, name, kind, source, format, prefix, `viewBox` or `size`, names, count) and `items[]` |
| `tiles` | no | `contract`, `lattice` and `sets[]` |
| `howItWorks` | no | `documents[]` and `layers` |
| `demos` | no | `storybook` and `items[]` |
| `extensions` | no | Toolkit-specific data under a reverse-domain key |

[Back to contents](#contents)
