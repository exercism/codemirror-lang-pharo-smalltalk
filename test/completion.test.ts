// These tests put the cursor at the `‸` in each snippet of code and ask every
// completion source the language provides what it would offer there.

import { expect, test } from "bun:test";
import { EditorState } from "@codemirror/state";
import { ensureSyntaxTree } from "@codemirror/language";
import { CompletionContext } from "@codemirror/autocomplete";
import type { CompletionResult, CompletionSource } from "@codemirror/autocomplete";
import { pharoSmalltalk } from "../dist/index.js";

async function labelsAt(code: string, explicit = false) {
  const pos = code.indexOf("‸");
  const doc = code.slice(0, pos) + code.slice(pos + 1);
  // A new state parses for a short time and then stops, which on a busy machine
  // leaves the tree unfinished. This finishes the parse, and the empty
  // transaction hands the finished tree to the state.
  const created = EditorState.create({ doc, extensions: [pharoSmalltalk()] });
  ensureSyntaxTree(created, doc.length, 5000);
  const state = created.update({}).state;
  const context = new CompletionContext(state, pos, explicit);
  const sources = state.languageDataAt<CompletionSource>("autocomplete", pos);
  const labels: string[] = [];
  for (const source of sources) {
    const result = (await source(context)) as CompletionResult | null;
    if (result) for (const option of result.options) labels.push(option.label);
  }
  return labels;
}

async function offers(code: string, ...names: string[]) {
  const labels = await labelsAt(code);
  for (const name of names) expect(labels).toContain(name);
}

async function withholds(code: string, ...names: string[]) {
  const labels = await labelsAt(code);
  for (const name of names) expect(labels).not.toContain(name);
}

const clock = `Class {
	#name : #Clock,
	#superclass : #Object,
	#instVars : [
		'hour',
		'minute'
	],
	#classVars : [ 'Cache' ],
	#category : #'Exercise@Clock'
}

{ #category : #arithmetic }
Clock >> addMinutes: extra [
	| total |
	total := minute + extra.
	BODY
]

Clock >> printOn: aStream [
	OTHER
]
`;

const inClock = (body: string, other = "") =>
  clock.replace("BODY", body).replace("OTHER", other);

test("snippets and classes are offered between methods", async () => {
  await offers(clock + "\nCl‸", "Class", "Clock");
  await offers(clock + "\nme‸", "method", "class method");
  await offers("Ex‸", "Extension");
  await withholds(clock + "\nme‸", "self", "ifTrue:");
});

test("names in scope are offered where an expression starts", async () => {
  await offers(inClock("^ to‸"), "total", "extra", "hour", "minute", "Cache");
  await offers(inClock("^ se‸"), "self", "super");
  await offers(inClock("^ Or‸"), "OrderedCollection", "Clock");
  await offers(inClock("x := bl‸"), "block");
});

test("names from other methods are not offered", async () => {
  await withholds(inClock("1", "^ to‸"), "total", "extra");
  await offers(inClock("1", "^ to‸"), "hour", "self");
  await offers(inClock("1", "^ aS‸"), "aStream");
});

test("block parameters and temporaries are offered inside their block only", async () => {
  await offers(inClock("^ #(1 2) do: [ :each | | doubled | doubled := ea‸ ]"), "each", "doubled", "total");
  await withholds(inClock("#(1 2) do: [ :each | each ]. ^ e‸"), "each");
  await offers(inClock("#(1 2) do: [ :each | each ]. ^ e‸"), "extra");
  await offers(inClock("^ [ :a | [ :b | a‸ ] ]"), "a", "b");
});

test("selectors are offered after a receiver", async () => {
  await offers(inClock("^ total if‸"), "ifTrue:", "ifTrue:ifFalse:");
  await offers(inClock("^ #(1 2) co‸"), "collect:", "count:");
  await offers(inClock("^ (1 to: 3) in‸"), "inject:into:");
  await offers(inClock("^ total se‸"), "select:");
  await offers(inClock("^ self add‸"), "addMinutes:");
  await offers(inClock("^ self pr‸"), "printOn:", "printString");
  await withholds(inClock("^ total if‸"), "total", "self");
});

test("variables are offered after a keyword or an operator", async () => {
  await offers(inClock("^ total max: ex‸"), "extra");
  await offers(inClock("^ total + ex‸"), "extra");
  await withholds(inClock("^ total max: ex‸"), "ifTrue:");
});

test("completion works in a method that isn't finished yet", async () => {
  await offers("Foo >> bar: aNumber [\n\t^ aNumber pr‸", "printString");
  await offers("Foo >> bar: aNumber [\n\t| sum |\n\tsum := aN‸", "aNumber");
  await offers("Foo >> bar: aNumber [\n\t^ aNumber > 0 ifTrue: [ aN‸", "aNumber");
});

test("nothing is offered in strings, comments, symbols or declarations", async () => {
  await withholds(inClock("^ 'to‸'"), "total");
  await withholds(inClock('"to‸"'), "total");
  await withholds(inClock("^ #to‸"), "total");
  await withholds(inClock("| to‸ |"), "total");
  await withholds(inClock("^ [ :to‸ | 1 ]"), "total");
  await withholds(clock + "\n{ #category : #ac‸ }", "Class");
});
