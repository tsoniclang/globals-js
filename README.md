# globals-js

A Tsonic program on JavaScript imports `js:globals` or `js:intl` from this package.
Use Node.js 26 starting with 26.13.1. The full test suite runs on Linux x64.
For the same imports on Mojo, use [`globals-mojo`](https://github.com/tsoniclang/globals-mojo).

| Module | Contents |
| --- | --- |
| `js:globals` | Console, Math, Number, Date, URI and base64 conversions, numeric parsing, structured cloning |
| `js:globals` | URLs, encoding, fetch and bodies, byte streams, WebSocket, events, cancellation |
| `js:globals` | Timers, performance, observers and Web Crypto |
| `js:intl` | Locale operations, formatters, collation, plural rules, display names and segmentation |

[Scope](docs/scope.md) lists every function. [Regular expressions](https://github.com/tsoniclang/tsonic/blob/main/docs/handbook/basics/regular-expressions.md) belong to the language and are not part of this library.

## Use

```sh
npm install --save-dev tsonic @tsonic/javascript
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

Run `npm install --no-save tsonic @tsonic/javascript` in this package. `npm test` builds each program in `contract/cases` with `tsonic build js`, runs it and compares the output. To use a local JavaScript build instead, set `TSONIC_JS` to the absolute path of its `dist/start.mjs` file.

For the full use check, put built `tsonic` and `tsonic-js` checkouts beside this repository, or set `TSONIC_ROOT` to the compiler checkout and `TSONIC_USES` to the JavaScript checkout’s `test/support/uses.mjs`.

[Design](docs/design.md) has the files, the rules and the limits.

## License

See [LICENSE](LICENSE).
