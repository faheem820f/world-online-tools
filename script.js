"use strict";

/* 1. Download Helper */
function downloadBlob(blob, filename) {
const url = URL.createObjectURL(blob);
const link = document.createElement("a");
link.href = url;
link.download = filename;
document.body.appendChild(link);
link.click();
link.remove();
setTimeout(() => URL.revokeObjectURL(url), 10000);
}

/* 2. Select Image /
function readImageFile(callback) {
const input = document.createElement("input");
input.type = "file";
input.accept = "image/";

input.onchange = function () {
    const file = input.files[0];
    if (file) callback(file);
};

input.click();

}

/* 3. Image Processing */
function processImage(file, options = {}) {
const image = new Image();
const url = URL.createObjectURL(file);

image.onload = function () {
    const canvas = document.createElement("canvas");
    canvas.width = options.width || image.width;
    canvas.height = options.height || image.height;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(function (blob) {
        if (blob) {
            downloadBlob(blob, options.filename || "processed-image.jpg");
        } else {
            alert("Image processing failed.");
        }

        URL.revokeObjectURL(url);
    }, "image/jpeg", options.quality || 0.85);
};

image.onerror = function () {
    URL.revokeObjectURL(url);
    alert("Unable to open this image.");
};

image.src = url;

}

/* 4. Photo Clear */
function clearPhoto() {
readImageFile(file => {
processImage(file, {
quality: 1,
filename: "photo-clear.jpg"
});
});
}

/* 5. Image Compressor */
function compressImage() {
readImageFile(file => {
processImage(file, {
quality: 0.5,
filename: "compressed-image.jpg"
});
});
}

/* 6. Image Enhancer */
function enhanceImage() {
readImageFile(file => {
processImage(file, {
quality: 1,
filename: "enhanced-image.jpg"
});
});
}

/* 7. Image Resizer */
function resizeImage() {
readImageFile(file => {
const width = Number(prompt("Enter image width:", "500"));
const height = Number(prompt("Enter image height:", "500"));

    if (!width || !height || width < 1 || height < 1) {
        alert("Please enter valid dimensions.");
        return;
    }

    processImage(file, {
        width,
        height,
        quality: 0.9,
        filename: "resized-image.jpg"
    });
});

}

/* 8. Word Counter */
function countWords() {
const text = prompt("Enter your text:");

if (text === null) return;

const words = text.trim() ? text.trim().split(/\s+/).length : 0;
const characters = text.length;

alert("Words: " + words + "\nCharacters: " + characters);

}

/* 9. Language Converter */
function convertLanguage() {
const text = prompt("Enter text to translate:");

if (!text) return;

window.open(
    "https://translate.google.com/?sl=auto&tl=en&text=" +
    encodeURIComponent(text) + "&op=translate",
    "_blank"
);

}

/* 10. QR Code Generator */
function generateQR() {
const text = prompt("Enter text or website link:");

if (!text) return;

const url = "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=" +
    encodeURIComponent(text);

const win = window.open("", "_blank");

if (!win) {
    alert("Please allow pop-ups for this website.");
    return;
}

win.document.write(`
    <html>
    <head><title>QR Code</title></head>
    <body style="text-align:center;font-family:Arial;padding:30px">
        <h2>Your QR Code</h2>
        <img src="${url}" alt="QR Code" style="max-width:100%">
        <p>Scan this QR Code</p>
        <a href="${url}" download="my-qr-code.png">Download QR Code</a>
    </body>
    </html>
`);
win.document.close();

}

/* 11. Currency Converter */
function convertCurrency() {
const amount = prompt("Enter the amount in USD:");

if (!amount || isNaN(amount) || Number(amount) <= 0) {
    alert("Please enter a valid amount.");
    return;
}

window.open(
    "https://www.google.com/search?q=" +
    encodeURIComponent(amount + " USD to IQD"),
    "_blank"
);

}

/* 12. PDF Converter */
function pdfConvert() {
const choice = prompt(
"Choose an option:\n1 = Images to PDF\n2 = PDF to Images"
);

if (choice === "1") {
    imagesToPDF();
} else if (choice === "2") {
    pdfToImages();
} else {
    alert("Please select 1 or 2.");
}

}

/* 13. Images to PDF */
function imagesToPDF() {
if (!window.jspdf || !window.jspdf.jsPDF) {
alert("PDF library is not available. Check your internet.");
return;
}

const input = document.createElement("input");
input.type = "file";
input.accept = "image/*";
input.multiple = true;

input.onchange = async function () {
    const files = Array.from(input.files);
    if (!files.length) return;

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF();

    for (let i = 0; i < files.length; i++) {
        const data = await new Promise(resolve => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.readAsDataURL(files[i]);
        });

        if (i > 0) pdf.addPage();

        const image = new Image();

        await new Promise(resolve => {
            image.onload = resolve;
            image.src = data;
        });

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();

        const ratio = Math.min(
            pageWidth / image.width,
            pageHeight / image.height
        );

        const width = image.width * ratio;
        const height = image.height * ratio;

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
};

input.click();

}

/* 14. PDF to Images */
function pdfToImages() {
if (!window.pdfjsLib) {
alert("PDF library is not available.");
return;
}

const input = document.createElement("input");
input.type = "file";
input.accept = "application/pdf";

input.onchange = async function () {
    const file = input.files[0];
    if (!file) return;

    try {
        const buffer = await file.arrayBuffer();

        const pdf = await pdfjsLib.getDocument({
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
                viewport: viewport
            }).promise;

            const blob = await new Promise(resolve =>
                canvas.toBlob(resolve, "image/png")
            );

            if (blob) {
                downloadBlob(blob, "pdf-page-" + pageNumber + ".png");
            }
        }

        alert("PDF pages converted successfully.");
    } catch (error) {
        console.error(error);
        alert("PDF conversion failed.");
    }
};

input.click();

}

/* 15. AI Background Remover /
async function removeBackground() {
const input = document.createElement("input");
input.type = "file";
input.accept = "image/";

input.onchange = async function () {
    const file = input.files[0];
    if (!file) return;

    try {
        alert("AI Background Remover is loading. Please wait...");

        const module = await import(
            "https://esm.sh/@imgly/background-removal@1.7.0"
        );

        const result = await module.removeBackground(file);

        downloadBlob(result, "background-removed.png");

        alert("Background removed successfully!");
    } catch (error) {
        console.error(error);

        alert(
            "Background removal failed. Please check your internet and try again."
        );
    }
};

input.click();

}

/* 16. Code Formatter */
function formatCode() {
const code = prompt("Paste your code:");

if (!code) return;

const formatted = code
    .replace(/;/g, ";\n")
    .replace(/{/g, "{\n")
    .replace(/}/g, "\n}\n");

const blob = new Blob([formatted], {
    type: "text/plain"
});

downloadBlob(blob, "formatted-code.txt");

}

/* 17. SEO Meta Tag Generator */
function generateMeta() {
const title = prompt("Enter website title:");
if (!title) return;

const description = prompt("Enter website description:");
if (!description) return;

const meta = `<title>${title}</title>

<meta name="description" content="${description}">`;

const blob = new Blob([meta], {
    type: "text/html"
});

downloadBlob(blob, "seo-meta-tags.html");

}

console.log("World Online Tools loaded successfully.");

    
