"use strict";

/* =========================================
   WORLD ONLINE TOOLS
   Main JavaScript File
   Founder: Faheem Baloch
========================================= */

const WOT = {
    workspace: document.getElementById("workspace"),
    toolsGrid: document.getElementById("toolsGrid"),
    toolSearch: document.getElementById("toolSearch")
};


/* =========================================
   COMMON FUNCTIONS
========================================= */

function showResult(title, content) {

    const workspace = document.getElementById("workspace");

    if (!workspace) {
        alert("Workspace not found.");
        return;
    }

    let result = document.getElementById("toolResult");

    if (!result) {
        result = document.createElement("div");
        result.id = "toolResult";
        workspace.appendChild(result);
    }

    result.innerHTML = `
        <div class="tool-result-box">
            <h3>${escapeHTML(title)}</h3>
            <div class="tool-result-content">${content}</div>
        </div>
    `;

    result.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
}


function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}


function downloadBlob(blob, filename) {

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1500);
}


function chooseFile(accept, callback) {

    const input = document.createElement("input");

    input.type = "file";
    input.accept = accept;

    input.onchange = () => {

        const file = input.files[0];

        if (file) {
            callback(file);
        }

    };

    input.click();
}


function readImageFile(file) {

    return new Promise((resolve, reject) => {

        if (!file.type.startsWith("image/")) {
            reject(new Error("Please select an image."));
            return;
        }

        const image = new Image();

        const url = URL.createObjectURL(file);

        image.onload = () => {
            URL.revokeObjectURL(url);
            resolve(image);
        };

        image.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error("Could not open image."));
        };

        image.src = url;

    });
}


function canvasToBlob(canvas, type = "image/png", quality = 0.9) {

    return new Promise((resolve, reject) => {

        canvas.toBlob(blob => {

            if (!blob) {
                reject(new Error("Image processing failed."));
                return;
            }

            resolve(blob);

        }, type, quality);

    });
}


function createCanvas(image, width, height) {

    const canvas = document.createElement("canvas");

    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");

    context.drawImage(image, 0, 0, width, height);

    return {
        canvas,
        context
    };
}


function imagePreview(url, filename) {

    return `
        <div style="margin-top:15px">
            <img
                src="${url}"
                alt="Processed image"
                style="max-width:100%;max-height:350px;border-radius:12px"
            >
            <p>${escapeHTML(filename)}</p>
        </div>
    `;
}


/* =========================================
   IMAGE TOOLS
========================================= */

async function processImage() {

    chooseFile("image/*", async file => {

        try {

            const image = await readImageFile(file);

            const canvas = createCanvas(
                image,
                image.naturalWidth,
                image.naturalHeight
            ).canvas;

            const blob = await canvasToBlob(canvas);

            downloadBlob(blob, "processed-image.png");

            showResult(
                "Image Processed",
                "Your image has been processed successfully."
            );

        } catch (error) {

            alert(error.message);

        }

    });

}


async function clearPhoto() {

    chooseFile("image/*", async file => {

        try {

            const image = await readImageFile(file);

            const canvas = createCanvas(
                image,
                image.naturalWidth,
                image.naturalHeight
            ).canvas;

            const blob = await canvasToBlob(canvas);

            downloadBlob(blob, "clean-image.png");

            showResult(
                "Image Ready",
                "Your image has been exported as PNG. This tool does not automatically remove objects or metadata."
            );

        } catch (error) {

            alert(error.message);

        }

    });

}


async function compressImage() {

    chooseFile("image/*", async file => {

        try {

            const image = await readImageFile(file);

            const canvas = createCanvas(
                image,
                image.naturalWidth,
                image.naturalHeight
            ).canvas;

            const blob = await canvasToBlob(
                canvas,
                "image/jpeg",
                0.65
            );

            downloadBlob(blob, "compressed-image.jpg");

            showResult(
                "Image Compressed",
                `
                    Original size: ${(file.size / 1024).toFixed(1)} KB
                    <br>
                    New size: ${(blob.size / 1024).toFixed(1)} KB
                `
            );

        } catch (error) {

            alert(error.message);

        }

    });

}


async function enhanceImage() {

    chooseFile("image/*", async file => {

        try {

            const image = await readImageFile(file);

            const canvas = document.createElement("canvas");

            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;

            const context = canvas.getContext("2d");

            context.filter =
                "brightness(1.08) contrast(1.12) saturate(1.08)";

            context.drawImage(image, 0, 0);

            const blob = await canvasToBlob(canvas);

            downloadBlob(blob, "enhanced-image.png");

            showResult(
                "Image Enhanced",
                "Basic brightness, contrast and color enhancement completed. This is not AI enhancement."
            );

        } catch (error) {

            alert(error.message);

        }

    });

}


async function resizeImage() {

    chooseFile("image/*", async file => {

        try {

            const widthInput = prompt(
                "Enter new image width in pixels:",
                "800"
            );

            if (widthInput === null) return;

            const width = Number(widthInput);

            if (!Number.isInteger(width) || width < 1 || width > 10000) {
                throw new Error("Enter a valid width.");
            }

            const image = await readImageFile(file);

            const height = Math.round(
                image.naturalHeight *
                (width / image.naturalWidth)
            );

            const canvas = createCanvas(
                image,
                width,
                height
            ).canvas;

            const blob = await canvasToBlob(canvas);

            downloadBlob(blob, "resized-image.png");

            showResult(
                "Image Resized",
                `New dimensions: ${width} × ${height} pixels`
            );

        } catch (error) {

            alert(error.message);

        }

    });

}


/* =========================================
   BACKGROUND REMOVER
========================================= */

async function removeBackground() {

    chooseFile("image/png,image/jpeg,image/webp", async file => {

        try {

            showResult(
                "Background Removal",
                "Loading background removal engine. Please wait..."
            );

            const module = await import(
                "https://esm.sh/@imgly/background-removal@1.7.0"
            );

            const removeBackgroundFunction =
                module.removeBackground;

            const result = await removeBackgroundFunction(file);

            downloadBlob(result, "background-removed.png");

            const previewURL = URL.createObjectURL(result);

            showResult(
                "Background Removed",
                imagePreview(previewURL, "background-removed.png")
            );

        } catch (error) {

            console.error(error);

            showResult(
                "Background Removal Failed",
                "Could not remove the background. Check your internet connection and try a smaller image."
            );

        }

    });

}


/* =========================================
   WORD COUNTER
========================================= */

function countWords() {

    showResult(
        "Word Counter",
        `
            <textarea
                id="wordCounterInput"
                placeholder="Write or paste your text here..."
                style="width:100%;min-height:150px;padding:12px"
            ></textarea>

            <div id="wordCounterStats" style="margin-top:15px">
                Words: 0 | Characters: 0
            </div>
        `
    );

    const input = document.getElementById("wordCounterInput");

    const stats = document.getElementById("wordCounterStats");

    input.addEventListener("input", () => {

        const text = input.value.trim();

        const words = text
            ? text.split(/\s+/).length
            : 0;

        const characters = input.value.length;

        const charactersNoSpaces =
            input.value.replace(/\s/g, "").length;

        stats.innerHTML = `
            Words: ${words}
            <br>
            Characters: ${characters}
            <br>
            Characters without spaces: ${charactersNoSpaces}
        `;

    });

}


/* =========================================
   LANGUAGE TRANSLATOR
========================================= */

async function convertLanguage() {

    showResult(
        "Language Translator",
        `
            <textarea
                id="translateInput"
                placeholder="Enter text..."
                style="width:100%;min-height:120px;padding:12px"
            ></textarea>

            <br><br>

            <input
                id="translateFrom"
                placeholder="Source language e.g. ur"
                value="ur"
            >

            <input
                id="translateTo"
                placeholder="Target language e.g. en"
                value="en"
            >

            <br><br>

            <button id="translateButton">Translate</button>

            <div id="translateOutput" style="margin-top:15px"></div>
        `
    );

    document.getElementById("translateButton")
        .addEventListener("click", async () => {

            const text = document.getElementById("translateInput").value;

            const from = document.getElementById("translateFrom").value.trim();

            const to = document.getElementById("translateTo").value.trim();

            const output = document.getElementById("translateOutput");

            if (!text.trim()) {
                output.textContent = "Please enter text.";
                return;
            }

            output.textContent = "Translating...";

            try {

                const url =
                    "https://api.mymemory.translated.net/get?q=" +
                    encodeURIComponent(text) +
                    "&langpair=" +
                    encodeURIComponent(from + "|" + to);

                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error("Translation service unavailable.");
                }

                const data = await response.json();

                if (!data.responseData) {
                    throw new Error("Translation failed.");
                }

                output.textContent =
                    data.responseData.translatedText;

            } catch (error) {

                output.textContent = error.message;

            }

        });

}


/* =========================================
   QR CODE GENERATOR
========================================= */

function generateQR() {

    showResult(
        "QR Code Generator",
        `
            <input
                id="qrInput"
                placeholder="Enter text or website URL"
                style="width:100%;padding:12px"
            >

            <br><br>

            <button id="qrButton">Generate QR Code</button>

            <div id="qrOutput" style="margin-top:20px"></div>
        `
    );

    document.getElementById("qrButton")
        .addEventListener("click", () => {

            const value = document.getElementById("qrInput").value.trim();

            const output = document.getElementById("qrOutput");

            if (!value) {
                output.textContent = "Please enter some text.";
                return;
            }

            const url =
                "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=" +
                encodeURIComponent(value);

            output.innerHTML = `
                <img
                    id="qrImage"
                    src="${url}"
                    alt="QR Code"
                    style="max-width:100%;width:300px"
                >

                <br><br>

                <button id="qrDownload">Download QR Code</button>
            `;

            document.getElementById("qrDownload")
                .addEventListener("click", async () => {

                    try {

                        const response = await fetch(url);

                        if (!response.ok) {
                            throw new Error("QR download failed.");
                        }

                        const blob = await response.blob();

                        downloadBlob(blob, "world-online-tools-qr.png");

                    } catch (error) {

                        alert(error.message);

                    }

                });

        });

}


/* =========================================
   CURRENCY CONVERTER
========================================= */

function convertCurrency() {

    showResult(
        "Currency Converter",
        `
            <input
                id="currencyAmount"
                type="number"
                min="0"
                placeholder="Amount"
                value="1"
            >

            <br><br>

            <input
                id="currencyFrom"
                placeholder="From e.g. USD"
                value="USD"
            >

            <input
                id="currencyTo"
                placeholder="To e.g. EUR"
                value="EUR"
            >

            <br><br>

            <button id="currencyButton">Convert</button>

            <div id="currencyOutput" style="margin-top:15px"></div>
        `
    );

    document.getElementById("currencyButton")
        .addEventListener("click", async () => {

            const amount = Number(
                document.getElementById("currencyAmount").value
            );

            const from = document.getElementById("currencyFrom")
                .value.trim().toUpperCase();

            const to = document.getElementById("currencyTo")
                .value.trim().toUpperCase();

            const output = document.getElementById("currencyOutput");

            if (!Number.isFinite(amount) || amount < 0 || !from || !to) {
                output.textContent = "Enter valid conversion details.";
                return;
            }

            if (from === to) {
                output.textContent = `${amount} ${from} = ${amount} ${to}`;
                return;
            }

            output.textContent = "Getting exchange rate...";

            try {

                const response = await fetch(
                    `https://api.frankfurter.app/latest?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`
                );

                const data = await response.json();

                if (!response.ok || !data.rates || !data.rates[to]) {
                    throw new Error(
                        "This currency may not be supported by the exchange-rate service."
                    );
                }

                const converted = amount * data.rates[to];

                output.textContent =
                    `${amount} ${from} = ${converted.toFixed(4)} ${to}`;

            } catch (error) {

                output.textContent = error.message;

            }

        });

}


/* =========================================
   CODE FORMATTER
========================================= */

function formatCode() {

    showResult(
        "Code Formatter",
        `
            <select id="codeLanguage">
                <option value="json">JSON</option>
                <option value="html">HTML</option>
                <option value="css">CSS</option>
            </select>

            <br><br>

            <textarea
                id="codeInput"
                placeholder="Paste your code here..."
                style="width:100%;min-height:180px;padding:12px"
            ></textarea>

            <br><br>

            <button id="formatButton">Format Code</button>

            <textarea
                id="codeOutput"
                readonly
                placeholder="Formatted code..."
                style="width:100%;min-height:180px;padding:12px;margin-top:15px"
            ></textarea>

            <br>

            <button id="copyCodeButton">Copy Formatted Code</button>
        `
    );

    document.getElementById("formatButton")
        .addEventListener("click", () => {

            const language =
                document.getElementById("codeLanguage").value;

            const input =
                document.getElementById("codeInput").value;

            const output =
                document.getElementById("codeOutput");

            try {

                if (language === "json") {

                    output.value =
                        JSON.stringify(JSON.parse(input), null, 4);

                } else if (language === "html") {

                    output.value = input
                        .replace(/>\s*</g, ">\n<")
                        .replace(/^\s+|\s+$/gm, "")
                        .trim();

                } else if (language === "css") {

                    output.value = input
                        .replace(/\s*\{\s*/g, " {\n    ")
                        .replace(/;\s*/g, ";\n    ")
                        .replace(/\s*\}\s*/g, "\n}\n")
                        .trim();

                }

            } catch (error) {

                output.value = "Formatting error: " + error.message;

            }

        });

    document.getElementById("copyCodeButton")
        .addEventListener("click", async () => {

            try {

                await navigator.clipboard.writeText(
                    document.getElementById("codeOutput").value
                );

                alert("Code copied.");

            } catch {

                alert("Could not copy code.");

            }

        });

}


/* =========================================
   META TAG GENERATOR
========================================= */

function generateMeta() {

    showResult(
        "SEO Meta Tag Generator",
        `
            <input
                id="metaTitle"
                placeholder="Website title"
                style="width:100%;padding:10px"
            >

            <br><br>

      