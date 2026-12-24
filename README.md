# globals-js

The library `js:globals` for programs in [Tsonic](https://github.com/tsoniclang/tsonic) that run on JavaScript.

| Name | Contents |
| --- | --- |
| `console` | `log` and `error` for a text |
| `Math` | functions for `float64` |
| `Date` | a time in milliseconds since 1970, its parts in UTC, and its text in ISO 8601 |
| `encodeURIComponent`, `decodeURIComponent` | a part of an address as text |

[Scope](docs/scope.md) lists every function. [Regular expressions](https://github.com/tsoniclang/tsonic/blob/main/docs/handbook/regular-expressions.md) belong to the language and are not part of this library.

## Use

```sh
npm install @tsonic/globals-js
```

```ts
import { Date, Math, console } from "js:globals";

export function main(): void {
    console.log(`${Math.sqrt(2.0)}`);
    console.log(new Date(0).toISOString());
}
```

With `ambient` in `tsonic.json`, the names need no import:

```json
{ "main": "src/main.ts", "targets": ["js"], "ambient": ["js:globals"] }
```

A name that the program declares or imports itself comes first.

## Tests

`contract/cases` has programs and their output. `npm test` builds each one with the command `tsonic-js`, runs it and compares the output. It needs an installed `tsonic-js`, or `TSONIC_JS` with the path of its start file, such as `../tsonic-js/dist/command/start.mjs`. A library for another platform with the same names has to give the same output.

[Design](docs/design.md) has the files, the rules and the limits.

## License

See [LICENSE](LICENSE).
