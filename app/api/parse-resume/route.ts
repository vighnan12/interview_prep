import { NextResponse } from "next/server";
import { createRequire } from "module";
const require = createRequire(import.meta.url);

// Polyfills for pdf-parse
if (typeof Promise.withResolvers === "undefined") {
    // @ts-ignore
    Promise.withResolvers = function () {
        let resolve, reject;
        const promise = new Promise((res, rej) => {
            resolve = res;
            reject = rej;
        });
        return { promise, resolve, reject };
    };
}
// @ts-ignore
if (typeof global.DOMMatrix === "undefined") {
    // @ts-ignore
    global.DOMMatrix = class DOMMatrix { };
}
// @ts-ignore
if (typeof global.ImageData === "undefined") {
    // @ts-ignore
    global.ImageData = class ImageData { };
}
// @ts-ignore
if (typeof global.Path2D === "undefined") {
    // @ts-ignore
    global.Path2D = class Path2D { };
}

const pdfParseModule = require("pdf-parse");
// Handle both CommonJS and ESM default export scenarios
const pdfParse = typeof pdfParseModule === 'function' ? pdfParseModule : pdfParseModule.default;

export async function POST(req: Request) {
    try {
        const formData = await req.formData();
        const file = formData.get("file") as File;

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        let text = "";

        if (file.type === "application/pdf") {
            const arrayBuffer = await file.arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);
            const data = await pdfParse(buffer);
            text = data.text;
        } else if (file.type === "text/plain") {
            text = await file.text();
        } else {
            return NextResponse.json({ error: "Unsupported file type. Please upload a PDF or TXT file." }, { status: 400 });
        }

        return NextResponse.json({ text });
    } catch (error) {
        console.error("Error parsing resume:", error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : "Failed to parse resume" },
            { status: 500 }
        );
    }
}
