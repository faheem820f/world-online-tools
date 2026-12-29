"use strict";

/* =========================================
   WORLD ONLINE TOOLS
   CORE ENGINE
   ========================================= */


/* -----------------------------------------
   MAIN APPLICATION REFERENCES
----------------------------------------- */

export const WOT = {
    get workspace() {
        return document.getElementById("workspace");
    },

    get toolsGrid() {
        return document.getElementById("toolsGrid");
    },

    get toolSearch() {
        return document.getElementById("toolSearch");
    }
};


/* -----------------------------------------
   SHOW RESULT
----------------------------------------- */

export function showResult(content, target = "result") {
    const element = typeof target === "string"
        ? document.getElementById(target)
        : target;

    if (!element) {
        console.warn("World Online Tools: Result element not found.");
        return false;
    }

    element.innerHTML = String(content ?? "");
    element.hidden = false;

    return true;
}


/* -----------------------------------------
   ESCAPE HTML
----------------------------------------- */

export function escapeHTML(value) {
    const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    };

    return String(value ?? "").replace(
        /[&<>"']/g,
        character => entities[character]
    );
}


/* -----------------------------------------
   DOWNLOAD FILE
----------------------------------------- */

export function downloadBlob(blob, filename = "download") {
    if (!(blob instanceof Blob)) {
        throw new Error("Invalid file data.");
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1500);

    return true;
}


/* -----------------------------------------
   CHOOSE FILE
----------------------------------------- */

export function chooseFile(options = {}) {
    return new Promise(resolve => {
        const input = document.createElement("input");

        input.type = "file";
        input.accept = options.accept || "*/*";
        input.multiple = Boolean(options.multiple);

        let completed = false;

        function finish(files) {
            if (completed) return;

            completed = true;
            input.remove();

            if (options.multiple) {
                resolve(files);
            } else {
                resolve(files[0] || null);
            }
        }

        input.addEventListener("change", () => {
            finish(Array.from(input.files || []));
        });

        input.addEventListener("cancel", () => {
            finish([]);
        });

        input.click();
    });
}


/* -----------------------------------------
   VALIDATE FILE
----------------------------------------- */

export function validateFile(file, options = {}) {
    if (!file) {
        return false;
    }

    if (
        options.maxSize &&
        file.size > options.maxSize
    ) {
        return false;
    }

    if (
        options.accept &&
        !options.accept.split(",").some(type => {
            type = type.trim();

            return type.endsWith("/*")
                ? file.type.startsWith(type.slice(0, -1))
                : file.type === type;
        })
    ) {
        return false;
    }

    return true;
}


/* -----------------------------------------
   READ IMAGE FILE
----------------------------------------- */

export function readImageFile(file) {
    return new Promise((resolve, reject) => {
        if (!file || !file.type.startsWith("image/")) {
            reject(new Error("Please select a valid image file."));
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            const image = new Image();

            image.onload = () => resolve(image);

            image.onerror = () => {
                reject(new Error("Unable to load image."));
            };

            image.src = reader.result;
        };

        reader.onerror = () => {
            reject(new Error("Unable to read image file."));
        };

        reader.readAsDataURL(file);
    });
}


/* -----------------------------------------
   READ TEXT FILE
----------------------------------------- */

export function readTextFile(file) {
    return new Promise((resolve, reject) => {
        if (!file) {
            reject(new Error("No file selected."));
            return;
        }

        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);

        reader.onerror = () => {
            reject(new Error("Unable to read file."));
        };

        reader.readAsText(file);
    });
}


/* -----------------------------------------
   CANVAS TO BLOB
----------------------------------------- */

export function canvasToBlob(
    canvas,
    type = "image/png",
    quality = 0.92
) {
    return new Promise((resolve, reject) => {
        if (!canvas || typeof canvas.toBlob !== "function") {
            reject(new Error("Invalid canvas."));
            return;
        }

        canvas.toBlob(blob => {
            if (!blob) {
                reject(new Error("Could not create image file."));
                return;
            }

            resolve(blob);
        }, type, quality);
    });
}


/* -----------------------------------------
   CREATE CANVAS
----------------------------------------- */

export function createCanvas(width, height) {
    const canvas = document.createElement("canvas");

    canvas.width = Math.max(1, Number(width) || 1);
    canvas.height = Math.max(1, Number(height) || 1);

    return canvas;
}


/* -----------------------------------------
   IMAGE PREVIEW
----------------------------------------- */

const previewURLs = new WeakMap();

export function imagePreview(
    file,
    target = "imagePreview"
) {
    return new Promise((resolve, reject) => {
        if (!file || !file.type.startsWith("image/")) {
            reject(new Error("Please select a valid image."));
            return;
        }

        const image = document.createElement("img");
        const url = URL.createObjectURL(file);

        image.src = url;
        image.alt = "Image Preview";
        image.style.maxWidth = "100%";
        image.style.height = "auto";

        image.onload = () => {
            const element = typeof target === "string"
                ? document.getElementById(target)
                : target;

            if (element) {
                const previousURL = previewURLs.get(element);

                if (previousURL) {
                    URL.revokeObjectURL(previousURL);
                }

                previewURLs.set(element, url);
                element.replaceChildren(image);
            } else {
                setTimeout(() => URL.revokeObjectURL(url), 1000);
            }

            resolve(image);
        };

        image.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error("Image preview failed."));
        };
    });
}


/* -----------------------------------------
   FORMAT FILE SIZE
----------------------------------------- */

export function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) {
        return "0 Bytes";
    }

    if (bytes === 0) {
        return "0 Bytes";
    }

    const units = [
        "Bytes",
        "KB",
        "MB",
        "GB",
        "TB"
    ];

    const index = Math.min(
        Math.floor(Math.log(bytes) / Math.log(1024)),
        units.length - 1
    );

    return `${(bytes / Math.pow(1024, index)).toFixed(2)} ${units[index]}`;
}


/* -----------------------------------------
   COPY TEXT
----------------------------------------- */

export async function copyText(text) {
    try {
        await navigator.clipboard.writeText(String(text));
        return true;
    } catch (error) {
        console.error("Copy failed:", error);
        return false;
    }
}


/* -----------------------------------------
   CORE ENGINE STATUS
----------------------------------------- */

console.log(
    "World Online Tools Core Engine Loaded Successfully."
);
