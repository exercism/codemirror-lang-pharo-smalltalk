import { ExternalTokenizer } from "@lezer/lr";
import { Identifier, GlobalName, Keyword } from "./syntax.grammar.terms";

const colon = 58,
  equals = 61,
  underscore = 95;

function isLetter(ch: number) {
  return (ch >= 65 && ch <= 90) || (ch >= 97 && ch <= 122);
}

function isIdentChar(ch: number) {
  return isLetter(ch) || (ch >= 48 && ch <= 57) || ch == underscore;
}

// Reads a name. `at:` is a keyword, but in `x:=1` the colon belongs to the
// assignment, so `x` stays a name. A name that starts with a capital letter,
// such as `OrderedCollection`, is a global.
export const identifiers = new ExternalTokenizer((input) => {
  const first = input.next;
  if (!isLetter(first) && first != underscore) return;
  while (isIdentChar(input.next)) input.advance();
  if (input.next == colon && input.peek(1) != equals) {
    input.advance();
    input.acceptToken(Keyword);
  } else {
    input.acceptToken(first >= 65 && first <= 90 ? GlobalName : Identifier);
  }
});
