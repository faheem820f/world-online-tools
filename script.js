"use strict";

// 1. Photo Clear
function clearPhoto() {
alert("Photo Clear Online is under development.");
}

// 2. Image Enhancer
function enhanceImage() {
alert("Image Enhancer requires an image processing service.");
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
        canvas.width = img.width;
        canvas.height = img.height;

        canvas.getContext("2d").drawImage(img, 0, 0);

        canvas.toBlob(function (blob) {
            if (!blob) {
                alert("Image compression failed.");
                return;
            }

            const link = document.createElement("a");
            const url = URL.createObjectURL(blob);

            link.href = url;
            link.download = "compressed-image.jpg";
            link.click();

            setTimeout(() => URL.revokeObjectURL(url), 1000);
        }, "image/jpeg", 0.7);

        URL.revokeObjectURL(img.src);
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
const choice = prompt(
"PDF Converter\n\n1 = Images to PDF\n2 = PDF to Images\n\nEnter 1 or 2:"
);

if (choice === "1") {
    imagesToPDF();
} else if (choice === "2") {
    pdfToImages();
} else if (choice !== null) {
    alert("Please enter 1 or 2.");
}

}

// Images to PDF
function imagesToPDF() {
if (!window.jspdf || !window.jspdf.jsPDF) {
alert("PDF library is not loaded. Please refresh the website.");
return;
}

const input = document.createElement("input");
input.type = "file";
input.accept = "image/*";
input.multiple = true;

input.onchange = async function () {
    const files = Array.from(input.files || []);
    if (!files.length) return;

    try {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF();

        for (let i = 0; i < files.length; i++) {
            const data = await readImageFile(files[i]);

            const img = new Image();

            await new Promise((resolve, reject) => {
                img.onload = resolve;
                img.onerror = reject;
                img.src = data;
            });

            if (i > 0) pdf.addPage();

            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();

            const ratio = Math.min(
                pageWidth / img.width,
                pageHeight / img.height
            );

            const width = img.width * ratio;
            const height = img.height * ratio;

            pdf.addImage(
                data,
                "JPEG",
                (pageWidth - width) / 2,
                (pageHeight - height) / 2,
                width,
                height
            );
        }

        pdf.save("converted-images.pdf");
        alert("Your PDF has been created successfully!");

    } catch (error) {
        alert("Could not create PDF. Please try another image.");
        console.error(error);
    }
};

input.click();

}

// Read image file
function readImageFile(file) {
return new Promise((resolve, reject) => {
const reader = new FileReader();
reader.onload = () => resolve(reader.result);
reader.onerror = reject;
reader.readAsDataURL(file);
});
}

// PDF to Images
function pdfToImages() {
if (!window.pdfjsLib) {
alert("PDF library is not loaded. Please refresh the website.");
return;
}

const input = document.createElement("input");
input.type = "file";
input.accept = "application/pdf";

input.onchange = async function () {
    const file = input.files[0];
    if (!file) return;

    try {
        pdfjsLib.GlobalWorkerOptions.workerSrc =
            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

        const buffer = await file.arrayBuffer();

        const pdf = await pdfjsLib.getDocument({
            data: new Uint8Array(buffer)
        }).promise;

        alert("PDF opened. Your pages will now download as images.");

        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
            const page = await pdf.getPage(pageNumber);
            const viewport = page.getViewport({ scale: 1.5 });

            const canvas = document.createElement("canvas");
            const context = canvas.getContext("2d");

            canvas.width = viewport.width;
            canvas.height = viewport.height;

            await page.render({
                canvasContext: context,
                viewport: viewport
            }).promise;

            const link = document.createElement("a");
            link.href = canvas.toDataURL("image/png");
            link.download = "pdf-page-" + pageNumber + ".png";
            link.click();

            await new Promise(resolve => setTimeout(resolve, 300));
        }

        alert("PDF pages converted to images successfully!");

    } catch (error) {
        alert("PDF conversion failed. Please check your PDF file.");
        console.error(error);
    }
};

input.click();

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

        if (!Number.isFinite(width) || width <= 0) {
            URL.revokeObjectURL(img.src);
            return;
        }

        const height = Math.round(width * img.height / img.width);
        const canvas = document.createElement("canvas");

        canvas.width = width;
        canvas.height = height;

        canvas.getContext("2d").drawImage(img, 0, 0, width, height);

        const link = document.createElement("a");
        link.href = canvas.toDataURL("image/jpeg", 0.9);
        link.download = "resized-image.jpg";
        link.click();

        URL.revokeObjectURL(img.src);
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
