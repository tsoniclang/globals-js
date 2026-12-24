# The installed globals library

A program imports `js:globals` from the installed package. The export list
comes from `src/globals.ts`. Internationalization has a separate public module
`js:intl` with its own standard class names. The compiler has no cases for these names.
The [current scope](scope.md) and the [module designs](web/overview.md)
describe the existing and proposed declarations respectively. An unchanged
signature repeated in a proposal identifies the existing member. Each
implemented group moves into checked scope before release.

## Responsibilities

The public types, ownership, error conditions and specified results are common
to every implementation of this package. JavaScript uses the host's math,
clock, time zone, encoder, network stack, event loop, cryptographic providers
and internationalization data. Unspecified results may depend on the host.
There is no Node library dependency. A program needing Node streams or worker
entry points imports those modules separately.

The language owns text, numeric types, collections, regular expressions,
task scheduling and cleanup. JSON belongs to a separate package. DOM trees,
browser navigation, JavaScript evaluation and arbitrary prototype manipulation
cannot be expressed as portable globals. No module changes the process, starts
work or installs listeners when loaded.

The [common design](design.md) governs the native boundary. The web group
owns declarations, native functions, rules and cases in this worktree. Up to
four workers across the two libraries run through pi using DeepSeek v4.1
Flash 1214 at high effort. The integrator reviews all diffs and their necessity,
checks the interface against the other groups and tests complete groups
with the JavaScript compiler. Missing compiler support goes to its owner
with an example. Review precedes implementation. The final verification uses
the final compiler.
