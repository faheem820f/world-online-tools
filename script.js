"use strict";

/* =================================
   WORLD ONLINE TOOLS
   Main JavaScript File
================================= */

/* 1. Download Helper */
function downloadBlob(blob, filename) {
    if (!blob) {
        alert("File could not be created.");
        return;
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 10000);
}

/* 2. Select Image */
function readImageFile(callback) {
    const input = document.createElement("input");

    input.type = "file";
    input.accept = "image/*";

    input.onchange = function () {
        const file = input.files && input.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select a valid image.");
            return;
        }

        callback(file);
    };

    input.click();
}

/* 3. Image Processing */
function processImage(file, options = {}) {
    const image = new Image();
    const url = URL.createObjectURL(file);

    image.onload = function () {
        try {
            const canvas = document.createElement("canvas");

            canvas.width = options.width || image.naturalWidth;
            canvas.height = options.height || image.naturalHeight;

            const ctx = canvas.getContext("2d");

            if (!ctx) {
                alert("Image processing is not supported.");
                URL.revokeObjectURL(url);
                return;
            }

            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = "high";

            ctx.drawImage(
                image,
                0,
                0,
                canvas.width,
                canvas.height
            );

            canvas.toBlob(function (blob) {
                if (blob) {
                    downloadBlob(
                        blob,
                        options.filename || "processed-image.jpg"
                    );
                } else {
                    alert("Image processing failed.");
                }

                URL.revokeObjectURL(url);

            }, "image/jpeg", options.quality ?? 0.85);

        } catch (error) {
            console.error(error);
            alert("Unable to process this image.");
            URL.revokeObjectURL(url);
        }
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
        const image = new Image();
        const url = URL.createObjectURL(file);

        image.onload = function () {
            const canvas = document.createElement("canvas");
            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;

            const ctx = canvas.getContext("2d");

            if (!ctx) {
                URL.revokeObjectURL(url);
                alert("Image enhancement is not supported.");
                return;
            }

            ctx.filter = "contrast(1.12) brightness(1.05) saturate(1.08)";
            ctx.drawImage(image, 0, 0);

            canvas.toBlob(blob => {
                if (blob) {
                    downloadBlob(blob, "enhanced-image.jpg");
                } else {
                    alert("Image enhancement failed.");
                }

                URL.revokeObjectURL(url);
            }, "image/jpeg", 0.95);
        };

        image.onerror = function () {
            URL.revokeObjectURL(url);
            alert("Unable to open this image.");
        };

        image.src = url;
    });
}

/* 7. Image Resizer */
function resizeImage() {
    readImageFile(file => {
        const width = Number(prompt("Enter image width:", "500"));
        const height = Number(prompt("Enter image height:", "500"));

        if (
            !Number.isInteger(width) ||
            !Number.isInteger(height) ||
            width < 1 ||
            height < 1 ||
            width > 10000 ||
            height > 10000
        ) {
            alert("Please enter valid dimensions (1–10000).");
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

    const words = text.trim()
        ? text.trim().split(/\s+/).length
        : 0;

    const characters = text.length;

    alert(
        "Words: " + words +
        "\nCharacters: " + characters
    );
}

/* 9. Language Converter */
function convertLanguage() {
    const text = prompt("Enter text to translate:");

    if (!text) return;

    const url =
        "https://translate.google.com/?sl=auto&tl=en&text=" +
        encodeURIComponent(text) +
        "&op=translate";

    window.open(url, "_blank", "noopener");
}

/* 10. QR Code Generator */
function generateQR() {
    const text = prompt("Enter text or website link:");

    if (!text) return;

    const url =
        "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=" +
        encodeURIComponent(text);

    const win = window.open("", "_blank");

    if (!win) {
        alert("Please allow pop-ups for this website.");
        return;
    }

    const heading = win.document.createElement("h2");
    heading.textContent = "Your QR Code";

    const image = win.document.createElement("img");
    image.src = url;
    image.alt = "Generated QR Code";
    image.style.maxWidth = "100%";

    const link = win.document.createElement("a");
    link.href = url;
    link.download = "my-qr-code.png";
    link.textContent = "Download QR Code";

    win.document.body.style.cssText =
        "text-align:center;font-family:Arial;padding:30px";

    win.document.title = "QR Code";
    win.document.body.append(heading, image, win.document.createElement("br"), link);
}

/* 11. Currency Converter */
function convertCurrency() {
    const amount = prompt("Enter the amount in USD:");

    if (
        amount === null ||
        amount.trim() === "" ||
        !Number.isFinite(Number(amount)) ||
        Number(amount) <= 0
    ) {
        alert("Please enter a valid amount.");
        return;
    }

    window.open(
        "https://www.google.com/search?q=" +
        encodeURIComponent(amount + " USD to IQD"),
        "_blank",
        "noopener"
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
    } else if (choice !== null) {
        alert("Please select 1 or 2.");
    }
}

/* 13. Images to PDF */
function imagesToPDF() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
        alert("PDF library is not available. Check your internet connection.");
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
                const data = await new Promise((resolve, reject) => {
                    const reader = new FileReader();

                    reader.onload = () => resolve(reader.result);
                    reader.onerror = reject;

                    reader.readAsDataURL(files[i]);
                });

                const image = new Image();

                await new Promise((resolve, reject) => {
                    image.onload = resolve;
                    image.onerror = reject;
                    image.src = data;
                });

                if (i > 0) pdf.addPage();

                const pageWidth = pdf.internal.pageSize.getWidth();
                const pageHeight = pdf.internal.pageSize.getHeight();

                const ratio = Math.min(
                    pageWidth / image.width,
                    pageHeight / image.height
                );

                const width = image.width * ratio;
                const height = image.height * ratio;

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

        } catch (error) {
            console.error(error);
            alert("Images to PDF conversion failed.");
        }
    };

    input.click();
}

/* 14. PDF to Images */
function pdfToImages() {
    if (!window.pdfjsLib) {
        alert("PDF library is not available. Check your internet connection.");
        return;
    }

    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/pdf";

    input.onchange = async function () {
        const file = input.files && input.files[0];

        if (!file) return;

        try {
            const buffer = await file.arrayBuffer();

            const pdf = await window.pdfjsLib.getDocument({
                data: buffer
            }).promise;

            for (
                let pageNumber = 1;
                pageNumber <= pdf.numPages;
                pageNumber++
            ) {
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

                const blob = await new Promise(resolve => {
                    canvas.toBlob(resolve, "image/png");
                });

                if (blob) {
                    downloadBlob(
                        blob,
                        "pdf-page-" + pageNumber + ".png"
                    );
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

/* 15. AI Background Remover */
async function removeBackground() {
    readImageFile(async file => {
        try {
            alert("Background remover is loading. Please wait...");

            const module = await import(
                "https://esm.sh/@imgly/background-removal@1.7.0"
            );

            const result = await module.removeBackground(file);

            downloadBlob(result, "background-removed.png");

            alert("Background removed successfully!");

        } catch (error) {
            console.error(error);

            alert(
                "Background removal failed. Check your internet connection and try again."
            );
        }
    });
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

    const safeTitle = title.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
    const safeDescription = description.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

    const meta =
        `<title>${safeTitle}</title>\n` +
        `<meta name="description" content="${safeDescription}">`;

    const blob = new Blob([meta], {
        type: "text/html"
    });

    downloadBlob(blob, "seo-meta-tags.html");
}

/* Website Ready */
console.log("World Online Tools loaded successfully.");
