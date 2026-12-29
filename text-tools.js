"use strict";

/* =========================================
   WORLD ONLINE TOOLS
   TEXT TOOLS MODULE
   Founder: Faheem Baloch
========================================= */

const TEXT_API = {
    translate: "https://api.mymemory.translated.net/get",
    qr: "https://api.qrserver.com/v1/create-qr-code/",
    currency: "https://open.er-api.com/v6/latest/"
};

/* =========================================
   1. ELEMENTS
========================================= */

function getTextElement(id = "textInput") {
    return document.getElementById(id);
}

function getTextValue() {
    const input = getTextElement();

    if (!input) {
        alert("Text input box not found.");
        return null;
    }

    return input.value;
}

/* =========================================
   2. DOWNLOAD FILE
========================================= */

function downloadTextFile(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 3000);
}

export function downloadText() {
    const text = getTextValue();

    if (text === null) return false;

    if (!text.trim()) {
        alert("Please enter some text.");
        return false;
    }

    const blob = new Blob(
        [text],
        { type: "text/plain;charset=utf-8" }
    );

    downloadTextFile(blob, "world-online-tools.txt");

    return true;
}

/* =========================================
   3. WORD COUNTER
========================================= */

export function countWords() {
    const text = getTextValue();

    if (text === null) return;

    const trimmed = text.trim();

    const words = trimmed
        ? trimmed.split(/\s+/u).length
        : 0;

    const characters = [...text].length;

    const charactersWithoutSpaces =
        [...text.replace(/\s/gu, "")].length;

    const sentences = trimmed
        ? trimmed.split(/[.!?۔؟]+/u)
            .filter(item => item.trim()).length
        : 0;

    const paragraphs = trimmed
        ? trimmed.split(/\n\s*\n/u)
            .filter(item => item.trim()).length
        : 0;

    alert(
        "TEXT STATISTICS\n\n" +
        "Words: " + words + "\n" +
        "Characters: " + characters + "\n" +
        "Characters without spaces: " + charactersWithoutSpaces + "\n" +
        "Sentences: " + sentences + "\n" +
        "Paragraphs: " + paragraphs
    );

    return {
        words,
        characters,
        charactersWithoutSpaces,
        sentences,
        paragraphs
    };
}

/* =========================================
   4. CHARACTER COUNTER
========================================= */

export function countCharacters() {
    const text = getTextValue();

    if (text === null) return;

    const total = [...text].length;

    const withoutSpaces =
        [...text.replace(/\s/gu, "")].length;

    alert(
        "Characters: " + total +
        "\nWithout spaces: " + withoutSpaces
    );

    return { total, withoutSpaces };
}

/* =========================================
   5. SENTENCE COUNTER
========================================= */

export function countSentences() {
    const text = getTextValue();

    if (text === null) return;

    const trimmed = text.trim();

    const sentences = trimmed
        ? trimmed.split(/[.!?۔؟]+/u)
            .filter(item => item.trim()).length
        : 0;

    alert("Total sentences: " + sentences);

    return sentences;
}

/* =========================================
   6. TRANSLATOR
========================================= */

export async function translateText() {
    const input = getTextElement();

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
        "Source language code:\nExamples: en, ur, ar",
        "en"
    );

    if (!source) return;

    const target = prompt(
        "Target language code:\nExamples: ur, en, ar",
        "ur"
    );

    if (!target) return;

    if (
        !/^[a-z]{2,3}(-[a-z]{2,4})?$/i.test(source.trim()) ||
        !/^[a-z]{2,3}(-[a-z]{2,4})?$/i.test(target.trim())
    ) {
        alert("Please enter valid language codes.");
        return;
    }

    try {
        const url = new URL(TEXT_API.translate);

        url.searchParams.set("q", text);
        url.searchParams.set(
            "langpair",
            source.trim() + "|" + target.trim()
        );

        const response = await fetch(url, {
            signal: AbortSignal.timeout(20000)
        });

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

        const translated =
            data.responseData.translatedText;

        input.value = translated;

        alert("Translation completed!");

        return translated;

    } catch (error) {
        console.error("Translation error:", error);

        alert(
            "Translation failed. Check your internet connection or try again."
        );

        return null;
    }
}

/* =========================================
   7. QR CODE GENERATOR
========================================= */

export async function generateQR() {
    const text = prompt(
        "Enter text or website URL for QR code:"
    );

    if (!text || !text.trim()) return;

    try {
        const url = new URL(TEXT_API.qr);

        url.searchParams.set("size", "500x500");
        url.searchParams.set("format", "png");
        url.searchParams.set("data", text.trim());

        const response = await fetch(url, {
            signal: AbortSignal.timeout(20000)
        });

        if (!response.ok) {
            throw new Error("QR generation failed.");
        }

        const blob = await response.blob();

        if (!blob.type.startsWith("image/")) {
            throw new Error("Invalid QR response.");
        }

        downloadTextFile(
            blob,
            "world-online-tools-qr.png"
        );

        alert("QR code downloaded!");

        return true;

    } catch (error) {
        console.error("QR error:", error);

        alert("Unable to generate QR code. Please try again.");

        return false;
    }
}

/* =========================================
   8. CURRENCY CONVERTER
========================================= */

export async function convertCurrency() {
    const amountInput = prompt("Enter amount:", "100");

    if (amountInput === null) return;

    const amount = Number(amountInput);

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Enter a valid positive amount.");
        return;
    }

    const from = prompt(
        "From currency (USD, IQD, PKR):",
        "USD"
    );

    if (!from) return;

    const to = prompt(
        "To currency (USD, IQD, PKR):",
        "PKR"
    );

    if (!to) return;

    const source = from.trim().toUpperCase();
    const target = to.trim().toUpperCase();

    if (
        !/^[A-Z]{3}$/.test(source) ||
        !/^[A-Z]{3}$/.test(target)
    ) {
        alert("Enter valid three-letter currency codes.");
        return;
    }

    try {
        const response = await fetch(
            TEXT_API.currency + encodeURIComponent(source),
            { signal: AbortSignal.timeout(20000) }
        );

        if (!response.ok) {
            throw new Error("Currency service unavailable.");
        }

        const data = await response.json();

        if (data.result !== "success") {
            throw new Error("Currency data unavailable.");
        }

        const rate = data.rates?.[target];

        if (!Number.isFinite(rate)) {
            throw new Error("Currency not supported.");
        }

        const result = amount * rate;

        alert(
            amount + " " + source +
            " = " + result.toFixed(2) + " " + target +
            "\n\nExchange rate: " + rate +
            "\n\nRates are indicative and may change."
        );

        return {
            amount,
            from: source,
            to: target,
            rate,
            result
        };

    } catch (error) {
        console.error("Currency error:", error);

        alert("Currency conversion failed. Try again later.");

        return null;
    }
}

/* =========================================
   9. TEXT FORMATTER
========================================= */

export function formatText() {
    const input = getTextElement();

    if (!input) return;

    input.value = input.value
        .replace(/[ \t]+/g, " ")
        .replace(/\n{3,}/g, "\n\n")
        .trim();

    alert("Text formatted successfully!");

    return input.value;
}

/* =========================================
   10. JSON FORMATTER
   Separate name to prevent function conflict
========================================= */

export function formatJSONText() {
    const input = getTextElement();

    if (!input) return;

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
        alert("Invalid JSON. Please check your input.");

        return null;
    }
}

/* =========================================
   11. UPPERCASE
========================================= */

export function textUppercase() {
    const input = getTextElement();

    if (!input) return;

    input.value = input.value.toUpperCase();

    return input.value;
}

/* =========================================
   12. LOWERCASE
========================================= */

export function textLowercase() {
    const input = getTextElement();

    if (!input) return;

    input.value = input.value.toLowerCase();

    return input.value;
}

/* =========================================
   13. TITLE CASE
========================================= */

export function textTitleCase() {
    const input = getTextElement();

    if (!input) return;

    input.value = input.value.replace(
        /\p{L}[\p{L}\p{M}]*/gu,
        word =>
            word.charAt(0).toLocaleUpperCase() +
            word.slice(1).toLocaleLowerCase()
    );

    return input.value;
}

/* =========================================
   14. REMOVE EXTRA SPACES
========================================= */

export function removeExtraSpaces() {
    const input = getTextElement();

    if (!input) return;

    input.value = input.value
        .replace(/[ \t]+/g, " ")
        .replace(/\n{3,}/g, "\n\n")
        .trim();

    alert("Extra spaces removed.");

    return input.value;
}

/* =========================================
   15. REVERSE TEXT
========================================= */

export function reverseText() {
    const input = getTextElement();

    if (!input) return;

    input.value = [...input.value].reverse().join("");

    return input.value;
}

/* =========================================
   16. TEXT TO SPEECH
========================================= */

export function textToSpeech() {
    const input = getTextElement();

    if (!input) return;

    const text = input.value.trim();

    if (!text) {
        alert("Enter text first.");
        return;
    }

    if (!("speechSynthesis" in window)) {
        alert("Text to speech is not supported.");
        return;
    }

    window.speechSynthesis.cancel();

    const utterance =
        new SpeechSynthesisUtterance(text);

    utterance.lang = prompt(
        "Speech language code:",
        "en-US"
    ) || "en-US";

    window.speechSynthesis.speak(utterance);

    return true;
}

/* =========================================
   17. STOP SPEECH
========================================= */

export function stopTextSpeech() {
    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }
}

/* =========================================
   18. SPEECH TO TEXT
========================================= */

export function speechToText() {
    const input = getTextElement();

    if (!input) return;

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert("Speech recognition is not supported in this browser.");
        return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = prompt(
        "Speech recognition language:",
        "en-US"
    ) || "en-US";

    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = event => {
        const transcript =
            event.results[0][0].transcript;

        input.value +=
            (input.value ? " " : "") + transcript;
    };

    recognition.onerror = event => {
        console.error("Speech recognition:", event.error);

        alert("Speech recognition failed: " + event.error);
    };

    try {
        recognition.start();
    } catch (error) {
        console.error(error);
        alert("Unable to start speech recognition.");
    }
}

/* =========================================
   19. CLEAR TEXT
========================================= */

export function clearText() {
    const input = getTextElement();

    if (!input) return;

    input.value = "";
    input.focus();

    return true;
}

/* =========================================
   20. META TAG GENERATOR
========================================= */

function escapeMeta(value) {
    return String(value).replace(
        /[&<>"']/g,
        character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]
    );
}

export function generateMeta() {
    const title = prompt("Enter website title:");

    if (!title) return;

    const description = prompt(
        "Enter website description:"
    );

    if (!description) return;

    const keywords = prompt(
        "Enter keywords separated by commas:"
    ) || "";

    const meta =
        `<title>${escapeMeta(title)}</title>\n` +
        `<meta name="description" content="${escapeMeta(description)}">\n` +
        `<meta name="keywords" content="${escapeMeta(keywords)}">\n` +
        `<meta name="viewport" content="width=device-width, initial-scale=1.0">\n` +
        `<meta property="og:title" content="${escapeMeta(title)}">\n` +
        `<meta property="og:description" content="${escapeMeta(description)}">\n`;

    const blob = new Blob(
        [meta],
        { type: "text/html;charset=utf-8" }
    );

    downloadTextFile(
        blob,
        "world-online-tools-meta.html"
    );

    return meta;
}

/* =========================================
   21. MODULE STATUS
========================================= */

export function getTextToolsStatus() {
    return {
        module: "Text Tools",
        loaded: true,

        features: [
            "Word Counter",
            "Character Counter",
            "Sentence Counter",
            "Translator",
            "QR Generator",
            "Currency Converter",
            "Text Formatter",
            "JSON Formatter",
            "Uppercase",
            "Lowercase",
            "Title Case",
            "Remove Extra Spaces",
            "Reverse Text",
            "Text To Speech",
            "Speech To Text",
            "Text Download",
            "Meta Generator",
            "Clear Text"
        ]
    };
}

/* =========================================
   22. MODULE READY
========================================= */

console.log(
    "World Online Tools: Text Tools Module Loaded."
);
