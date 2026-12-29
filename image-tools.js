"use strict";

/* =========================================
   WORLD ONLINE TOOLS
   IMAGE TOOLS MODULE
   Founder: Faheem Baloch
========================================= */


/* =========================================
   1. IMAGE CONFIGURATION
========================================= */

const IMAGE_CONFIG = {

    maxFileSize: 25 * 1024 * 1024,

    supportedTypes: [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif"
    ],

    maxDimension: 10000

};


/* =========================================
   2. IMAGE FILE SELECTOR
========================================= */

function imageChooseFile() {

    return new Promise((resolve, reject) => {

        const input = document.createElement("input");

        input.type = "file";

        input.accept =
            "image/jpeg,image/png,image/webp,image/gif";

        input.onchange = () => {

            const file = input.files?.[0];

            if (!file) {

                reject(new Error("No image selected."));

                return;
            }

            if (!IMAGE_CONFIG.supportedTypes.includes(file.type)) {

                reject(
                    new Error(
                        "Please select JPG, PNG, WEBP or GIF."
                    )
                );

                return;
            }

            if (file.size > IMAGE_CONFIG.maxFileSize) {

                reject(
                    new Error(
                        "Maximum image size is 25 MB."
                    )
                );

                return;
            }

            resolve(file);

        };

        input.click();

    });

}


/* =========================================
   3. IMAGE LOADER
========================================= */

function imageLoad(file) {

    return new Promise((resolve, reject) => {

        const url = URL.createObjectURL(file);

        const img = new Image();

        img.onload = () => {

            URL.revokeObjectURL(url);

            resolve(img);

        };

        img.onerror = () => {

            URL.revokeObjectURL(url);

            reject(
                new Error("Unable to load image.")
            );

        };

        img.src = url;

    });

}


/* =========================================
   4. CANVAS CREATOR
========================================= */

function imageCanvas(img, width, height) {

    const canvas = document.createElement("canvas");

    canvas.width = width;

    canvas.height = height;

    const ctx = canvas.getContext("2d");

    if (!ctx) {

        throw new Error(
            "Canvas is not supported by this browser."
        );

    }

    ctx.drawImage(
        img,
        0,
        0,
        width,
        height
    );

    return canvas;

}


/* =========================================
   5. IMAGE DOWNLOAD
========================================= */

function imageDownload(blob, filename) {

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = filename;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => {

        URL.revokeObjectURL(url);

    }, 3000);

}


/* =========================================
   6. CANVAS TO BLOB
========================================= */

function imageConvertBlob(
    canvas,
    type = "image/png",
    quality = 0.85
) {

    return new Promise((resolve, reject) => {

        canvas.toBlob(

            blob => {

                if (!blob) {

                    reject(
                        new Error(
                            "Image conversion failed."
                        )
                    );

                    return;
                }

                resolve(blob);

            },

            type,

            quality

        );

    });

}


/* =========================================
   7. IMAGE EXTENSION
========================================= */

function imageExtension(type) {

    const extensions = {

        "image/jpeg": "jpg",

        "image/png": "png",

        "image/webp": "webp"

    };

    return extensions[type] || "png";

}


/* =========================================
   8. IMAGE SIZE VALIDATION
========================================= */

function validateImageDimensions(width, height) {

    if (

        !Number.isInteger(width) ||

        !Number.isInteger(height) ||

        width < 1 ||

        height < 1 ||

        width > IMAGE_CONFIG.maxDimension ||

        height > IMAGE_CONFIG.maxDimension

    ) {

        throw new Error(
            "Image dimensions must be between 1 and 10000 pixels."
        );

    }

}


/* =========================================
   9. IMAGE COMPRESSOR
========================================= */

export async function compressImage() {

    try {

        const file = await imageChooseFile();

        const img = await imageLoad(file);

        const canvas = imageCanvas(

            img,

            img.naturalWidth,

            img.naturalHeight

        );

        const blob = await imageConvertBlob(

            canvas,

            "image/webp",

            0.65

        );

        imageDownload(
            blob,
            "compressed-image.webp"
        );

        const saved = file.size - blob.size;

        alert(

            "Image compression completed!\n\n" +

            "Original: " +
            (file.size / 1024).toFixed(2) +
            " KB\n" +

            "Compressed: " +
            (blob.size / 1024).toFixed(2) +
            " KB\n\n" +

            "Size difference: " +
            (saved / 1024).toFixed(2) +
            " KB"

        );

        return {

            success: true,

            originalSize: file.size,

            compressedSize: blob.size

        };

    } catch (error) {

        console.error(
            "Image compression:",
            error
        );

        if (error.name !== "AbortError") {
            alert(error.message);
        }

        return { success: false };

    }

}


/* =========================================
   10. IMAGE RESIZER
========================================= */

export async function resizeImage() {

    try {

        const file = await imageChooseFile();

        const img = await imageLoad(file);

        const widthInput = prompt(

            "Enter new image width:",

            img.naturalWidth

        );

        if (widthInput === null) return;

        const heightInput = prompt(

            "Enter new image height:",

            img.naturalHeight

        );

        if (heightInput === null) return;

        const width = Number(widthInput);

        const height = Number(heightInput);

        validateImageDimensions(width, height);

        const canvas = imageCanvas(
            img,
            width,
            height
        );

        const blob = await imageConvertBlob(
            canvas,
            "image/png"
        );

        imageDownload(
            blob,
            "resized-image.png"
        );

        alert("Image resized successfully!");

        return {

            success: true,

            width,

            height

        };

    } catch (error) {

        console.error(
            "Image resizing:",
            error
        );

        alert(error.message);

        return { success: false };

    }

}


/* =========================================
   11. IMAGE ENHANCER
========================================= */

export async function enhanceImage() {

    try {

        const file = await imageChooseFile();

        const img = await imageLoad(file);

        const canvas = imageCanvas(

            img,

            img.naturalWidth,

            img.naturalHeight

        );

        const ctx = canvas.getContext("2d");

        const imageData = ctx.getImageData(

            0,

            0,

            canvas.width,

            canvas.height

        );

        const pixels = imageData.data;

        for (
            let i = 0;
            i < pixels.length;
            i += 4
        ) {

            pixels[i] = Math.min(
                255,
                pixels[i] * 1.08
            );

            pixels[i + 1] = Math.min(
                255,
                pixels[i + 1] * 1.08
            );

            pixels[i + 2] = Math.min(
                255,
                pixels[i + 2] * 1.08
            );

        }

        ctx.putImageData(
            imageData,
            0,
            0
        );

        const blob = await imageConvertBlob(

            canvas,

            "image/png"

        );

        imageDownload(
            blob,
            "enhanced-image.png"
        );

        alert("Image enhancement completed!");

        return { success: true };

    } catch (error) {

        console.error(
            "Image enhancement:",
            error
        );

        alert(error.message);

        return { success: false };

    }

}


/* =========================================
   12. IMAGE FORMAT CONVERTER
========================================= */

export async function convertImage() {

    try {

        const file = await imageChooseFile();

        const img = await imageLoad(file);

        const format = prompt(

            "Choose image format:\n\n" +

            "1 = PNG\n" +

            "2 = JPG\n" +

            "3 = WEBP",

            "3"

        );

        if (format === null) return;

        const formats = {

            "1": "image/png",

            "2": "image/jpeg",

            "3": "image/webp"

        };

        const type = formats[format];

        if (!type) {

            throw new Error(
                "Please choose 1, 2 or 3."
            );

        }

        const canvas = imageCanvas(

            img,

            img.naturalWidth,

            img.naturalHeight

        );

        const blob = await imageConvertBlob(

            canvas,

            type,

            0.9

        );

        imageDownload(

            blob,

            "converted-image." +
            imageExtension(type)

        );

        alert("Image converted successfully!");

        return { success: true };

    } catch (error) {

        console.error(
            "Image conversion:",
            error
        );

        alert(error.message);

        return { success: false };

    }

}


/* =========================================
   13. IMAGE INFORMATION
========================================= */

export async function imageInformation() {

    try {

        const file = await imageChooseFile();

        const img = await imageLoad(file);

        const details =

            "Image Name: " + file.name + "\n" +

            "Image Type: " + file.type + "\n" +

            "File Size: " +
            (file.size / 1024).toFixed(2) +
            " KB\n" +

            "Width: " +
            img.naturalWidth +
            " px\n" +

            "Height: " +
            img.naturalHeight +
            " px";

        alert(details);

        return {

            name: file.name,

            type: file.type,

            size: file.size,

            width: img.naturalWidth,

            height: img.naturalHeight

        };

    } catch (error) {

        console.error(
            "Image information:",
            error
        );

        alert(error.message);

        return { success: false };

    }

}


/* =========================================
   14. IMAGE TO PDF CONVERTER
========================================= */

export async function pdfConvert() {

    try {

        const file = await imageChooseFile();

        const img = await imageLoad(file);

        alert(
            "Preparing your image as a PDF..."
        );

        const { jsPDF } = await import(
            "https://esm.sh/jspdf@2.5.2"
        );

        const orientation =

            img.naturalWidth > img.naturalHeight

                ? "landscape"

                : "portrait";

        const pdf = new jsPDF({

            orientation,

            unit: "px",

            format: [

                img.naturalWidth,

                img.naturalHeight

            ]

        });

        const canvas = imageCanvas(

            img,

            img.naturalWidth,

            img.naturalHeight

        );

        let imageData;

        if (file.type === "image/jpeg") {

            imageData = canvas.toDataURL(
                "image/jpeg",
                0.95
            );

        } else {

            imageData = canvas.toDataURL(
                "image/png"
            );

        }

        pdf.addImage(

            imageData,

            file.type === "image/jpeg"
                ? "JPEG"
                : "PNG",

            0,

            0,

            img.naturalWidth,

            img.naturalHeight

        );

        pdf.save("converted-image.pdf");

        alert("PDF created successfully!");

        return { success: true };

    } catch (error) {

        console.error(
            "Image to PDF:",
            error
        );

        alert(
            "PDF conversion failed. Please try again."
        );

        return { success: false };

    }

}


/* =========================================
   15. CLEAR PHOTO
========================================= */

export function clearPhoto() {

    const possibleInputIds = [

        "imageInput",

        "photoInput",

        "imageFile",

        "uploadImage"

    ];

    possibleInputIds.forEach(id => {

        const input = document.getElementById(id);

        if (input) {

            input.value = "";

        }

    });

    const possiblePreviewIds = [

        "imagePreview",

        "photoPreview",

        "imageResult",

        "imageOutput"

    ];

    possiblePreviewIds.forEach(id => {

        const element = document.getElementById(id);

        if (element) {

            if (
                element.tagName === "IMG" ||
                element.tagName === "VIDEO"
            ) {

                element.removeAttribute("src");

            } else {

                element.replaceChildren();

            }

        }

    });

    alert("Image selection and preview cleared.");

    return { success: true };

}


/* =========================================
   16. REMOVE BACKGROUND
========================================= */

export async function removeBackground() {

    alert(

        "AI Background Removal is not activated yet.\n\n" +

        "A secure background-removal API connection " +

        "is required for this feature."

    );

    return {

        success: false,

        reason: "API_NOT_CONNECTED"

    };

}


/* =========================================
   17. MODULE STATUS
========================================= */

export function getImageToolsStatus() {

    return {

        module: "Image Tools",

        loaded: true,

        features: [

            "Image Compression",

            "Image Resizing",

            "Image Enhancement",

            "Format Conversion",

            "Image Information",

            "Image to PDF",

            "Clear Photo",

            "Background Removal"

        ]

    };

}


/* =========================================
   18. MODULE READY
========================================= */

console.log(
    "World Online Tools: Image Tools Module Loaded."
);

console.log(
    "Image Tools: All available functions registered."
);
