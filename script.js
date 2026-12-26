"use strict";

// Common image processor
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
                if (!blob) {
                    alert("Image processing failed.");
                    URL.revokeObjectURL(url);
                    return;
                }

                downloadBlob(
                    blob,
                    enhance ? "enhanced-image.jpg" : "clear-photo.jpg"
                );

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

// Download helper
function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// 1. Image Compressor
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
                if (!blob) {
                    alert("Compression failed.");
                    return;
                }

                downloadBlob(blob, "compressed-image.jpg");
                alert("Image compressed successfully!");
                URL.revokeObjectURL(url);
            }, "image/jpeg", 0.7);
        };

        img.src = url;
    };

    input.click();
}

// 2. Image Resizer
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
            const width = Number(prompt("Enter new width:", "500"));

            if (!Number.isFinite(width) || width <= 0) {
                URL.revokeObjectURL(url);
                return;
            }

            const height = Math.round(width * img.height / img.width);
            const canvas = document.createElement("canvas");

            canvas.width = width;
            canvas.height = height;

            canvas.getContext("2d").drawImage(
                img, 0, 0, width, height
            );

            canvas.toBlob(function (blob) {
                if (blob) downloadBlob(blob, "resized-image.jpg");
                URL.revokeObjectURL(url);
            }, "image/jpeg", 0.9);
        };

        img.src = url;
    };

    input.click();
}

// 3. Word Counter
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

// 4. Language Converter
function convertLanguage() {
    const text = prompt("Enter text to translate:");
    if (!text) return;

    window.open(
        "https://translate.google.com/?sl=auto&tl=en&text=" +
        encodeURIComponent(text) + "&op=translate",
        "_blank"
    );
}

// 5. QR Code Generator
function generateQR() {
    const text = prompt("Enter text or website link:");
    if (!text) return;

    window.open(
        "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=" +
        encodeURIComponent(text),
        "_blank"
    );
}

// 6. Currency Converter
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

// 7. PDF Converter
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

// Read image file
function readImageFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Images to PDF
function imagesToPDF() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
        alert("PDF library is not loaded. Refresh the website.");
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
                    ? "PNG" : "JPEG";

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
            alert("Your PDF has been created successfully!");

        } catch (error) {
            alert("Could not create PDF.");
            console.error(error);
        }
    };

    input.click();
}

// PDF to Images
function pdfToImages() {
    if (!window.pdfjsLib) {
        alert("PDF library is not loaded. Refresh the website.");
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

            alert("PDF opened. Pages will download as images.");

            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const viewport = page.getViewport({ scale: 1.5 });

                const canvas = document.createElement("canvas");
                const context = canvas.getContext("2d");

                canvas.width = viewport.width;
                canvas.height = viewport.height;

                await page.render({
                    canvasContext: context,
                    viewport: viewport
                }).promise;

                canvas.toBlob(function (blob) {
                    if (blob) {
                        downloadBlob(blob, "pdf-page-" + i + ".png");
                    }
                }, "image/png");

                await new Promise(resolve => setTimeout(resolve, 400));
            }

            alert("PDF pages converted successfully!");

        } catch (error) {
            alert("PDF conversion failed.");
            console.error(error);
        }
    };

    input.click();
}

// 8. Background Remover
function removeBackground() {
    alert(
        "Background Remover needs an AI image processing API. It is not connected yet."
    );
}

// 9. Video Editor
function editVideo() {
    alert(
        "Video Editor needs a video processing service. It is not connected yet."
    );
}

// 10. Video Converter
function convertVideo() {
    alert(
        "Video Converter needs a video processing service. It is not connected yet."
    );
}

// 11. Code Formatter
function formatCode() {
    const code = prompt("Paste your code:");
    if (code === null) return;

    const formatted = code
        .replace(/;\s*/g, ";\n")
        .replace(/{\s*/g, "{\n")
        .replace(/}\s*/g, "\n}\n");

    prompt("Copy your formatted code:", formatted);
}

// 12. SEO Meta Tag Generator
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
            
