import { parser } from "./syntax.grammar";
import {
  LRLanguage,
  LanguageSupport,
  continuedIndent,
  delimitedIndent,
  foldInside,
  foldNodeProp,
  indentNodeProp,
} from "@codemirror/language";
import { styleTags, tags as t } from "@lezer/highlight";
import {
  localCompletionSource,
  selectorCompletionSource,
  smalltalkCompletion,
  snippets,
  topLevelCompletionSource,
} from "./complete";

export const pharoSmalltalkLanguage = LRLanguage.define({
  name: "pharo-smalltalk",
  parser: parser.configure({
    props: [
      indentNodeProp.add({
        "MethodBody Block": delimitedIndent({ closing: "]", align: false }),
        "StonMap DynamicArray": delimitedIndent({ closing: "}", align: false }),
        StonList: delimitedIndent({ closing: "]", align: false }),
        "LiteralArray InnerArray ParenthesizedExpression": delimitedIndent({
          closing: ")",
          align: false,
        }),
        "Cascade KeywordSend": continuedIndent(),
      }),
      foldNodeProp.add({
        "MethodBody Block StonMap StonList DynamicArray LiteralArray InnerArray": foldInside,
        Comment: (node) => ({ from: node.from + 1, to: node.to - 1 }),
      }),
      styleTags({
        Comment: t.comment,
        String: t.string,
        Character: t.character,
        Symbol: t.atom,
        "StonKey/Symbol": t.propertyName,
        "Number NegativeNumber": t.number,
        "True False": t.bool,
        Nil: t.null,
        "Self Super ThisContext": t.self,
        // The names below wrap a name token, and `/...` passes their tag down
        // to it.
        "DefinitionKind/...": t.definitionKeyword,
        "ClassSide/...": t.modifier,
        "MethodClass/...": t.className,
        "MethodName/... KeywordName/... BinarySelectorName/...": t.definition(
          t.function(t.variableName),
        ),
        "ParameterName/... TemporaryName/... BlockParameterName/...": t.definition(t.variableName),
        "UnarySelector/... KeywordSelector/...": t.function(t.propertyName),
        "BinarySelector/...": t.operator,
        "Pragma/...": t.meta,
        "VariableName/Identifier": t.variableName,
        "VariableName/GlobalName": t.className,
        "LiteralArray/Identifier LiteralArray/Keyword InnerArray/Identifier InnerArray/Keyword":
          t.atom,
        "^": t.controlKeyword,
        ":=": t.definitionOperator,
        "; .": t.separator,
        "( )": t.paren,
        "[ ]": t.squareBracket,
        "{ }": t.brace,
        "#( #[": t.special(t.paren),
      }),
    ],
  }),
  languageData: {
    commentTokens: { block: { open: '"', close: '"' } },
    closeBrackets: { brackets: ["(", "[", "{", "'", '"'] },
    indentOnInput: /^\s*[\]})]$/,
  },
});

/// Pharo Smalltalk support for Tonel files, with completion for snippets,
/// common classes and selectors, and the names declared in the file.
export function pharoSmalltalk() {
  return new LanguageSupport(pharoSmalltalkLanguage, [
    pharoSmalltalkLanguage.data.of({ autocomplete: smalltalkCompletion }),
  ]);
}

export {
  parser,
  snippets,
  smalltalkCompletion,
  localCompletionSource,
  selectorCompletionSource,
  topLevelCompletionSource,
};
