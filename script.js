"use strict";

// 1. Photo Clear
function clearPhoto() {
alert("Photo Clear Online");
}

// 2. Image Enhancer
function enhanceImage() {
alert("Image Enhancer");
}

// 3. Image Compressor
function compressImage() {
const input = document.createElement("input");
input.type = "file";
input.accept = "image/*";

input.onchange = function () {
    const file = input.files[0];
    if (!file) return;

    const img = new Image();
    img.onload = function () {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        canvas.toBlob(function (blob) {
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = "compressed-image.jpg";
            link.click();
            URL.revokeObjectURL(link.href);
        }, "image/jpeg", 0.7);
    };

    img.src = URL.createObjectURL(file);
};

input.click();

}

// 4. Background Remover
function removeBackground() {
alert("Background Remover requires an AI service.");
}

// 5. PDF Converter
function pdfConvert() {
alert("PDF Converter requires a PDF processing library.");
}

// 6. Image Resizer
function resizeImage() {
const input = document.createElement("input");
input.type = "file";
input.accept = "image/*";

input.onchange = function () {
    const file = input.files[0];
    if (!file) return;

    const img = new Image();

    img.onload = function () {
        const width = Number(prompt("Enter new width:", "500"));

        if (!Number.isFinite(width) || width <= 0) return;

        const height = Math.round(width * img.height / img.width);
        const canvas = document.createElement("canvas");

        canvas.width = width;
        canvas.height = height;

        canvas.getContext("2d").drawImage(img, 0, 0, width, height);

        const link = document.createElement("a");
        link.href = canvas.toDataURL("image/jpeg", 0.9);
        link.download = "resized-image.jpg";
        link.click();
    };

    img.src = URL.createObjectURL(file);
};

input.click();

}

// 7. Word Counter
function countWords() {
const text = prompt("Enter your text:");
if (text === null) return;

const words = text.trim()
    ? text.trim().split(/\s+/).length
    : 0;

alert("Words: " + words + "\nCharacters: " + text.length);

}

// 8. Language Converter
function convertLanguage() {
const text = prompt("Enter text to translate:");
if (!text) return;

window.open(
    "https://translate.google.com/?sl=auto&tl=en&text=" +
    encodeURIComponent(text) + "&op=translate",
    "_blank"
);

}

// 9. QR Code Generator
function generateQR() {
const text = prompt("Enter text or website link:");
if (!text) return;

window.open(
    "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=" +
    encodeURIComponent(text),
    "_blank"
);

}

// 10. Currency Converter
function convertCurrency() {
const amount = Number(prompt("Enter amount in USD:"));

if (!Number.isFinite(amount) || amount < 0) {
    alert("Enter a valid amount.");
    return;
}

window.open(
    "https://www.google.com/search?q=" +
    encodeURIComponent(amount + " USD to IQD"),
    "_blank"
);

}

// 11. Video Editor
function editVideo() {
alert("Video Editor requires a video editing service.");
}

// 12. Video Converter
function convertVideo() {
alert("Video Converter requires a video processing service.");
}

// 13. Code Formatter
function formatCode() {
const code = prompt("Paste your code:");
if (code === null) return;

alert("Code received. Full formatting support is not yet implemented.");

}

// 14. SEO Meta Tag Generator
function generateMeta() {
const title = prompt("Enter website title:");
if (title === null) return;

const description = prompt("Enter website description:");
if (description === null) return;

const result =
    "<title>" + title + "</title>\n" +
    '<meta name="description" content="' +
    description.replace(/"/g, "&quot;") + '">';

prompt("Copy your SEO Meta Tags:", result);

}

// Deployment Test
function deployment() {
alert("World Online Tools is running!");
}

console.log("World Online Tools loaded successfully.");
