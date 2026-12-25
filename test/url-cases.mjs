// The portable target uses the same data. Node supplies the expected URL result.
import { pairs, changes } from "../contract/cases/url/urls.mjs";

export function urlCases() {
    const lines = ['import { URL, console } from "js:globals";', "export function main(): void {"];
    const output = [];
    for (const [text, base] of pairs) {
        const args = base === null ? [text] : [text, base];
        const inputs = args.map(x => JSON.stringify(x)).join(", ");
        const url = URL.parse(...args);
        lines.push("    {", "        const url = URL.parse(" + inputs + ");",
            "        if (URL.canParse(" + inputs + ') !== (url !== null)) throw new Error("canParse");',
            '        console.log(url === null ? "<invalid>" : url.href());', "    }");
        output.push(url === null ? "<invalid>" : url.href);
    }
    for (const [start, field, value] of changes) {
        const url = new URL(start);
        url[field] = value;
        const setter = "set" + field[0].toUpperCase() + field.slice(1);
        lines.push("    {", "        let url = new URL(" + JSON.stringify(start) + ");",
            "        url." + setter + "(" + JSON.stringify(value) + ");",
            "        console.log(url.href());", "    }");
        output.push(url.href);
    }
    return { source: lines.join("\n") + "\n}\n", expected: output.join("\n") + "\n" };
}
