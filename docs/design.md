# Design

[Scope](scope.md)

What a library is, and which contents this one has, is in the specification of Tsonic, [part 16](https://github.com/tsoniclang/tsonic/blob/main/spec/current/lld/16-our-libraries.md). This page has only what belongs to this library.

## 1. Rules

- The names are those of JavaScript. If a function has the name of one in JavaScript, it has its meaning too, as far as this page does not say something else. The differences are in sections 3 to 5; the patterns have most of them. Where the scope says `| null`, that stands for "there is no result". The results of `Math` stay numbers, with `NaN`, the infinities and negative zero.
- The library is written in Tsonic. Native code is only what the platform alone can do: a clock, the output, and the functions of `Math`. Each native function has its rules in `<name>.rules.json`.
- No code runs when a module is loaded.
- A name of the language, such as `Map`, is never declared here.
- `Math`, `JSON` and `console` are classes with static functions and a private constructor. A class of Tsonic has no static fields, so `Math.PI` and `Math.E` do not exist.

## 2. Directory structure

The complete list. A file is added here first.

    tsonic.json
    src/
      globals.ts               passes on every public name
      math.ts                  Math
      math.mjs                 its native functions
      math.rules.json
      console.ts               console
      console.mjs
      console.rules.json
      uri.ts                   encodeURIComponent, decodeURIComponent
      date.ts                  Date
      date/
        calendar.ts            days and dates of the Gregorian calendar
        iso.ts                 reading and writing ISO 8601
      date.mjs                 the clock
      date.rules.json
      json.ts                  JSON
      json/
        value.ts               the tree, places, findings
        number.ts              the grammar of a number
        cursor.ts              the place in the text, with its offset
        read.ts                the only reader
        write.ts               the writer
      regexp.ts                RegExp, Match, Range
      regexp/
        tree.ts                a pattern as a tree
        set.ts                 sets of characters
        parse.ts               from a text to the tree
        program.ts             instructions
        compile.ts             from the tree to instructions
        run.ts                 the matcher
    contract/cases/            programs with their expected output, the same for every platform
    test/                      builds and runs the cases

## 3. JSON

**One reader, one tree.** `JSON.parse(text)` gives a `JsonValue` or a `JsonIssue`. The tree owns everything in it. Nothing in it refers to an object of the program.

**Places.** Each value that was read has a `Span`, each member also one for its key with the quotes. A span is half open, `[start, end)`, in units of UTF-16 from the beginning of the text. A value that a program makes has `null`. In `{"😃":0,"n":false}` the key `"n"` has `[8, 11)` and `false` has `[12, 17)`. The caller keeps the text for messages.

**Grammar.** That of RFC 8259, with two more rules: a key stands once in an object, and a text has whole characters only. White space is space, tab, line feed and carriage return, also behind the value. A control character in a text has to be written as an escape. An error is half of a surrogate pair as an escape. Two escapes that make a pair are one character. Nothing may follow the value.

**Members** keep their order. Two keys that are equal after their escapes are read are an error at the second one, with the first as the related place.

**Numbers** keep their digits. `-0`, `1e+2` and whole numbers of any size are written as they were read. They become a number only when the program asks: `toFloat64` gives `null` if the number is too large, as for `1e400`, and `toInt64` only takes digits with an optional minus sign, so `1.0` and `1e2` give `null` and nothing is rounded.

**Limits**, checked before the reader goes deeper or adds a value: 16 MiB of UTF-8, 128 lists and objects inside each other, 250,000 values with the root. The writer has the same limits, that of the size for the text with its escapes and before it is made, and fails with an `Error`.

**Offset.** `cursor.ts` counts the offset while it goes on. `offset16` is never called in a loop, because on a platform with UTF-8 it reads the text from the beginning.

| Code of a `JsonIssue` | |
| --- | --- |
| `end` | the text ends too early |
| `syntax` | another character was expected |
| `control`, `escape`, `surrogate` | wrong content of a text |
| `number` | a number that the grammar does not have |
| `duplicate` | the key exists already |
| `trailing` | something follows the value |
| `size`, `depth`, `count` | a limit |

## 4. RegExp

One engine in Tsonic for every platform, so a pattern means the same everywhere. It follows all possible ways at once, in the order of preference, with each instruction at most once at each position. So the time of one `find` grows with the length of the text times the number of instructions, whatever the pattern is. Several calls can read the same text again, so `replaceAll` does not promise this.

| Written | Meaning |
| --- | --- |
| a character | itself. A backslash in front of a punctuation character takes its special meaning away. |
| `\n` `\r` `\t` `\f` `\v` `\xHH` `\u{H…}` | one character |
| `.` | every character except line feed; with the flag `s` every character |
| `[a-z_]`, `[^…]` | one character of a set, or none of it |
| `\d` `\w` `\s` | `0-9`; `A-Z a-z 0-9 _`; space, tab, line feed, form feed, carriage return, as in Go. `\D` `\W` `\S` are the others. Also inside brackets. |
| `a\|b` | the left one is tried first |
| `(…)`, `(?<name>…)`, `(?:…)` | a group with a number, with a name, without both |
| `?` `*` `+` `{n}` `{n,}` `{n,m}`, each also with `?` behind it | repetition, as many as possible or as few as possible |
| `^` `$` | beginning and end of the text; with the flag `m` also of a line. Only a line feed ends a line. |
| `\A` `\z` | beginning and end of the text, whatever the flags are |
| `\b` `\B` | at the edge of a word of `\w`, and not there |

- **Flags** are given when the pattern is made: `i`, `m`, `s`. A flag that stands twice is refused. With `i` the letters `A-Z` and `a-z` are equal to each other, also in a set, before it is turned around: `[^a]` does not match `A`. Other letters are compared as they are, because their rules differ between platforms.
- **Result.** Of all matches the one that begins first, and of these the one that is preferred by the order of the pattern.
- **Groups.** A group that took no part is `null`. One that matched nothing is an empty range. Groups are numbered by their opening parenthesis from 1, also those with a name. In a repetition a group keeps what it matched last, also if it took no part in the last round: `(a(b)?)+` on `aba` gives `[1, 2)` for group 2. This is the rule of Go and not that of JavaScript, where group 2 is `null`. **Reason:** Tsumo follows Hugo, and a program that wants the other rule can compare the ranges, but nobody can bring back a range that was thrown away. A way that failed leaves nothing behind: `(?:(a)c|ab)` on `ab` gives `null` for group 1.
- **Next match.** `find(text, from)` keeps nothing between two calls. After an empty match the caller goes on at `end.next()`, and stops if that is `null`. `replaceAll` does the same and keeps the character that it goes over. `from` has to be a position of this text, as for every operation with a position.
- `^`, `\A` and `\b` see the text in front of `from`: `\Aa` on `x\na` from the third character finds nothing, `^a` with `m` does.
- **Refused** when the pattern is made, with the place in units of UTF-16 and whether it is in the pattern or in the flags: references back, looking ahead and behind, conditions, recursion, `\p`, unknown escapes and flags, a repetition with nothing in front of it, a double name. A repetition of something that can be empty, such as `(a?)*`, is allowed: a round that matches nothing ends it.
- **Limits:** 10,000 characters in a pattern, 1,000 for a number in `{n,m}`, 200 groups with a number, 200 groups of any kind inside each other, 20,000 instructions. The number of instructions is computed before they are made, so `(a{1000}){1000}` is refused at once.

## 5. Date

A `Date` is a whole number of milliseconds since the beginning of 1970 in UTC and does not change. It lies between -8,640,000,000,000,000 and 8,640,000,000,000,000. The calendar is computed in Tsonic with whole numbers. `Date.parse` reads `YYYY-MM-DD` and `YYYY-MM-DDTHH:MM`, with `:SS` and `.` and one to nine digits if wanted, and a zone, `Z`, `+HH:MM` or `-HH:MM`, for a text with a time. The zone is taken into account before the limits are checked. A text without a zone is read only if it has no time, and means UTC. Digits behind the milliseconds are cut off before anything is computed, so `1969-12-31T23:59:59.9999Z` is -1. Years are taken as they are written, also in `UTC`: 99 is the year 99 and not 1999 as in JavaScript. Years have four digits, or a sign and six. Everything else, and a day that does not exist, is `null`. Local time and names of zones are not offered.

## 6. Tests

`contract/cases/<module>/<name>.ts` has `main`, and `<name>.out` its output. The cases run with the library built by the compiler. For functions with the same rules in JavaScript, a second run uses the ones of Node.
