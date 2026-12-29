/* =========================================
   WORLD ONLINE TOOLS
   IMAGE TOOLS MODULE
========================================= */

const IMAGE_CONFIG = {
    maxFileSize: 25 * 1024 * 1024,
    supportedTypes: [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif"
    ]
};

function imageChooseFile() {
    return new Promise((resolve, reject) => {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "image/jpeg,image/png,image/webp,image/gif";

        input.onchange = () => {
            const file = input.files?.[0];

            if (!file) {
                reject(new Error("No image selected."));
                return;
            }

            if (!IMAGE_CONFIG.supportedTypes.includes(file.type)) {
                reject(new Error("Please select JPG, PNG, WEBP or GIF."));
                return;
            }

            if (file.size > IMAGE_CONFIG.maxFileSize) {
                reject(new Error("Maximum image size is 25 MB."));
                return;
            }

            resolve(file);
        };

        input.click();
    });
}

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
            reject(new Error("Unable to load image."));
        };

        img.src = url;
    });
}

function imageCanvas(img, width, height) {
    const canvas = document.createElement("canvas");

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");

    if (!ctx) {
        throw new Error("Canvas is not supported.");
    }

    ctx.drawImage(img, 0, 0, width, height);

    return canvas;
}

function imageDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function imageConvertBlob(canvas, type, quality = 0.85) {
    return new Promise((resolve, reject) => {
        canvas.toBlob(
            blob => {
                if (!blob) {
                    reject(new Error("Image conversion failed."));
                    return;
                }

                resolve(blob);
            },
            type,
            quality
        );
    });
}

function imageExtension(type) {
    const extensions = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp"
    };

    return extensions[type] || "png";
}

/* =========================================
   IMAGE COMPRESSOR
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

        imageDownload(blob, "compressed-image.webp");

        return {
            success: true,
            originalSize: file.size,
            compressedSize: blob.size
        };

    } catch (error) {
        console.error("Image compression:", error);
        alert(error.message);
        return { success: false };
    }
}

/* =========================================
   IMAGE RESIZER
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

        if (
            !Number.isInteger(width) ||
            !Number.isInteger(height) ||
            width < 1 ||
            height < 1 ||
            width > 10000 ||
            height > 10000
        ) {
            throw new Error("Enter valid dimensions (1–10000).");
        }

        const canvas = imageCanvas(img, width, height);

        const blob = await imageConvertBlob(
            canvas,
            "image/png"
        );

        imageDownload(blob, "resized-image.png");

        return { success: true, width, height };

    } catch (error) {
        console.error("Image resizing:", error);
        alert(error.message);
        return { success: false };
    }
}

/* =========================================
   IMAGE ENHANCER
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

        for (let i = 0; i < pixels.length; i += 4) {
            pixels[i] = Math.min(255, pixels[i] * 1.08);
            pixels[i + 1] = Math.min(255, pixels[i + 1] * 1.08);
            pixels[i + 2] = Math.min(255, pixels[i + 2] * 1.08);
        }

        ctx.putImageData(imageData, 0, 0);

        const blob = await imageConvertBlob(
            canvas,
            "image/png"
        );

        imageDownload(blob, "enhanced-image.png");

        return { success: true };

    } catch (error) {
        console.error("Image enhancement:", error);
        alert(error.message);
        return { success: false };
    }
}

/* =========================================
   IMAGE FORMAT CONVERTER
========================================= */

export async function convertImage() {
    try {
        const file = await imageChooseFile();
        const img = await imageLoad(file);

        const format = prompt(
            "Choose format: png, jpeg or webp",
            "webp"
        );

        if (!format) return;

        const formats = {
            png: "image/png",
            jpeg: "image/jpeg",
            jpg: "image/jpeg",
            webp: "image/webp"
        };

        const type = formats[format.toLowerCase()];

        if (!type) {
            throw new Error("Unsupported image format.");
        }

        const canvas = imageCanvas(
            img,
            img.naturalWidth,
            img.naturalHeight
        );

        const blob = await imageConvertBlob(canvas, type);

        imageDownload(
            blob,
            `converted-image.${imageExtension(type)}`
        );

        return { success: true };

    } catch (error) {
        console.error("Image conversion:", error);
        alert(error.message);
        return { success: false };
    }
}

/* =========================================
   IMAGE INFORMATION
========================================= */

export async function imageInformation() {
    try {
        const file = await imageChooseFile();
        const img = await imageLoad(file);

        const details = `
Image Name: ${file.name}
Image Type: ${file.type}
File Size: ${(file.size / 1024).toFixed(2)} KB
Width: ${img.naturalWidth}px
Height: ${img.naturalHeight}px
`;

        alert(details);

        return {
            name: file.name,
            type: file.type,
            size: file.size,
            width: img.naturalWidth,
            height: img.naturalHeight
        };

    } catch (error) {
        console.error("Image information:", error);
        alert(error.message);
        return { success: false };
    }
}

/* =========================================
   REMOVE BACKGROUND
   Requires an external AI service.
========================================= */

export async function removeBackground() {
    alert(
        "AI Background Removal requires a connected background-removal API. This feature is not activated yet."
    );

    return { success: false, reason: "API_NOT_CONNECTED" };
}

console.log("World Online Tools: Image Tools Module Loaded");
