"use strict";

// =====================================
// WORLD ONLINE TOOLS
// COMPLETE MAIN JAVASCRIPT
// =====================================


// 1. DOWNLOAD HELPER

function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 3000);
}


// 2. IMAGE PROCESSOR

function processImage(enhance = false) {
    const input = document.createElement("input");

    input.type = "file";
    input.accept = "image/*";

    input.onchange = function () {
        const file = input.files[0];
        if (!file) return;

        const img = new Image();
        const url = URL.createObjectURL(file);

        img.onload = function () {
            const canvas = document.createElement("canvas");

            canvas.width = img.width;
            canvas.height = img.height;

            const ctx = canvas.getContext("2d");

            ctx.filter = enhance
                ? "brightness(110%) contrast(115%) saturate(115%)"
                : "brightness(108%) contrast(110%)";

            ctx.drawImage(img, 0, 0);

            canvas.toBlob(function (blob) {
                if (blob) {
                    downloadBlob(
                        blob,
                        enhance ? "enhanced-image.jpg" : "clear-photo.jpg"
                    );

                    alert("Image processed successfully!");
                } else {
                    alert("Image processing failed.");
                }

                URL.revokeObjectURL(url);

            }, "image/jpeg", 0.92);
        };

        img.onerror = function () {
            alert("Could not open this image.");
            URL.revokeObjectURL(url);
        };

        img.src = url;
    };

    input.click();
}


function clearPhoto() {
    processImage(false);
}


function enhanceImage() {
    processImage(true);
}


// 3. IMAGE COMPRESSOR

function compressImage() {
    const input = document.createElement("input");

    input.type = "file";
    input.accept = "image/*";

    input.onchange = function () {
        const file = input.files[0];
        if (!file) return;

        const img = new Image();
        const url = URL.createObjectURL(file);

        img.onload = function () {
            const canvas = document.createElement("canvas");

            canvas.width = img.width;
            canvas.height = img.height;

            canvas.getContext("2d").drawImage(img, 0, 0);

            canvas.toBlob(function (blob) {
                if (blob) {
                    downloadBlob(blob, "compressed-image.jpg");
                    alert("Image compressed successfully!");
                } else {
                    alert("Compression failed.");
                }

                URL.revokeObjectURL(url);

            }, "image/jpeg", 0.7);
        };

        img.onerror = function () {
            alert("Could not open image.");
            URL.revokeObjectURL(url);
        };

        img.src = url;
    };

    input.click();
}


// 4. IMAGE RESIZER

function resizeImage() {
    const input = document.createElement("input");

    input.type = "file";
    input.accept = "image/*";

    input.onchange = function () {
        const file = input.files[0];
        if (!file) return;

        const img = new Image();
        const url = URL.createObjectURL(file);

        img.onload = function () {
            const width = Number(
                prompt("Enter new width:", "500")
            );

            if (!Number.isFinite(width) || width <= 0) {
                URL.revokeObjectURL(url);
                return;
            }

            const height = Math.round(
                width * img.height / img.width
            );

            const canvas = document.createElement("canvas");

            canvas.width = width;
            canvas.height = height;

            canvas.getContext("2d").drawImage(
                img, 0, 0, width, height
            );

            canvas.toBlob(function (blob) {
                if (blob) {
                    downloadBlob(blob, "resized-image.jpg");
                    alert("Image resized successfully!");
                }

                URL.revokeObjectURL(url);

            }, "image/jpeg", 0.9);
        };

        img.src = url;
    };

    input.click();
}


// 5. WORD COUNTER

function countWords() {
    const text = prompt("Enter your text:");

    if (text === null) return;

    const words = text.trim()
        ? text.trim().split(/\s+/).length
        : 0;

    alert(
        "Words: " + words +
        "\nCharacters: " + text.length
    );
}


// 6. LANGUAGE CONVERTER

function convertLanguage() {
    const text = prompt("Enter text to translate:");

    if (!text) return;

    window.open(
        "https://translate.google.com/?sl=auto&tl=en&text=" +
        encodeURIComponent(text) + "&op=translate",
        "_blank"
    );
}


// 7. QR CODE GENERATOR

function generateQR() {
    const text = prompt("Enter text or website link:");

    if (!text) return;

    window.open(
        "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=" +
        encodeURIComponent(text),
        "_blank"
    );
}


// 8. CURRENCY CONVERTER

function convertCurrency() {
    const amount = Number(
        prompt("Enter amount in USD:")
    );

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


// 9. PDF CONVERTER

function pdfConvert() {
    const choice = prompt(
        "PDF Converter\n\n" +
        "1 = Images to PDF\n" +
        "2 = PDF to Images\n\n" +
        "Enter 1 or 2:"
    );

    if (choice === "1") {
        imagesToPDF();
    } else if (choice === "2") {
        pdfToImages();
    } else if (choice !== null) {
        alert("Please enter 1 or 2.");
    }
}


// 10. READ IMAGE FILE

function readImageFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;

        reader.readAsDataURL(file);
    });
}


// 11. IMAGES TO PDF

function imagesToPDF() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
        alert("PDF library is not loaded. Refresh website.");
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

                const format = files[i].type === "image/png"
                    ? "PNG"
                    : "JPEG";

                pdf.addImage(
                    data,
                    format,
                    (pageWidth - width) / 2,
                    (pageHeight - height) / 2,
                    width,
                    height
                );
            }

            pdf.save("converted-images.pdf");

            alert("PDF created successfully!");

        } catch (error) {
            console.error(error);
            alert("Could not create PDF.");
        }
    };

    input.click();
}


// 12. PDF TO IMAGES

function pdfToImages() {
    if (!window.pdfjsLib) {
        alert("PDF library is not loaded. Refresh website.");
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

            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);

                const viewport = page.getViewport({
                    scale: 1.5
                });

                const canvas = document.createElement("canvas");

                const context = canvas.getContext("2d");

                canvas.width = viewport.width;
                canvas.height = viewport.height;

                await page.render({
                    canvasContext: context,
                    viewport: viewport
                }).promise;

                const blob = await new Promise(resolve => {
                    canvas.toBlob(resolve, "image/png");
                });

                if (blob) {
                    downloadBlob(
                        blob,
                        "pdf-page-" + i + ".png"
                    );
                }

                await new Promise(resolve =>
                    setTimeout(resolve, 400)
                );
            }

            alert("PDF pages converted successfully!");

        } catch (error) {
            console.error(error);
            alert("PDF conversion failed.");
        }
    };

    input.click();
}


// 13. AI BACKGROUND REMOVER

async function removeBackground() {
    const input = document.createElement("input");

    input.type = "file";
    input.accept = "image/*";

    input.onchange = async function () {
        const file = input.files[0];

        if (!file) return;

        try {
            alert(
                "AI Background Remover is loading. " +
                "First use may take some time."
            );

            const module = await import(
                "https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/+esm"
            );

            const removeAI = module.default;

            if (typeof removeAI !== "function") {
                throw new Error("AI library could not load.");
            }

            const result = await removeAI(file);

            downloadBlob(
                result,
                "background-removed.png"
            );

            alert("Background removed successfully!");

        } catch (error) {
            console.error(error);

            alert(
                "Background removal failed. " +
                "Please check your internet connection " +
                "and try again."
            );
        }
    };

    input.click();
}


// 14. CODE FORMATTER

function formatCode() {
    const code = prompt("Paste your code:");

    if (code === null) return;

    const formatted = code
        .replace(/;\s*/g, ";\n")
        .replace(/{\s*/g, "{\n")
        .replace(/}\s*/g, "\n}\n");

    prompt("Copy your formatted code:", formatted);
}


// 15. SEO META TAG GENERATOR

function generateMeta() {
    const title = prompt("Enter website title:");

    if (title === null) return;

    const description = prompt("Enter website description:");

    if (description === null) return;

    const result =
        "<title>" + title + "</title>\n" +
        '<meta name="description" content="' +
        description.replace(/"/g, "&quot;") +
        '">';

    prompt("Copy your SEO Meta Tags:", result);
}


// 16. DEPLOYMENT TEST

function deployment() {
    alert("World Online Tools is running!");
}


// WEBSITE LOADED

console.log("World Online Tools loaded successfully.");
