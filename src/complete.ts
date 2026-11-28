import {
  Completion,
  CompletionContext,
  CompletionResult,
  snippetCompletion as snip,
} from "@codemirror/autocomplete";
import { syntaxTree } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { SyntaxNode } from "@lezer/common";

/// Snippets for a class definition and a method, offered between methods.
export const topLevelSnippets: readonly Completion[] = [
  snip(
    "Class {\n\t#name : #${Name},\n\t#superclass : #${Object},\n\t#instVars : [\n\t\t'${variable}'\n\t],\n\t#category : #'${Category}'\n}\n",
    { label: "Class", detail: "class definition", type: "keyword" },
  ),
  snip("Extension { #name : #${Class} }\n", {
    label: "Extension",
    detail: "extend a class",
    type: "keyword",
  }),
  snip("{ #category : #'${category}' }\n${Class} >> ${selector} [\n\n\t${}\n]\n", {
    label: "method",
    detail: "with category",
    type: "keyword",
  }),
  snip("{ #category : #'${category}' }\n${Class} class >> ${selector} [\n\n\t${}\n]\n", {
    label: "class method",
    detail: "with category",
    type: "keyword",
  }),
  snip("{ #category : #'${category}' }", {
    label: "category",
    detail: "method metadata",
    type: "keyword",
  }),
];

/// Snippets for messages with block arguments, offered after a receiver.
export const selectorSnippets: readonly Completion[] = [
  snip("ifTrue: [ ${} ]", { label: "ifTrue:", type: "method" }),
  snip("ifFalse: [ ${} ]", { label: "ifFalse:", type: "method" }),
  snip("ifTrue: [ ${} ] ifFalse: [ ${} ]", { label: "ifTrue:ifFalse:", type: "method" }),
  snip("ifFalse: [ ${} ] ifTrue: [ ${} ]", { label: "ifFalse:ifTrue:", type: "method" }),
  snip("ifNil: [ ${} ]", { label: "ifNil:", type: "method" }),
  snip("ifNotNil: [ :${it} | ${} ]", { label: "ifNotNil:", type: "method" }),
  snip("ifNil: [ ${} ] ifNotNil: [ :${it} | ${} ]", { label: "ifNil:ifNotNil:", type: "method" }),
  snip("ifEmpty: [ ${} ]", { label: "ifEmpty:", type: "method" }),
  snip("ifEmpty: [ ${} ] ifNotEmpty: [ :${it} | ${} ]", {
    label: "ifEmpty:ifNotEmpty:",
    type: "method",
  }),
  snip("and: [ ${} ]", { label: "and:", type: "method" }),
  snip("or: [ ${} ]", { label: "or:", type: "method" }),
  snip("do: [ :${each} | ${} ]", { label: "do:", type: "method" }),
  snip("do: [ :${each} | ${} ] separatedBy: [ ${} ]", { label: "do:separatedBy:", type: "method" }),
  snip("doWithIndex: [ :${each} :${index} | ${} ]", { label: "doWithIndex:", type: "method" }),
  snip("withIndexDo: [ :${each} :${index} | ${} ]", { label: "withIndexDo:", type: "method" }),
  snip("keysAndValuesDo: [ :${key} :${value} | ${} ]", { label: "keysAndValuesDo:", type: "method" }),
  snip("reverseDo: [ :${each} | ${} ]", { label: "reverseDo:", type: "method" }),
  snip("collect: [ :${each} | ${} ]", { label: "collect:", type: "method" }),
  snip("withIndexCollect: [ :${each} :${index} | ${} ]", { label: "withIndexCollect:", type: "method" }),
  snip("select: [ :${each} | ${} ]", { label: "select:", type: "method" }),
  snip("reject: [ :${each} | ${} ]", { label: "reject:", type: "method" }),
  snip("detect: [ :${each} | ${} ]", { label: "detect:", type: "method" }),
  snip("detect: [ :${each} | ${} ] ifNone: [ ${} ]", { label: "detect:ifNone:", type: "method" }),
  snip("anySatisfy: [ :${each} | ${} ]", { label: "anySatisfy:", type: "method" }),
  snip("allSatisfy: [ :${each} | ${} ]", { label: "allSatisfy:", type: "method" }),
  snip("count: [ :${each} | ${} ]", { label: "count:", type: "method" }),
  snip("inject: ${0} into: [ :${sum} :${each} | ${} ]", { label: "inject:into:", type: "method" }),
  snip("sort: [ :${a} :${b} | ${a} < ${b} ]", { label: "sort:", type: "method" }),
  snip("sorted: [ :${a} :${b} | ${a} < ${b} ]", { label: "sorted:", type: "method" }),
  snip("to: ${end} do: [ :${i} | ${} ]", { label: "to:do:", type: "method" }),
  snip("to: ${end} by: ${step} do: [ :${i} | ${} ]", { label: "to:by:do:", type: "method" }),
  snip("timesRepeat: [ ${} ]", { label: "timesRepeat:", type: "method" }),
  snip("whileTrue: [ ${} ]", { label: "whileTrue:", type: "method" }),
  snip("whileFalse: [ ${} ]", { label: "whileFalse:", type: "method" }),
  snip("at: ${key} ifAbsent: [ ${} ]", { label: "at:ifAbsent:", type: "method" }),
  snip("at: ${key} ifAbsentPut: [ ${} ]", { label: "at:ifAbsentPut:", type: "method" }),
  snip("at: ${key} ifPresent: [ :${value} | ${} ]", { label: "at:ifPresent:", type: "method" }),
  snip("on: ${Error} do: [ :${error} | ${} ]", { label: "on:do:", type: "method" }),
  snip("ensure: [ ${} ]", { label: "ensure:", type: "method" }),
];

/// Snippets offered where an expression starts.
export const expressionSnippets: readonly Completion[] = [
  snip("[ :${each} | ${} ]", { label: "block", detail: "[ :each | ]", type: "keyword" }),
  snip("| ${temp} |", { label: "temps", detail: "| temp |", type: "keyword" }),
  snip("String streamContents: [ :${stream} | ${} ]", {
    label: "streamContents:",
    detail: "build a string",
    type: "keyword",
  }),
];

/// Snippets for the language's common constructs.
export const snippets: readonly Completion[] = [
  ...topLevelSnippets,
  ...selectorSnippets,
  ...expressionSnippets,
];

const pseudoVariables = ["self", "super", "thisContext", "nil", "true", "false"].map(
  (label) => ({ label, type: "keyword" }) as Completion,
);

const classNames = (
  "Object Boolean True False UndefinedObject Magnitude Number Integer SmallInteger " +
  "LargePositiveInteger Float Fraction ScaledDecimal Character String Symbol " +
  "Collection SequenceableCollection ArrayedCollection Array ByteArray Interval " +
  "OrderedCollection SortedCollection LinkedList Set IdentitySet Bag Dictionary " +
  "IdentityDictionary OrderedDictionary SmallDictionary Association Point Rectangle " +
  "Array2D Matrix Stream ReadStream WriteStream ReadWriteStream Transcript Smalltalk " +
  "Date Time DateAndTime Duration Random Error Exception ZeroDivide DomainError " +
  "NotFound KeyNotFound SubscriptOutOfBounds ArithmeticError MessageNotUnderstood " +
  "Warning AssertionFailure TestCase Generator CharacterSet Color"
)
  .split(" ")
  .map((label) => ({ label, type: "class" }) as Completion);

const unarySelectors = (
  "new value printString displayString asString asSymbol asNumber asInteger asFloat " +
  "asArray asOrderedCollection asSet asBag asSortedCollection asDictionary asUppercase " +
  "asLowercase asCharacter asCharacterDigit asByteArray size isEmpty notEmpty isNotEmpty " +
  "isEmptyOrNil isNil notNil first last allButFirst allButLast reversed reverse sum max min " +
  "abs negated squared sqrt floor ceiling rounded truncated isZero even odd isPrime " +
  "isInteger isNumber isString isSymbol isCharacter isLetter isDigit isVowel isUppercase " +
  "isLowercase isSeparator digitValue keys values associations key copy yourself hash " +
  "class name trimBoth trimmed lines substrings asSortedCollection anyOne removeFirst " +
  "removeLast sign factorial not signal initialize cr tab space contents readStream " +
  "writeStream upToEnd next atEnd peek skip"
)
  .split(" ")
  .map((label) => ({ label, type: "method" }) as Completion);

const keywordSelectors = (
  "at: at:put: add: addAll: addFirst: addLast: remove: remove:ifAbsent: removeKey: " +
  "removeAll: includes: includesKey: includesSubstring: indexOf: occurrencesOf: " +
  "copyFrom:to: copyWith: copyWithout: copyReplaceAll:with: , with: with:with: " +
  "with:collect: new: new:withAll: withAll: newFrom: value: value:value: valueWithArguments: " +
  "printOn: printString: printPaddedWith:to: nextPut: nextPutAll: print: join: " +
  "streamContents: splitOn: substrings: raisedTo: gcd: lcm: max: min: between:and: " +
  "isDivisibleBy: \\\\ // rem: quo: bitAnd: bitOr: bitXor: bitAt: bitShift: " +
  "first: last: allButFirst: allButLast: groupedBy: asStringWithCommas " +
  "signal: error: assert: assert:equals: deny: should:raise: format: " +
  "perform: perform:with: respondsTo: isKindOf: isMemberOf: = == ~= ~~ -> " +
  "readFrom: subclass:instanceVariableNames:classVariableNames:package:"
)
  .split(" ")
  .filter((label) => label.endsWith(":"))
  .map((label) => ({ label, type: "method" }) as Completion);

const commonSelectors: readonly Completion[] = [
  ...selectorSnippets,
  ...unarySelectors,
  ...keywordSelectors.filter((option) => !selectorSnippets.some((s) => s.label == option.label)),
];

const wordBefore = /[A-Za-z_][A-Za-z0-9_]*$/;

// Nodes where the name being typed is a new name, or isn't code at all.
const noCompletion = new Set([
  "Comment",
  "String",
  "Symbol",
  "Character",
  "Number",
  "Temporaries",
  "BlockParameters",
  "MethodPattern",
  "LiteralArray",
  "ByteArray",
  "StonMap",
]);

function ancestors(node: SyntaxNode | null) {
  const found: SyntaxNode[] = [];
  for (let at = node; at; at = at.parent) found.push(at);
  return found;
}

function text(state: EditorState, node: SyntaxNode) {
  return state.sliceDoc(node.from, node.to);
}

function childNames(state: EditorState, parent: SyntaxNode, container: string, name: string) {
  const names: string[] = [];
  for (let child = parent.firstChild; child; child = child.nextSibling) {
    if (child.name != container) continue;
    for (const node of child.getChildren(name)) names.push(text(state, node));
  }
  return names;
}

const stonNameKeys = /^#(name|instVars|classVars|classInstVars|pools)\s*:?$/;

/// The class names and the variables declared by the class definitions in the
/// file. Tonel lists variables as strings, as in `#instVars : [ 'count' ]`.
export function classDeclarations(state: EditorState) {
  const classes: string[] = [];
  const variables: string[] = [];
  const top = syntaxTree(state).topNode;
  for (const definition of top.getChildren("ClassDefinition")) {
    const map = definition.getChild("StonMap");
    if (!map) continue;
    for (const entry of map.getChildren("StonEntry")) {
      const key = entry.getChild("StonKey");
      const keyText = key ? text(state, key) : "";
      const match = stonNameKeys.exec(keyText);
      if (!match) continue;
      if (match[1] == "name") {
        const value = entry.lastChild;
        if (value && value != key) classes.push(text(state, value).replace(/^#'?|'$/g, ""));
      } else {
        const list = entry.getChild("StonList");
        if (!list) continue;
        for (const s of list.getChildren("String")) {
          for (const name of text(state, s).slice(1, -1).split(/\s+/)) if (name) variables.push(name);
        }
      }
    }
  }
  return { classes, variables };
}

/// The selectors of the methods defined in the file, such as `at:put:`.
export function definedSelectors(state: EditorState) {
  const selectors = new Set<string>();
  const top = syntaxTree(state).topNode;
  for (const method of top.getChildren("MethodDefinition")) {
    const pattern = method.getChild("MethodPattern");
    if (!pattern) continue;
    const parts = pattern.getChildren("KeywordName").map((node) => text(state, node));
    const name = pattern.getChild("MethodName") ?? pattern.getChild("BinarySelectorName");
    if (parts.length) selectors.add(parts.join(""));
    else if (name) selectors.add(text(state, name));
  }
  return [...selectors];
}

/// The names in scope at a position inside a method: its parameters, its
/// temporaries, and the parameters and temporaries of the blocks around it.
export function localNames(state: EditorState, node: SyntaxNode) {
  const names: string[] = [];
  for (const at of ancestors(node)) {
    if (at.name == "Block") {
      names.push(...childNames(state, at, "BlockParameters", "BlockParameterName"));
      names.push(...childNames(state, at, "Temporaries", "TemporaryName"));
    } else if (at.name == "MethodBody") {
      names.push(...childNames(state, at, "Temporaries", "TemporaryName"));
    } else if (at.name == "MethodDefinition") {
      const pattern = at.getChild("MethodPattern");
      if (pattern) for (const p of pattern.getChildren("ParameterName")) names.push(text(state, p));
    }
  }
  return names;
}

// A word typed straight after a receiver is a message selector, as in
// `items si‸`. After a keyword, an operator, `:=`, `^`, a period or an opening
// bracket, it starts an expression.
function isSelectorPosition(state: EditorState, from: number) {
  const before = state.sliceDoc(Math.max(0, from - 200), from).replace(/\s+$/, "");
  if (!before) return false;
  const last = before[before.length - 1];
  if (/[A-Za-z0-9_]/.test(last)) {
    const word = /[A-Za-z_][A-Za-z0-9_]*$/.exec(before);
    // `x foo: 3 ba‸` and `^ self ba‸` both follow a receiver, but `ifTrue:` ends
    // in a colon and so does not get here.
    return !(word && /[:#$]$/.test(before.slice(0, before.length - word[0].length)));
  }
  return /['\)\]\}]/.test(last);
}

function unique(options: Completion[]) {
  const seen = new Set<string>();
  return options.filter((option) => {
    if (seen.has(option.label)) return false;
    seen.add(option.label);
    return true;
  });
}

/// Completion between methods: the class definition and method snippets, and
/// the class names a method header can start with.
export function topLevelCompletionSource(context: CompletionContext): CompletionResult | null {
  const word = context.matchBefore(wordBefore);
  if (!word && !context.explicit) return null;
  const inner = syntaxTree(context.state).resolveInner(context.pos, -1);
  const path = ancestors(inner);
  if (path.some((node) => node.name == "MethodBody" || noCompletion.has(node.name))) return null;
  const { classes } = classDeclarations(context.state);
  return {
    from: word ? word.from : context.pos,
    options: unique([
      ...topLevelSnippets,
      ...classes.map((label) => ({ label, type: "class" }) as Completion),
      ...classNames,
    ]),
    validFor: /^\w*$/,
  };
}

/// Completion for message selectors after a receiver: the selectors defined in
/// the file, common selectors, and snippets such as `ifTrue:ifFalse:`.
export function selectorCompletionSource(context: CompletionContext): CompletionResult | null {
  const word = context.matchBefore(wordBefore);
  if (!word && !context.explicit) return null;
  const from = word ? word.from : context.pos;
  const inner = syntaxTree(context.state).resolveInner(context.pos, -1);
  const path = ancestors(inner);
  if (!path.some((node) => node.name == "MethodBody")) return null;
  if (path.some((node) => noCompletion.has(node.name) || node.name == "Pragma")) return null;
  if (!isSelectorPosition(context.state, from)) return null;
  return {
    from,
    options: unique([
      ...definedSelectors(context.state).map((label) => ({ label, type: "method" }) as Completion),
      ...commonSelectors,
    ]),
    validFor: /^\w*$/,
  };
}

/// Completion where an expression starts: the method's parameters and
/// temporaries, the block parameters and temporaries in scope, the class's
/// variables, the classes in the file, common classes and the pseudo-variables.
export function localCompletionSource(context: CompletionContext): CompletionResult | null {
  const word = context.matchBefore(wordBefore);
  if (!word && !context.explicit) return null;
  const from = word ? word.from : context.pos;
  const inner = syntaxTree(context.state).resolveInner(context.pos, -1);
  const path = ancestors(inner);
  if (!path.some((node) => node.name == "MethodBody")) return null;
  if (path.some((node) => noCompletion.has(node.name))) return null;
  if (isSelectorPosition(context.state, from)) return null;
  const { classes, variables } = classDeclarations(context.state);
  return {
    from,
    options: unique([
      ...localNames(context.state, inner).map((label) => ({ label, type: "variable" }) as Completion),
      ...variables.map((label) => ({ label, type: "property" }) as Completion),
      ...pseudoVariables,
      ...classes.map((label) => ({ label, type: "class" }) as Completion),
      ...classNames,
      ...expressionSnippets,
    ]),
    validFor: /^\w*$/,
  };
}

/// All of the completion sources together.
export function smalltalkCompletion(context: CompletionContext): CompletionResult | null {
  return (
    topLevelCompletionSource(context) ??
    selectorCompletionSource(context) ??
    localCompletionSource(context)
  );
}
