"use strict";

/* =====================================
   WORLD ONLINE TOOLS
   Main JavaScript File
   Created for Faheem Baloch
===================================== */

const workspace = document.getElementById("workspace");

function showResult(title, content) {
    if (!workspace) return;

    let result = document.getElementById("toolResult");

    if (!result) {
        result = document.createElement("div");
        result.id = "toolResult";
        result.className = "info-card";
        workspace.appendChild(result);
    }

    result.innerHTML = "";

    const heading = document.createElement("h3");
    heading.textContent = title;

    const body = document.createElement("div");
    body.textContent = content;

    result.append(heading, body);
    result.scrollIntoView({ behavior: "smooth", block: "center" });
}

function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function chooseFile(accept) {
    return new Promise((resolve) => {
        const input = document.createElement("input");

        input.type = "file";
        input.accept = accept;

        input.onchange = () => {
            resolve(input.files[0] || null);
        };

        input.click();
    });
}

function readImageFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => {
            const img = new Image();

            img.onload = () => resolve(img);
            img.onerror = () => reject(
                new Error("Unable to load this image.")
            );

            img.src = reader.result;
        };

        reader.onerror = () => reject(
            new Error("Unable to read this file.")
        );

        reader.readAsDataURL(file);
    });
}

function canvasToBlob(canvas, type = "image/jpeg", quality = 0.85) {
    return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error("Image processing failed."));
        }, type, quality);
    });
}

async function processImage(options = {}) {
    const file = await chooseFile("image/*");

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select an image.");
        return;
    }

    try {
        showResult("Processing Image", "Please wait...");

        const img = await readImageFile(file);

        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        let width = img.naturalWidth;
        let height = img.naturalHeight;

        if (options.width || options.height) {
            const maxWidth = options.width || width;
            const maxHeight = options.height || height;

            const ratio = Math.min(
                maxWidth / width,
                maxHeight / height,
                1
            );

            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
        }

        canvas.width = width;
        canvas.height = height;

        if (options.filter) {
            ctx.filter = options.filter;
        }

        ctx.drawImage(img, 0, 0, width, height);

        const blob = await canvasToBlob(
            canvas,
            options.type || "image/jpeg",
            options.quality || 0.85
        );

        const extension = options.extension || "jpg";

        downloadBlob(
            blob,
            "world-tools-" + Date.now() + "." + extension
        );

        showResult(
            "Image Ready",
            "Your image has been processed and downloaded."
        );

    } catch (error) {
        console.error(error);
        alert(error.message || "Image processing failed.");
    }
}

/* =====================================
   1. PHOTO CLEANER
===================================== */

async function clearPhoto() {
    await processImage({
        type: "image/png",
        extension: "png",
        quality: 1
    });
}

/* =====================================
   2. IMAGE COMPRESSOR
===================================== */

async function compressImage() {
    const qualityInput = prompt(
        "Enter image quality from 10 to 100:",
        "70"
    );

    if (qualityInput === null) return;

    const quality = Number(qualityInput);

    if (!Number.isFinite(quality) || quality < 10 || quality > 100) {
        alert("Please enter a number between 10 and 100.");
        return;
    }

    await processImage({
        type: "image/jpeg",
        extension: "jpg",
        quality: quality / 100
    });
}

/* =====================================
   3. IMAGE ENHANCER
===================================== */

async function enhanceImage() {
    await processImage({
        type: "image/jpeg",
        extension: "jpg",
        quality: 0.95,
        filter: "contrast(1.12) saturate(1.15) brightness(1.04)"
    });
}

/* =====================================
   4. IMAGE RESIZER
===================================== */

async function resizeImage() {
    const width = Number(prompt("Enter maximum image width:", "1200"));

    if (!Number.isInteger(width) || width < 1) {
        alert("Please enter a valid width.");
        return;
    }

    const height = Number(prompt("Enter maximum image height:", "1200"));

    if (!Number.isInteger(height) || height < 1) {
        alert("Please enter a valid height.");
        return;
    }

    await processImage({
        width,
        height,
        type: "image/jpeg",
        extension: "jpg",
        quality: 0.9
    });
}

/* =====================================
   5. WORD COUNTER
===================================== */

function countWords() {
    const text = prompt("Paste or type your text:");

    if (text === null) return;

    const words = text.trim()
        ? text.trim().split(/\s+/).length
        : 0;

    const characters = text.length;
    const withoutSpaces = text.replace(/\s/g, "").length;
    const sentences = text.trim()
        ? text.split(/[.!?؟۔]+/).filter(s => s.trim()).length
        : 0;

    const result =
        "Words: " + words +
        "\nCharacters: " + characters +
        "\nCharacters without spaces: " + withoutSpaces +
        "\nSentences: " + sentences;

    showResult("Word Counter", result);
}

/* =====================================
   6. LANGUAGE TRANSLATOR
===================================== */

async function convertLanguage() {
    const text = prompt("Enter text to translate:");

    if (!text || !text.trim()) return;

    const target = prompt(
        "Enter target language code (examples: ur, en, ar, fa, hi):",
        "ur"
    );

    if (!target) return;

    try {
        showResult("Translator", "Translating...");

        const url =
            "https://api.mymemory.translated.net/get?q=" +
            encodeURIComponent(text) +
            "&langpair=auto|" +
            encodeURIComponent(target.trim());

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Translation service unavailable.");
        }

        const data = await response.json();

        if (!data.responseData?.translatedText) {
            throw new Error("No translation received.");
        }

        showResult(
            "Translation",
            data.responseData.translatedText
        );

    } catch (error) {
        console.error(error);
        alert(error.message || "Translation failed.");
    }
}

/* =====================================
   7. QR CODE GENERATOR
===================================== */

async function generateQR() {
    const text = prompt("Enter text or website URL for QR code:");

    if (!text || !text.trim()) return;

    const url =
        "https://api.qrserver.com/v1/create-qr-code/?" +
        "size=300x300&data=" +
        encodeURIComponent(text);

    const result = document.createElement("div");

    const image = document.createElement("img");
    image.src = url;
    image.alt = "Generated QR Code";
    image.width = 300;
    image.height = 300;

    image.onerror = () => {
        alert("Unable to generate QR code. Please try again.");
    };

    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = "Open QR Code";

    result.append(image, document.createElement("br"), link);

    workspace.appendChild(result);

    showResult("QR Code", "Your QR code is displayed below.");

    result.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

/* =====================================
   8. CURRENCY CONVERTER
===================================== */

async function convertCurrency() {
    const amount = Number(prompt("Enter amount:", "100"));

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }

    const from = prompt("From currency (USD, IQD, PKR, EUR):", "USD");
    if (!from) return;

    const to = prompt("To currency (USD, IQD, PKR, EUR):", "PKR");
    if (!to) return;

    const source = from.trim().toUpperCase();
    const target = to.trim().toUpperCase();

    try {
        showResult("Currency Converter", "Getting latest available exchange rate...");

        const url =
            "https://api.frankfurter.app/latest?from=" +
            encodeURIComponent(source) +
            "&to=" +
            encodeURIComponent(target);

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(
                "Currency unavailable. This service may not support that currency."
            );
        }

        const data = await response.json();
        const rate = data.rates?.[target];

        if (!rate) {
            throw new Error("Exchange rate not available.");
        }

        const converted = amount * rate;

        showResult(
            "Currency Conversion",
            amount.toLocaleString() + " " + source +
            " = " + converted.toLocaleString(undefined, {
                maximumFractionDigits: 4
            }) + " " + target +
            "\nRate date: " + data.date +
            "\nRates are indicative and may differ from bank rates."
        );

    } catch (error) {
        console.error(error);
        alert(error.message || "Currency conversion failed.");
    }
}

/* =====================================
   9. CODE FORMATTER
===================================== */

function formatCode() {
    const code = prompt("Paste your code here:");

    if (code === null || !code.trim()) return;

    const language = prompt(
        "Enter language: html, css or json",
        "json"
    );

    if (!language) return;

    let formatted;

    try {
        if (language.toLowerCase() === "json") {
            formatted = JSON.stringify(JSON.parse(code), null, 2);

        } else if (language.toLowerCase() === "html") {
            formatted = code
                .replace(/>\s*</g, ">\n<")
                .replace(/^\s+|\s+$/g, "");

        } else if (language.toLowerCase() === "css") {
            formatted = code
                .replace(/\s*{\s*/g, " {\n  ")
                .replace(/;\s*/g, ";\n  ")
                .replace(/\s*}\s*/g, "\n}\n")
                .trim();

        } else {
            throw new Error("Supported languages: HTML, CSS and JSON.");
        }

        showResult("Formatted Code", formatted);

    } catch (error) {
        alert(error.message || "Unable to format code.");
    }
}

/* =====================================
   10. SEO META GENERATOR
===================================== */

function generateMeta() {
    const title = prompt("Enter website title:");

    if (!title) return;

    const description = prompt("Enter website description:");

    if (!description) return;

    const meta =
        '<title>' + title.replace(/</g, "&lt;") + '</title>\n' +
        '<meta name="description" content="' +
        description.replace(/"/g, "&quot;") +
        '">';

    showResult("SEO Meta Tags", meta);
}

/* =====================================
   11. PDF CONVERTER
===================================== */

async function pdfConvert() {
    const choice = confirm(
        "Press OK to convert images into PDF.\n" +
        "Press Cancel to convert PDF pages into images."
    );

    if (choice) {
        await imagesToPDF();
    } else {
        await pdfToImages();
    }
}

/* =====================================
   12. IMAGES TO PDF
===================================== */

async function imagesToPDF() {
    const files = await chooseMultipleFiles("image/*");

    if (!files.length) return;

    if (!window.jspdf?.jsPDF) {
        alert("PDF library is not available.");
        return;
    }

    try {
        const { jsPDF } = window.jspdf;

        const pdf = new jsPDF();

        for (let i = 0; i < files.length; i++) {
            const img = await readImageFile(files[i]);

            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();

            const ratio = Math.min(
                pageWidth / img.width,
                pageHeight / img.height
            );

            const width = img.width * ratio;
            const height = img.height * ratio;

            if (i > 0) pdf.addPage();

            pdf.addImage(
                img.src,
                "JPEG",
                (pageWidth - width) / 2,
                (pageHeight - height) / 2,
                width,
                height
            );
        }

        pdf.save("world-tools-document.pdf");

        showResult("PDF Created", "Your PDF file has been downloaded.");

    } catch (error) {
        console.error(error);
        alert("Unable to create PDF.");
    }
}

function chooseMultipleFiles(accept) {
    return new Promise((resolve) => {
        const input = document.createElement("input");

        input.type = "file";
        input.accept = accept;
        input.multiple = true;

        input.onchange = () => {
            resolve(Array.from(input.files || []));
        };

        input.click();
    });
}

/* =====================================
   13. PDF TO IMAGES
===================================== */

async function pdfToImages() {
    const file = await chooseFile("application/pdf");

    if (!file) return;

    if (!window.pdfjsLib) {
        alert("PDF reader library is not available.");
        return;
    }

    try {
        showResult("PDF Converter", "Reading PDF...");

        window.pdfjsLib.GlobalWorkerOptions.workerSrc =
            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

        const buffer = await file.arrayBuffer();

        const pdf = await window.pdfjsLib.getDocument({
            data: buffer
        }).promise;

        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
            const page = await pdf.getPage(pageNumber);
            const viewport = page.getViewport({ scale: 1.5 });

            const canvas = document.createElement("canvas");
            const context = canvas.getContext("2d");

            canvas.width = viewport.width;
            canvas.height = viewport.height;

            await page.render({
                canvasContext: context,
                viewport
            }).promise;

            const blob = await canvasToBlob(canvas, "image/png");

            downloadBlob(
                blob,
                "pdf-page-" + pageNumber + ".png"
            );
        }

        showResult(
            "PDF Converted",
            pdf.numPages + " pages processed. Images downloaded."
        );

    } catch (error) {
        console.error(error);
        alert("Unable to convert this PDF.");
    }
}

/* =====================================
   14. BACKGROUND REMOVER
===================================== */

async function removeBackground() {
    const file = await chooseFile("image/png,image/jpeg,image/webp");

    if (!file) return;

    try {
        showResult(
            "Background Remover",
            "Loading background removal engine. Please wait..."
        );

        const module = await import(
            "https://esm.sh/@imgly/background-removal@1.7.0"
        );

        const removeBg = module.removeBackground;

        if (typeof removeBg !== "function") {
            throw new Error("Background removal engine unavailable.");
        }

        const result = await removeBg(file);

        downloadBlob(
            result,
            "background-removed.png"
        );

        showResult(
            "Background Removed",
            "Your processed image has been downloaded."
        );

    } catch (error) {
        console.error(error);

        alert(
            "Background removal failed. Check your internet connection or try a smaller image."
        );
    }
}

/* =====================================
   15. INITIALIZATION
===================================== */

console.log("World Online Tools main script loaded.");