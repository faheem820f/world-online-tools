/* =========================================
   WORLD ONLINE TOOLS
   TEXT TOOLS MODULE
========================================= */

const TEXT_API = {
    translate: "https://api.mymemory.translated.net/get",
    qr: "https://api.qrserver.com/v1/create-qr-code/",
    currency: "https://open.er-api.com/v6/latest/"
};

/* =========================================
   GET ELEMENT
========================================= */

function getTextElement(id) {
    return document.getElementById(id);
}

/* =========================================
   WORD COUNTER
========================================= */

export function countWords() {
    const input = getTextElement("textInput");

    if (!input) {
        alert("Text input box not found.");
        return;
    }

    const text = input.value.trim();
    const words = text ? text.split(/\s+/).length : 0;
    const characters = text.length;
    const sentences = text
        ? text.split(/[.!?۔]+/).filter(s => s.trim()).length
        : 0;

    const result = `
Words: ${words}
Characters: ${characters}
Sentences: ${sentences}
`;

    alert(result);

    return { words, characters, sentences };
}

/* =========================================
   CHARACTER COUNTER
========================================= */

export function countCharacters() {
    const input = getTextElement("textInput");

    if (!input) {
        alert("Text input box not found.");
        return;
    }

    const text = input.value;

    alert(`
Characters: ${text.length}
Characters without spaces: ${text.replace(/\s/g, "").length}
`);

    return text.length;
}

/* =========================================
   TEXT TRANSLATOR
========================================= */

export async function translateText() {
    const input = getTextElement("textInput");

    if (!input) {
        alert("Text input box not found.");
        return;
    }

    const text = input.value.trim();

    if (!text) {
        alert("Please enter text first.");
        return;
    }

    const source = prompt(
        "Enter source language code (example: en, ur, ar):",
        "en"
    );

    if (!source) return;

    const target = prompt(
        "Enter target language code (example: ur, en, ar):",
        "ur"
    );

    if (!target) return;

    try {
        const url = new URL(TEXT_API.translate);

        url.searchParams.set("q", text);
        url.searchParams.set("langpair", `${source}|${target}`);

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Translation service unavailable.");
        }

        const data = await response.json();

        if (
            data.responseStatus !== 200 ||
            !data.responseData?.translatedText
        ) {
            throw new Error("Translation failed.");
        }

        const translated = data.responseData.translatedText;

        input.value = translated;

        alert("Translation completed successfully!");

        return translated;

    } catch (error) {
        console.error(error);
        alert("Translation failed. Please try again later.");
    }
}

/* =========================================
   QR CODE GENERATOR
========================================= */

export async function generateQR() {
    const text = prompt(
        "Enter text or website URL for QR code:"
    );

    if (!text) return;

    try {
        const url = new URL(TEXT_API.qr);

        url.searchParams.set("size", "500x500");
        url.searchParams.set("data", text);

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("QR generation failed.");
        }

        const blob = await response.blob();

        const downloadURL = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = downloadURL;
        link.download = "world-online-tools-qr.png";

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(downloadURL), 1000);

        alert("QR code downloaded!");

        return true;

    } catch (error) {
        console.error(error);
        alert("Unable to generate QR code.");
    }
}

/* =========================================
   CURRENCY CONVERTER
========================================= */

export async function convertCurrency() {
    const amount = Number(
        prompt("Enter amount:", "100")
    );

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }

    const from = prompt(
        "From currency (example: USD, IQD, PKR):",
        "USD"
    );

    if (!from) return;

    const to = prompt(
        "To currency (example: PKR, IQD, USD):",
        "PKR"
    );

    if (!to) return;

    try {
        const response = await fetch(
            `${TEXT_API.currency}${encodeURIComponent(from.toUpperCase())}`
        );

        if (!response.ok) {
            throw new Error("Currency service unavailable.");
        }

        const data = await response.json();

        const rate = data.rates?.[to.toUpperCase()];

        if (!rate) {
            throw new Error("Currency not supported.");
        }

        const result = amount * rate;

        alert(
            `${amount} ${from.toUpperCase()} = ${result.toFixed(2)} ${to.toUpperCase()}\n\nExchange rate: ${rate}`
        );

        return {
            amount,
            from: from.toUpperCase(),
            to: to.toUpperCase(),
            rate,
            result
        };

    } catch (error) {
        console.error(error);
        alert("Currency conversion failed. Try again later.");
    }
}

/* =========================================
   TEXT FORMATTER
========================================= */

export function formatText() {
    const input = getTextElement("textInput");

    if (!input) {
        alert("Text input box not found.");
        return;
    }

    const text = input.value;

    const formatted = text
        .replace(/[ \t]+/g, " ")
        .replace(/\n{3,}/g, "\n\n")
        .trim();

    input.value = formatted;

    alert("Text formatted successfully!");

    return formatted;
}

/* =========================================
   CODE FORMATTER
========================================= */

export function formatCode() {
    const input = getTextElement("textInput");

    if (!input) {
        alert("Text input box not found.");
        return;
    }

    try {
        const formatted = JSON.stringify(
            JSON.parse(input.value),
            null,
            4
        );

        input.value = formatted;

        alert("JSON formatted successfully!");

        return formatted;

    } catch (error) {
        alert("Invalid JSON. Please check your code.");
        return null;
    }
}

/* =========================================
   META TAG GENERATOR
========================================= */

export function generateMeta() {
    const title = prompt("Enter website title:");
    if (!title) return;

    const description = prompt("Enter website description:");
    if (!description) return;

    const keywords = prompt("Enter keywords separated by commas:");

    const meta = `
<title>${escapeMeta(title)}</title>
<meta name="description" content="${escapeMeta(description)}">
<meta name="keywords" content="${escapeMeta(keywords || "")}">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta property="og:title" content="${escapeMeta(title)}">
<meta property="og:description" content="${escapeMeta(description)}">
`;

    const blob = new Blob([meta], {
        type: "text/plain;charset=utf-8"
    });

    downloadTextFile(blob, "meta-tags.html");

    return meta;
}

function escapeMeta(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function downloadTextFile(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

console.log("World Online Tools: Text Tools Module Loaded");
