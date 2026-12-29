/* =========================================
   WORLD ONLINE TOOLS
   CODE TOOLS MODULE
========================================= */

/* =========================================
   ELEMENT HELPERS
========================================= */

function getCodeInput() {
    const input = document.getElementById("codeInput")
        || document.getElementById("textInput");

    if (!input) {
        alert("Please enter your code first.");
        return null;
    }

    return input;
}

function downloadCodeFile(content, filename, type = "text/plain") {
    const blob = new Blob([content], {
        type: `${type};charset=utf-8`
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* =========================================
   BASIC CODE FORMATTER
========================================= */

function formatSourceCode(code) {
    let result = "";
    let indent = 0;
    let inString = false;
    let quote = "";
    let escape = false;

    const increaseIndent = () => {
        indent++;
    };

    const decreaseIndent = () => {
        indent = Math.max(0, indent - 1);
    };

    const indentation = () => "    ".repeat(indent);

    for (let i = 0; i < code.length; i++) {
        const char = code[i];
        const next = code[i + 1];

        if (inString) {
            result += char;

            if (escape) {
                escape = false;
            } else if (char === "\\") {
                escape = true;
            } else if (char === quote) {
                inString = false;
            }

            continue;
        }

        if (
            char === '"' ||
            char === "'" ||
            char === "`"
        ) {
            inString = true;
            quote = char;
            result += char;
            continue;
        }

        if (char === "{") {
            result = result.trimEnd();
            result += " {\n";
            increaseIndent();
            result += indentation();
        } else if (char === "}") {
            result = result.trimEnd();
            result += "\n";
            decreaseIndent();
            result += indentation() + "}";
            if (next && next !== ";" && next !== "," && next !== ")") {
                result += "\n";
                result += indentation();
            }
        } else if (char === ";") {
            result += ";\n" + indentation();
        } else if (char === ",") {
            result += ", ";
        } else if (char === "\n" || char === "\r") {
            if (!result.endsWith("\n")) {
                result += "\n" + indentation();
            }
        } else {
            result += char;
        }
    }

    return result
        .split("\n")
        .map(line => line.trimEnd())
        .join("\n")
        .trim();
}

/* =========================================
   HTML FORMATTER
========================================= */

export function formatHTML() {
    const input = getCodeInput();
    if (!input) return;

    const formatted = input.value
        .replace(/>\s*</g, ">\n<")
        .replace(/^\s+|\s+$/g, "")
        .split("\n")
        .map(line => line.trim())
        .join("\n");

    input.value = formatted;

    alert("HTML formatting completed.");

    return formatted;
}

/* =========================================
   CSS FORMATTER
========================================= */

export function formatCSS() {
    const input = getCodeInput();
    if (!input) return;

    const formatted = formatSourceCode(input.value);

    input.value = formatted;

    alert("CSS formatting completed.");

    return formatted;
}

/* =========================================
   JAVASCRIPT FORMATTER
========================================= */

export function formatJavaScript() {
    const input = getCodeInput();
    if (!input) return;

    const formatted = formatSourceCode(input.value);

    input.value = formatted;

    alert("JavaScript formatting completed.");

    return formatted;
}

/* =========================================
   JSON FORMATTER
========================================= */

export function formatJSON() {
    const input = getCodeInput();
    if (!input) return;

    try {
        const formatted = JSON.stringify(
            JSON.parse(input.value),
            null,
            4
        );

        input.value = formatted;

        alert("JSON formatting completed.");

        return formatted;
    } catch (error) {
        alert("Invalid JSON. Please check your code.");
        return null;
    }
}

/* =========================================
   CODE MINIFIER
========================================= */

export function minifyCode() {
    const input = getCodeInput();
    if (!input) return;

    const code = input.value;

    const minified = code
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/^\s*\/\/.*$/gm, "")
        .replace(/\s+/g, " ")
        .replace(/\s*([{}:;,])\s*/g, "$1")
        .trim();

    input.value = minified;

    alert("Code minification completed.");

    return minified;
}

/* =========================================
   HTML ENCODER
========================================= */

export function encodeHTML() {
    const input = getCodeInput();
    if (!input) return;

    const encoded = input.value.replace(
        /[&<>"']/g,
        character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]
    );

    input.value = encoded;

    return encoded;
}

/* =========================================
   HTML DECODER
========================================= */

export function decodeHTML() {
    const input = getCodeInput();
    if (!input) return;

    const parser = document.createElement("textarea");

    parser.innerHTML = input.value;

    input.value = parser.value;

    return input.value;
}

/* =========================================
   BASE64 ENCODER
========================================= */

export function encodeBase64() {
    const input = getCodeInput();
    if (!input) return;

    try {
        const bytes = new TextEncoder().encode(input.value);

        let binary = "";

        bytes.forEach(byte => {
            binary += String.fromCharCode(byte);
        });

        const encoded = btoa(binary);

        input.value = encoded;

        return encoded;
    } catch (error) {
        alert("Base64 encoding failed.");
        return null;
    }
}

/* =========================================
   BASE64 DECODER
========================================= */

export function decodeBase64() {
    const input = getCodeInput();
    if (!input) return;

    try {
        const binary = atob(input.value.trim());

        const bytes = Uint8Array.from(
            binary,
            character => character.charCodeAt(0)
        );

        const decoded = new TextDecoder(
            "utf-8",
            { fatal: true }
        ).decode(bytes);

        input.value = decoded;

        return decoded;
    } catch (error) {
        alert("Invalid Base64 text.");
        return null;
    }
}

/* =========================================
   CODE VALIDATOR
========================================= */

export function validateCode() {
    const input = getCodeInput();
    if (!input) return;

    const code = input.value.trim();

    if (!code) {
        alert("Please enter code first.");
        return;
    }

    try {
        JSON.parse(code);

        alert("Valid JSON code.");

        return {
            valid: true,
            type: "JSON"
        };
    } catch (jsonError) {
        // Check JavaScript syntax without executing the code.
        try {
            new Function(code);

            alert("JavaScript syntax appears valid.");

            return {
                valid: true,
                type: "JavaScript"
            };
        } catch (jsError) {
            alert(
                "Code validation failed:\n" +
                jsError.message
            );

            return {
                valid: false,
                error: jsError.message
            };
        }
    }
}

/* =========================================
   DOWNLOAD CODE
========================================= */

export function downloadCode() {
    const input = getCodeInput();
    if (!input) return;

    const filename = prompt(
        "Enter file name:",
        "my-code.txt"
    );

    if (!filename) return;

    downloadCodeFile(
        input.value,
        filename
    );

    return true;
}

/* =========================================
   COPY CODE
========================================= */

export async function copyCode() {
    const input = getCodeInput();
    if (!input) return;

    try {
        await navigator.clipboard.writeText(input.value);

        alert("Code copied successfully!");

        return true;
    } catch (error) {
        alert("Unable to copy code.");
        return false;
    }
}

/* =========================================
   CLEAR CODE
========================================= */

export function clearCode() {
    const input = getCodeInput();
    if (!input) return;

    if (!confirm("Are you sure you want to clear the code?")) {
        return;
    }

    input.value = "";

    return true;
}

console.log("World Online Tools: Code Tools Module Loaded");
