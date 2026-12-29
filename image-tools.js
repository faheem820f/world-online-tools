"use strict";

/* =========================================
   WORLD ONLINE TOOLS
   IMAGE TOOLS
========================================= */

const IMAGE_CONFIG = {
  maxFileSize: 25 * 1024 * 1024,
  maxDimension: 10000,
  allowedTypes: [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif"
  ]
};

let currentImageObjectURL = null;

/* =========================================
   FILE HELPERS
========================================= */

function imageChooseFile() {
  return new Promise((resolve) => {
    const input = document.createElement("input");

    input.type = "file";
    input.accept = "image/jpeg,image/png,image/webp,image/gif";

    input.onchange = () => {
      const file = input.files?.[0];

      if (!file) {
        resolve(null);
        return;
      }

      if (!IMAGE_CONFIG.allowedTypes.includes(file.type)) {
        alert("Please select a JPG, PNG, WEBP or GIF image.");
        resolve(null);
        return;
      }

      if (file.size > IMAGE_CONFIG.maxFileSize) {
        alert("Image size must be 25 MB or less.");
        resolve(null);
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
    const image = new Image();

    image.onload = () => {
      resolve({
        image,
        url,
        width: image.naturalWidth,
        height: image.naturalHeight
      });
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Unable to load this image."));
    };

    image.src = url;
  });
}

function imageCanvas(width, height) {
  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width < 1 ||
    height < 1 ||
    width > IMAGE_CONFIG.maxDimension ||
    height > IMAGE_CONFIG.maxDimension
  ) {
    throw new Error("Invalid image dimensions.");
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width);
  canvas.height = Math.round(height);

  return canvas;
}

function imageConvertBlob(canvas, type, quality = 0.85) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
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

function imageDownload(blob, filename) {
  if (!blob) {
    throw new Error("No image data available.");
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function imageExtension(type) {
  const extensions = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif"
  };

  return extensions[type] || "png";
}

function validateImageDimensions(width, height) {
  return (
    Number.isFinite(width) &&
    Number.isFinite(height) &&
    width > 0 &&
    height > 0 &&
    width <= IMAGE_CONFIG.maxDimension &&
    height <= IMAGE_CONFIG.maxDimension
  );
}

function imageFormatFromPrompt() {
  const choice = prompt(
    "Choose image format:\n\n1 = PNG\n2 = JPG\n3 = WEBP",
    "1"
  );

  if (choice === null) return null;

  const formats = {
    "1": "image/png",
    "2": "image/jpeg",
    "3": "image/webp"
  };

  return formats[choice] || null;
}

async function imageProcess(file, options = {}) {
  const loaded = await imageLoad(file);

  try {
    if (!validateImageDimensions(loaded.width, loaded.height)) {
      throw new Error("Image dimensions are too large.");
    }

    const width = options.width || loaded.width;
    const height = options.height || loaded.height;

    const canvas = imageCanvas(width, height);
    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Canvas is not supported.");
    }

    if (options.background) {
      context.fillStyle = options.background;
      context.fillRect(0, 0, width, height);
    }

    context.drawImage(
      loaded.image,
      0,
      0,
      width,
      height
    );

    return canvas;
  } finally {
    URL.revokeObjectURL(loaded.url);
  }
}

/* =========================================
   IMAGE COMPRESSION
========================================= */

async function compressImage() {
  try {
    const file = await imageChooseFile();
    if (!file) return;

    if (file.type === "image/gif") {
      alert(
        "GIF animation cannot be preserved by this image compressor. Please select a PNG, JPG or WEBP image."
      );
      return;
    }

    const canvas = await imageProcess(file);

    const blob = await imageConvertBlob(
      canvas,
      "image/webp",
      0.70
    );

    imageDownload(blob, "compressed-image.webp");

    const saved = Math.max(
      0,
      100 - (blob.size / file.size) * 100
    );

    alert(
      "Image compressed successfully!\n\n" +
      "Original: " + (file.size / 1024).toFixed(1) + " KB\n" +
      "New size: " + (blob.size / 1024).toFixed(1) + " KB\n" +
      "Size reduction: " + saved.toFixed(1) + "%"
    );

    return {
      success: true,
      originalSize: file.size,
      compressedSize: blob.size
    };

  } catch (error) {
    console.error("Image compression error:", error);
    alert(error.message || "Image compression failed.");
    return null;
  }
}

/* =========================================
   IMAGE RESIZE
========================================= */

async function resizeImage() {
  try {
    const file = await imageChooseFile();
    if (!file) return;

    if (file.type === "image/gif") {
      alert("GIF animation cannot be preserved when resizing.");
      return;
    }

    const loaded = await imageLoad(file);

    let width;
    let height;

    try {
      width = Number(
        prompt("Enter new width in pixels:", loaded.width)
      );

      if (!Number.isInteger(width) || width < 1) {
        alert("Please enter a valid width.");
        return;
      }

      height = Number(
        prompt("Enter new height in pixels:", loaded.height)
      );

      if (!Number.isInteger(height) || height < 1) {
        alert("Please enter a valid height.");
        return;
      }

    } finally {
      URL.revokeObjectURL(loaded.url);
    }

    if (!validateImageDimensions(width, height)) {
      alert("Maximum width and height are 10000 pixels.");
      return;
    }

    const canvas = await imageProcess(file, {
      width,
      height
    });

    const blob = await imageConvertBlob(
      canvas,
      "image/png"
    );

    imageDownload(blob, "resized-image.png");

    alert("Image resized successfully!");

    return { success: true, width, height };

  } catch (error) {
    console.error("Image resize error:", error);
    alert(error.message || "Image resizing failed.");
    return null;
  }
}

/* =========================================
   BASIC IMAGE ENHANCEMENT
========================================= */

async function enhanceImage() {
  try {
    const file = await imageChooseFile();
    if (!file) return;

    if (file.type === "image/gif") {
      alert("GIF animation cannot be preserved during enhancement.");
      return;
    }

    const canvas = await imageProcess(file);
    const context = canvas.getContext("2d");

    const imageData = context.getImageData(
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

    context.putImageData(imageData, 0, 0);

    const blob = await imageConvertBlob(
      canvas,
      "image/png"
    );

    imageDownload(blob, "enhanced-image.png");

    alert(
      "Basic brightness enhancement completed. This is not AI photo restoration."
    );

    return { success: true };

  } catch (error) {
    console.error("Image enhancement error:", error);
    alert(error.message || "Image enhancement failed.");
    return null;
  }
}

/* =========================================
   IMAGE FORMAT CONVERTER
========================================= */

async function convertImage() {
  try {
    const file = await imageChooseFile();
    if (!file) return;

    const format = imageFormatFromPrompt();
    if (!format) {
      alert("Invalid image format selected.");
      return;
    }

    if (file.type === "image/gif") {
      alert(
        "Converting a GIF through Canvas removes its animation. Select a still image instead."
      );
      return;
    }

    if (format === "image/jpeg") {
      alert(
        "JPG does not support transparency. Transparent areas will have a white background."
      );
    }

    const canvas = await imageProcess(file, {
      background: format === "image/jpeg" ? "#ffffff" : null
    });

    const blob = await imageConvertBlob(
      canvas,
      format,
      0.90
    );

    const extension = imageExtension(format);

    imageDownload(
      blob,
      "converted-image." + extension
    );

    alert("Image converted successfully!");

    return {
      success: true,
      format
    };

  } catch (error) {
    console.error("Image conversion error:", error);
    alert(error.message || "Image conversion failed.");
    return null;
  }
}

/* =========================================
   IMAGE INFORMATION
========================================= */

async function imageInformation() {
  try {
    const file = await imageChooseFile();
    if (!file) return;

    const loaded = await imageLoad(file);

    try {
      const sizeKB = (file.size / 1024).toFixed(2);
      const sizeMB = (file.size / (1024 * 1024)).toFixed(2);

      alert(
        "IMAGE INFORMATION\n\n" +
        "Name: " + file.name + "\n" +
        "Type: " + file.type + "\n" +
        "Width: " + loaded.width + " px\n" +
        "Height: " + loaded.height + " px\n" +
        "Size: " + sizeKB + " KB (" + sizeMB + " MB)"
      );

      return {
        name: file.name,
        type: file.type,
        width: loaded.width,
        height: loaded.height,
        size: file.size
      };

    } finally {
      URL.revokeObjectURL(loaded.url);
    }

  } catch (error) {
    console.error("Image information error:", error);
    alert(error.message || "Unable to read image information.");
    return null;
  }
}

/* =========================================
   IMAGE TO PDF
========================================= */

async function pdfConvert() {
  try {
    const file = await imageChooseFile();
    if (!file) return;

    if (file.type === "image/gif") {
      alert("Animated GIF files are not supported for PDF conversion.");
      return;
    }

    const canvas = await imageProcess(file);

    const imageData = canvas.toDataURL("image/jpeg", 0.92);

    const { jsPDF } = await import(
      "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.2/jspdf.es.min.js"
    );

    const pdf = new jsPDF({
      orientation:
        canvas.width > canvas.height ? "landscape" : "portrait",
      unit: "px",
      format: [canvas.width, canvas.height]
    });

    pdf.addImage(
      imageData,
      "JPEG",
      0,
      0,
      canvas.width,
      canvas.height
    );

    pdf.save("image-to-pdf.pdf");

    alert("PDF created successfully!");

    return { success: true };

  } catch (error) {
    console.error("Image PDF error:", error);
    alert(error.message || "PDF conversion failed.");
    return null;
  }
}

/* =========================================
   CLEAR IMAGE PREVIEWS
========================================= */

function clearPhoto() {
  const inputIds = [
    "imageInput",
    "photoInput",
    "imageFile",
    "uploadImage"
  ];

  const previewIds = [
    "imagePreview",
    "photoPreview",
    "imageResult",
    "imageOutput",
    "aiPreview"
  ];

  inputIds.forEach((id) => {
    const element = document.getElementById(id);

    if (element) {
      element.value = "";
    }
  });

  previewIds.forEach((id) => {
    const element = document.getElementById(id);

    if (!element) return;

    if (element.tagName === "IMG") {
      element.removeAttribute("src");
      element.style.display = "none";
    } else {
      element.innerHTML = "";
      element.style.display = "";
    }
  });

  if (currentImageObjectURL) {
    URL.revokeObjectURL(currentImageObjectURL);
    currentImageObjectURL = null;
  }

  return true;
}

/* =========================================
   BACKGROUND REMOVAL
========================================= */

async function removeBackground() {
  alert(
    "Background removal requires an AI image-processing service. This feature is not connected yet and will not pretend to remove the background."
  );

  return {
    success: false,
    code: "API_NOT_CONNECTED"
  };
}

/* =========================================
   IMAGE TOOLS STATUS
========================================= */

function getImageToolsStatus() {
  return {
    available: true,
    maxFileSize: IMAGE_CONFIG.maxFileSize,
    maxDimension: IMAGE_CONFIG.maxDimension,
    supportedFormats: IMAGE_CONFIG.allowedTypes,
    tools: [
      "compressImage",
      "resizeImage",
      "enhanceImage",
      "convertImage",
      "imageInformation",
      "pdfConvert",
      "clearPhoto",
      "removeBackground"
    ]
  };
}

/* =========================================
   EXPORT FUNCTIONS
========================================= */

export {
  imageChooseFile,
  imageLoad,
  imageCanvas,
  imageConvertBlob,
  imageDownload,
  imageExtension,
  validateImageDimensions,
  compressImage,
  resizeImage,
  enhanceImage,
  convertImage,
  imageInformation,
  pdfConvert,
  clearPhoto,
  removeBackground,
  getImageToolsStatus
};
