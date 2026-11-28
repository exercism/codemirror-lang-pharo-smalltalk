// The grammar tests check the tree. These check what the tree is for: that the
// highlighter tags the right nodes, that new lines are indented inside
// brackets, and that methods and blocks fold.

import { expect, test } from "bun:test";
import { highlightTree, tagHighlighter, tags as t } from "@lezer/highlight";
import { EditorState } from "@codemirror/state";
import { ensureSyntaxTree, foldable, getIndentation, indentUnit } from "@codemirror/language";
import { pharoSmalltalk, pharoSmalltalkLanguage } from "../dist/index.js";

const probe = tagHighlighter([
  { tag: t.comment, class: "comment" },
  { tag: t.string, class: "string" },
  { tag: t.character, class: "char" },
  { tag: t.atom, class: "symbol" },
  { tag: t.propertyName, class: "key" },
  { tag: t.number, class: "number" },
  { tag: t.bool, class: "bool" },
  { tag: t.null, class: "nil" },
  { tag: t.self, class: "self" },
  { tag: t.definitionKeyword, class: "definitionKeyword" },
  { tag: t.modifier, class: "modifier" },
  { tag: t.className, class: "class" },
  { tag: t.definition(t.function(t.variableName)), class: "defMethod" },
  { tag: t.definition(t.variableName), class: "defVariable" },
  { tag: t.function(t.propertyName), class: "selector" },
  { tag: t.operator, class: "operator" },
  { tag: t.meta, class: "meta" },
  { tag: t.variableName, class: "variable" },
  { tag: t.controlKeyword, class: "return" },
  { tag: t.definitionOperator, class: "assign" },
]);

function classes(code: string) {
  const tree = pharoSmalltalkLanguage.parser.parse(code);
  const found: { [text: string]: string } = {};
  highlightTree(tree, probe, (from, to, cls) => {
    found[code.slice(from, to)] = cls;
  });
  return found;
}

function stateFor(doc: string) {
  const created = EditorState.create({
    doc,
    extensions: [pharoSmalltalk(), indentUnit.of("\t")],
  });
  ensureSyntaxTree(created, doc.length, 5000);
  return created.update({}).state;
}

test("Tonel definitions are highlighted", () => {
  const found = classes(`"About"
Class {
	#name : #Clock,
	#instVars : [ 'hour' ]
}

{ #category : #accessing }
Clock class >> at: index put: value [
	<primitive: 60>
	| total |
	total := index + 1.
	^ self foo: #bar with: $a and: 3 and: true and: nil and: OrderedCollection
]`);
  expect(found['"About"']).toBe("comment");
  expect(found["Class"]).toBe("definitionKeyword");
  expect(found["#name"]).toBe("key");
  expect(found["#Clock"]).toBe("symbol");
  expect(found["'hour'"]).toBe("string");
  expect(found["Clock"]).toBe("class");
  expect(found["class"]).toBe("modifier");
  expect(found["at:"]).toBe("defMethod");
  expect(found["index"]).toBe("variable");
  expect(found["value"]).toBe("defVariable");
  // The highlighter joins neighbouring ranges with the same tag.
  expect(found["<primitive: "]).toBe("meta");
  expect(found["total"]).toBe("variable");
  expect(found[":="]).toBe("assign");
  expect(found["+"]).toBe("operator");
  expect(found["1"]).toBe("number");
  expect(found["^"]).toBe("return");
  expect(found["self"]).toBe("self");
  expect(found["foo:"]).toBe("selector");
  expect(found["#bar"]).toBe("symbol");
  expect(found["$a"]).toBe("char");
  expect(found["true"]).toBe("bool");
  expect(found["nil"]).toBe("nil");
  expect(found["OrderedCollection"]).toBe("class");
});

test("a new line inside a method or a block is indented", () => {
  const method = "Foo >> bar [\n\n]";
  expect(getIndentation(stateFor(method), method.indexOf("\n") + 1)).toBe(4);
  const block = "Foo >> bar [\n\t^ #(1) do: [ :x |\n\n\t]\n]";
  expect(getIndentation(stateFor(block), block.indexOf("|\n") + 2)).toBe(8);
});

test("methods, blocks, class definitions and comments fold", () => {
  const code = 'Class {\n\t#name : #Foo\n}\n\n"A\nlong comment"\nFoo >> bar [\n\t^ [ :x |\n\t\tx ]\n]\n';
  const state = stateFor(code);
  const lineStart = (n: number) => state.doc.line(n).from;
  const lineEnd = (n: number) => state.doc.line(n).to;
  expect(foldable(state, lineStart(1), lineEnd(1))).not.toBeNull();
  expect(foldable(state, lineStart(5), lineEnd(5))).not.toBeNull();
  expect(foldable(state, lineStart(7), lineEnd(7))).not.toBeNull();
  expect(foldable(state, lineStart(8), lineEnd(8))).not.toBeNull();
});
