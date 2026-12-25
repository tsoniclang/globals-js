// Compares the signatures in docs/scope.md with the exports in src, for each module and in both directions.
//   node test/contract/scope.mjs
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, posix, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const provider = resolve(process.env.TSONIC_PROVIDER ?? root);
const installed = JSON.parse(readFileSync(join(provider, "tsonic.json"), "utf8"));
const mojo = installed.targets.includes("mojo");

function fieldOrder(members) {
    const fields = new Map();
    for (const line of members) {
        const field = line.match(/^(\w+): (?:static )?(?:readonly )?(\w+): /);
        if (field) {
            if (!fields.has(field[1])) fields.set(field[1], []);
            fields.get(field[1]).push(field[2]);
        }
    }
    return fields;
}

// The source and the inventory use a line per public declaration or member.
// Resolve named re-exports before comparing signatures, including every overload.
const plain = text => text.trim().replace(/\s+/g, " ").replace(/\( /g, "(").replace(/ \)/g, ")").replace(/^(?:public )?(?:async )?/, "");
const modules = new Map();
const key = (file, start, slot) => `${file}:${start}:${slot}`;

function publicRows(path) {
    return [...exportsOf(path).values()].flat();
}

function exportsOf(path, parents = []) {
    if (modules.has(path)) return modules.get(path);
    assert(!parents.includes(path), "Cyclic re-export in " + path);
    const text = readFileSync(join(provider, "src", path + ".ts"), "utf8");
    const found = new Map();
    function add(name, signatures) {
        if (!found.has(name)) found.set(name, []);
        found.get(name).push(...signatures);
    }
    function declaration(name, text, start = null, slot = null) {
        const file = path + ".ts";
        const id = start === null ? null : key(file, start, slot);
        add(name, [{ text, file, id, signature: text }]);
    }
    for (const { index } of text.matchAll(/^export\s/gm)) {
        const source = text.slice(index + 7);
        const reexport = source.match(/^(?:type )?\{([^}]+)\}\s+from "([.][^"]+)";/);
        if (reexport) {
            const origin = exportsOf(posix.join(posix.dirname(path), reexport[2]), [...parents, path]);
            for (const name of reexport[1].split(",").map(item => item.trim()).filter(Boolean)) {
                const [before, after = before] = name.split(/\s+as\s+/);
                assert(origin.has(before), path + " forwards an unknown name " + before);
                add(after, origin.get(before).map(row => ({
                    ...row, text: row.text.replace(/^(function |class |interface |type )?\w+/, (_, kind) => (kind ?? "") + after)
                })));
            }
            continue;
        }
        const alias = source.match(/^type (\w+) =\s+[^;]+;/);
        if (alias) {
            declaration(alias[1], plain(alias[0].slice(0, -1)));
            continue;
        }
        const constant = source.match(/^const (\w+): [^;]+;/);
        if (constant) {
            declaration(constant[1], plain(constant[0].slice(0, -1)), index);
            continue;
        }
        const [, kind, name] = source.match(/^(?:async )?(function|class|interface) (\w+)/) ?? assert.fail(path + " unrecognized export " + source.split("\n")[0]);
        const open = source.indexOf("{");
        assert(open > 0, path + " missing declaration body for " + name);
        declaration(name, plain(source.slice(0, open)), kind === "function" ? index : null);
        if (kind === "function") continue;
        const end = source.indexOf("\n}", open);
        assert(end > open, path + " missing class end for " + name);
        const body = source.slice(open + 1, end);
        let slot = 0;
        const at = text.length - source.length + open + 1;
        for (const match of body.matchAll(/^ {4}(?:@drop\r?\n {4})?(?!\s|\}|\)|private |\/\/|@)([^{;]+)[{;]/gm)) {
            const header = name + ": " + plain(match[1]);
            if (kind === "interface") declaration(name, header, text.length - source.length + "interface ".length, slot++);
            else {
                const field = match[1].match(/^((?:(?:public|readonly) )*)\w+: /);
                declaration(name, header, at + match.index + 4 + (field?.[1].length ?? 0));
            }
        }
    }
    modules.set(path, found);
    return found;
}

const folder = join(root, "docs/scope");
const pages = [join(root, "docs/scope.md"), ...readdirSync(folder).filter(file => file.endsWith(".md")).sort().map(file => join(folder, file))];
const page = pages.map(file => readFileSync(file, "utf8")).join("\n");
const groups = new Map();
for (const section of page.split(/^## /m)) {
    const heading = section.match(/^([\w/]+)\.ts\n/);
    if (!heading) continue;
    const members = [];
    let owner;
    for (const line of section.split("\n").filter(line => line.startsWith("    "))) {
        const text = plain(line).replace(/;$/, "");
        if (owner && text === "}") owner = undefined;
        else if (owner) members.push(owner + ": " + text);
        else if (text.startsWith("export function ") || text.startsWith("export type ")) members.push(text.slice(7));
        else {
            const [, name] = text.match(/^export class (\w+)(?: implements [\w, ]+)? \{$/) ?? assert.fail("Unexpected signature " + text);
            members.push(text.slice(7, -2));
            owner = name;
        }
    }
    assert(!owner, "Unclosed class " + owner);
    assert(!groups.has(heading[1]), "Duplicate section " + heading[1]);
    groups.set(heading[1], members);
}
if (mojo) {
    // The observers and decoder belong to the remaining web groups. Locale formatting needs Intl.
    const enabled = ["console", "math", "number", "base64", "uri", "text", "date", "performance", "url"];
    for (const [path, members] of groups) {
        if (!enabled.includes(path)) groups.delete(path);
        else groups.set(path, members.filter(line => !/^(?:class )?(?:PerformanceObserver\w*|TextDecoder)(?:[: ]|$)|^Date: toLocale/.test(line)));
    }
}
const { internal = [] } = installed;
const files = readdirSync(join(provider, "src"), { recursive: true })
    .filter(path => path.endsWith(".ts")).map(path => path.replaceAll("\\", "/").slice(0, -3));
assert.deepEqual(files.sort(), ["globals", ...internal, ...groups.keys()].sort(), "Public and private modules");
function compare(path, wanted) {
    const actual = publicRows(path).map(row => row.text);
    assert.equal(new Set(actual).size, actual.length, path + " duplicate signature");
    assert.deepEqual(fieldOrder(actual), fieldOrder(wanted), path + " public field order");
    assert.deepEqual(actual.sort(), wanted.toSorted(), path + " exports and docs/scope.md");
}
for (const [path, wanted] of groups) compare(path, wanted);
const globals = [...groups].filter(([path]) => path !== "intl").flatMap(([, members]) => members);
if (groups.has("intl")) console.log(groups.get("intl").length + " public signatures and members in js:intl");
compare("globals", globals);
console.log(globals.length + " public signatures and members in js:globals");

// Multiple names for one declaration share its test and its outstanding entry.
export function checkUses(rows) {
    const declarations = new Map();
    for (const path of ["globals", "intl"]) {
        for (const row of publicRows(path)) if (row.id !== null) declarations.set(row.id, row);
    }
    const used = new Set(rows.filter(row => row.instance === installed.name).map(row => key(row.module, row.start, row.slot)));
    const outstanding = new Map();
    let covered = 0;
    for (const { id, file, signature } of declarations.values()) {
        if (used.has(id)) {
            covered++;
            continue;
        }
        if (!outstanding.has(file)) outstanding.set(file, []);
        outstanding.get(file).push(signature);
    }
    const missing = [...outstanding.keys()].sort().map(file => [file, outstanding.get(file).sort()]);
    console.log(`${covered} of ${declarations.size} public declarations used, ${declarations.size - covered} outstanding`);
    const listed = JSON.parse(readFileSync(join(root, "test/contract/uncovered.json"), "utf8"));
    assert.deepEqual(missing, listed, "Uncovered declarations differ from test/contract/uncovered.json");
}
