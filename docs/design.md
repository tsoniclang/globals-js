# Design

[Scope](scope.md)

What a library is, and which contents this one has, is in the specification of Tsonic, [part 16](https://github.com/tsoniclang/tsonic/blob/main/spec/current/lld/16-our-libraries.md). This page has only what belongs to this library.

## 1. Rules

- The names are those of JavaScript. If a function has the name of one in JavaScript, it has its meaning too, as far as this page does not say something else. The differences are in sections 3 and 5. Where the scope says `| null`, that stands for "there is no result". The results of `Math` stay numbers, with `NaN`, the infinities and negative zero.
- The library is written in Tsonic. Native code is only what the platform alone can do: a clock, the output, and the functions of `Math`. Each native function has its rules in `<name>.rules.json`.
- No code runs when a module is loaded.
- A name of the language, such as `Map`, is never declared here.
- `Math` and `console` are classes with static functions and a private constructor. A class of Tsonic has no static fields, so `Math.PI` and `Math.E` do not exist.

## 2. Directory structure

The complete list. A file is added here first.

    tsonic.json                name and targets
    package.json               @tsonic/globals-js
    docs/
      design.md                this file
      scope.md                 every exported declaration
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
    contract/cases/            programs with their expected output, the same for every platform
    test/
      run.mjs                  builds and runs the cases, and compares their output

## 3. JSON

Not supported. A program that needs it uses a library.

## 4. Regular expressions

They belong to the language: `/…/`, `RegExp` and `Match`. The rules are in part 19 of the design of the compiler. This library has nothing for them.

## 5. Date

A `Date` is a whole number of milliseconds since the beginning of 1970 in UTC and does not change. It lies between -8,640,000,000,000,000 and 8,640,000,000,000,000. The calendar is computed in Tsonic with whole numbers. `Date.parse` reads `YYYY-MM-DD` and `YYYY-MM-DDTHH:MM`, with `:SS` and `.` and one to nine digits if wanted, and a zone, `Z`, `+HH:MM` or `-HH:MM`, for a text with a time. The zone is taken into account before the limits are checked. A text without a zone is read only if it has no time, and means UTC. Digits behind the milliseconds are cut off before anything is computed, so `1969-12-31T23:59:59.9999Z` is -1. Years are taken as they are written, also in `UTC`: 99 is the year 99 and not 1999 as in JavaScript. Years have four digits, or a sign and six. Everything else, and a day that does not exist, is `null`. Local time and names of zones are not offered.

## 6. Tests

`contract/cases/<module>/<name>.ts` has `main`, and `<name>.out` its output. `contract/cases/programs` has longer programs that use many parts of the language together, such as a parser, a table and undo and redo. The first line says what each of them covers. The cases run with the library built by the compiler.
