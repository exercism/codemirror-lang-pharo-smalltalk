# Pharo Smalltalk language support for CodeMirror

![NPM Version](https://img.shields.io/npm/v/@exercism/codemirror-lang-pharo-smalltalk)

This package gives the CodeMirror 6 editor a Lezer grammar for Pharo Smalltalk, with highlighting, indentation, folding and autocompletion.
Exercism uses it in the in-browser editor for the Pharo Smalltalk track.

The grammar reads Tonel, the file format Pharo uses for source code in Git and the one Exercism's solutions are in.
A Tonel file holds a class definition such as `Class { #name : #Clock, ... }`, followed by methods such as `Clock >> hour [ ^ hour ]`.

⚠️ To keep the package working on the Exercism website, don't change the versions of these packages:

```json
"@codemirror/language": "^6.10.1",
"@lezer/highlight": "^1.2.0",
"@lezer/lr": "^1.4.0"
```

## Install

- NPM: `npm install @exercism/codemirror-lang-pharo-smalltalk`
- Yarn: `yarn add @exercism/codemirror-lang-pharo-smalltalk`
- Bun: `bun add @exercism/codemirror-lang-pharo-smalltalk`

## Usage

```js
import { EditorView, basicSetup } from "codemirror";
import { pharoSmalltalk } from "@exercism/codemirror-lang-pharo-smalltalk";

new EditorView({
  extensions: [basicSetup, pharoSmalltalk()],
  parent: document.body,
});
```

## What it does

- It reads class definitions (`Class`, `Trait` and `Extension`), method categories such as `{ #category : #accessing }`, and unary, binary and keyword methods on the instance side and the class side.
- Inside a method it reads temporaries, pragmas such as `<primitive: 60>`, assignments, returns, unary, binary and keyword messages, cascades, blocks, dynamic arrays and every kind of literal, including literal arrays, byte arrays, radix numbers such as `16r1F` and scaled decimals.
- It highlights comments, strings, characters, symbols, numbers, pseudo-variables such as `self` and `nil`, class names, method and parameter definitions, message selectors, operators and pragmas.
- It indents a new line inside a method, a block, a class definition or an array, and folds each of them.
- Its autocompletion offers:
  - between methods, snippets for a class definition, an extension and a method, and the names of classes.
  - after a receiver, the selectors of the methods in the file, common selectors such as `printString` and `includes:`, and snippets for messages that take blocks, such as `ifTrue:ifFalse:`, `do:`, `collect:`, `select:`, `inject:into:` and `to:do:`.
  - where an expression starts, the names in scope: the method's parameters and temporaries, the parameters and temporaries of the blocks around the cursor, the class's instance and class variables, the classes in the file, common classes such as `OrderedCollection`, and the pseudo-variables.

The grammar can't look ahead to spot keywords, so the tokenizer in `src/tokens.ts` reads each name itself.
It reads `at:` as a keyword, and in `x:=1` it reads the colon as part of the assignment.
The tokenizer also gives capitalised names their own token, because Smalltalk writes classes and other globals with a capital letter.

## Prerequisites

- [Bun](https://bun.sh/)

## Resources

- [CodeMirror](https://codemirror.net/docs/)
- [Lezer](https://lezer.codemirror.net/docs/guide/)
- [The Tonel format](https://github.com/pharo-vcs/tonel)

## Structure

```text
.
├── src
│   ├── index.ts (the language, its highlighting, indentation and folding)
│   ├── complete.ts (the autocompletion)
│   ├── tokens.ts (the tokenizer for names and keywords)
│   └── syntax.grammar (the Lezer grammar)
├── test
│   ├── cases (grammar test cases)
│   ├── grammar.test.ts
│   ├── completion.test.ts
│   └── editor.test.ts (highlighting, indentation and folding)
├── index.html (dev server file)
├── rollup.config.js (bundling config)
├── tsconfig.json (typescript config)
└── vite.config.js (vite dev server config)
```

## Setup

Run `bun install` to install all dependencies.

## Developing

Run `bun run dev` to start a [Vite](https://vite.dev/) dev server (usually at http://localhost:5173/).
It renders `index.html`, which shows an editor with some sample code.
The page reloads whenever the grammar changes.

## Building

Run `bun run prepare` to build the package into `dist/`.
It runs Rollup under Bun's runtime, because one of the Rollup plugins doesn't load in recent versions of Node.

## Testing

Run `bun run test`.
It builds the package and then runs the tests, because the grammar tests need the built tokenizer.

## Publishing

To publish a new version, set `version` in `package.json` and commit it.
Then push a tag made of `v` followed by that version, for example `v1.0.0`.
The tag starts the Publish workflow, which builds and tests the package and publishes it to npm.
If the tag differs from `version`, the workflow stops before it publishes.
