"use strict";

/* =========================================
   WORLD ONLINE TOOLS
   VIDEO TOOLS ENGINE
   Created for Faheem Baloch
========================================= */

const VIDEO_CONFIG = {
    maxFileSize: 200 * 1024 * 1024,
    coreVersion: "0.12.10",
    packageVersion: "0.12.10"
};

let videoEngine = null;
let videoEngineLoading = false;
let videoProgressHandlerAdded = false;

/* =========================================
   1. VIDEO STATUS AND PROGRESS
========================================= */

function showVideoStatus(title, message, progress = null) {
    const workspace = document.getElementById("workspace");

    if (!workspace) return;

    let panel = document.getElementById("videoToolResult");

    if (!panel) {
        panel = document.createElement("div");
        panel.id = "videoToolResult";
        panel.className = "info-card";
        workspace.appendChild(panel);
    }

    panel.innerHTML = "";

    const heading = document.createElement("h3");
    heading.textContent = title;

    const description = document.createElement("p");
    description.textContent = message;

    panel.append(heading, description);

    if (progress !== null) {
        const bar = document.createElement("progress");

        bar.max = 100;
        bar.value = Math.max(0, Math.min(100, progress));
        bar.style.width = "100%";
        bar.style.height = "18px";

        const percentage = document.createElement("p");
        percentage.textContent = Math.round(bar.value) + "% completed";

        panel.append(bar, percentage);
    }

    panel.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

/* =========================================
   2. SELECT VIDEO
========================================= */

function selectVideoFile() {
    return new Promise((resolve) => {
        const input = document.createElement("input");

        input.type = "file";
        input.accept = "video/*";

        input.onchange = () => {
            resolve(input.files && input.files[0]
                ? input.files[0]
                : null);
        };

        input.click();
    });
}

/* =========================================
   3. LOAD VIDEO ENGINE
========================================= */

async function loadVideoEngine() {
    if (videoEngine) {
        return videoEngine;
    }

    if (videoEngineLoading) {
        throw new Error(
            "Video engine is already loading. Please wait."
        );
    }

    videoEngineLoading = true;

    let coreBlobURL = null;
    let wasmBlobURL = null;

    try {
        showVideoStatus(
            "Loading Video Engine",
            "Downloading the FFmpeg processing engine. Please wait..."
        );

        const module = await import(
            "https://esm.sh/@ffmpeg/ffmpeg@" +
            VIDEO_CONFIG.packageVersion
        );

        const FFmpeg = module.FFmpeg;

        if (!FFmpeg) {
            throw new Error("FFmpeg module could not be loaded.");
        }

        const baseURL =
            "https://cdn.jsdelivr.net/npm/@ffmpeg/core@" +
            VIDEO_CONFIG.coreVersion +
            "/dist/umd";

        async function createBlobURL(url, mimeType) {
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(
                    "Unable to download FFmpeg engine files."
                );
            }

            const blob = await response.blob();

            return URL.createObjectURL(
                new Blob([blob], { type: mimeType })
            );
        }

        coreBlobURL = await createBlobURL(
            baseURL + "/ffmpeg-core.js",
            "text/javascript"
        );

        wasmBlobURL = await createBlobURL(
            baseURL + "/ffmpeg-core.wasm",
            "application/wasm"
        );

        const ffmpeg = new FFmpeg();

        if (!videoProgressHandlerAdded) {
            ffmpeg.on("progress", ({ progress }) => {
                if (!Number.isFinite(progress)) return;

                const percentage = Math.max(
                    0,
                    Math.min(100, Math.round(progress * 100))
                );

                showVideoStatus(
                    "Processing Video",
                    "FFmpeg is processing your video...",
                    percentage
                );
            });

            videoProgressHandlerAdded = true;
        }

        await ffmpeg.load({
            coreURL: coreBlobURL,
            wasmURL: wasmBlobURL
        });

        videoEngine = ffmpeg;

        showVideoStatus(
            "Video Engine Ready",
            "FFmpeg has loaded successfully."
        );

        return videoEngine;

    } catch (error) {
        console.error("FFmpeg loading error:", error);

        throw new Error(
            "Video engine could not load. Check your internet connection and browser compatibility. " +
            error.message
        );

    } finally {
        videoEngineLoading = false;

        if (coreBlobURL) {
            URL.revokeObjectURL(coreBlobURL);
        }

        if (wasmBlobURL) {
            URL.revokeObjectURL(wasmBlobURL);
        }
    }
}

/* =========================================
   4. SAFE FILE NAMES
========================================= */

function getVideoExtension(filename) {
    const parts = filename.split(".");

    if (parts.length < 2) return "mp4";

    return parts.pop().toLowerCase().replace(/[^a-z0-9]/g, "") || "mp4";
}

function createVideoFileName(extension) {
    return "world-tools-" + Date.now() + "." + extension;
}

/* =========================================
   5. DOWNLOAD VIDEO
========================================= */

function downloadVideoFile(data, filename, mimeType) {
    const blob = new Blob([data], {
        type: mimeType
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 5000);
}

/* =========================================
   6. VIDEO PROCESSING ENGINE
========================================= */

async function processVideo(options = {}) {
    const file = await selectVideoFile();

    if (!file) return;

    if (!file.type.startsWith("video/")) {
        alert("Please select a valid video file.");
        return;
    }

    if (file.size > VIDEO_CONFIG.maxFileSize) {
        alert(
            "Video is too large. Maximum supported file size is 200 MB."
        );
        return;
    }

    let inputName = null;
    let outputName = null;

    try {
        showVideoStatus(
            "Preparing Video",
            "Preparing your selected video..."
        );

        const ffmpeg = await loadVideoEngine();

        const extension = getVideoExtension(file.name);

        inputName = "input-" + Date.now() + "." + extension;

        outputName = createVideoFileName(
            options.extension || "mp4"
        );

        const fileData = new Uint8Array(
            await file.arrayBuffer()
        );

        showVideoStatus(
            "Reading Video",
            "Loading video into the processing engine..."
        );

        await ffmpeg.writeFile(inputName, fileData);

        showVideoStatus(
            "Processing Video",
            "Your video is being processed...",
            0
        );

        await ffmpeg.exec([
            "-y",
            "-i",
            inputName,
            ...options.arguments,
            outputName
        ]);

        showVideoStatus(
            "Preparing Download",
            "Processing finished. Preparing your download..."
        );

        const outputData = await ffmpeg.readFile(outputName);

        if (!outputData || outputData.length === 0) {
            throw new Error("The processed video is empty.");
        }

        downloadVideoFile(
            outputData,
            outputName,
            options.mimeType || "video/mp4"
        );

        showVideoStatus(
            "Video Completed",
            "Your processed file has been downloaded.",
            100
        );

    } catch (error) {
        console.error("Video processing error:", error);

        showVideoStatus(
            "Video Processing Failed",
            error.message || "Unable to process this video."
        );

        alert(
            "Video processing failed.\n\n" +
            (error.message || "Please try another video.")
        );

    } finally {
        if (videoEngine && inputName) {
            try {
                await videoEngine.deleteFile(inputName);
            } catch (error) {
                console.warn("Input cleanup:", error);
            }
        }

        if (videoEngine && outputName) {
            try {
                await videoEngine.deleteFile(outputName);
            } catch (error) {
                console.warn("Output cleanup:", error);
            }
        }
    }
}

/* =========================================
   7. VIDEO CONVERTER
========================================= */

async function convertVideo() {
    const choice = prompt(
        "Choose video format:\n\n" +
        "1 = MP4\n" +
        "2 = WebM",
        "1"
    );

    if (choice === null) return;

    if (choice === "1") {
        await processVideo({
            extension: "mp4",
            mimeType: "video/mp4",
            arguments: [
                "-c:v", "libx264",
                "-preset", "ultrafast",
                "-crf", "28",
                "-c:a", "aac",
                "-b:a", "128k",
                "-movflags", "+faststart"
            ]
        });

    } else if (choice === "2") {
        await processVideo({
            extension: "webm",
            mimeType: "video/webm",
            arguments: [
                "-c:v", "libvpx",
                "-b:v", "1M",
                "-c:a", "libvorbis"
            ]
        });

    } else {
        alert("Please choose 1 or 2.");
    }
}

/* =========================================
   8. VIDEO EDITOR
========================================= */

async function editVideo() {
    const choice = prompt(
        "Choose an editing operation:\n\n" +
        "1 = Compress Video\n" +
        "2 = Extract Audio\n" +
        "3 = Remove Video Sound",
        "1"
    );

    if (choice === null) return;

    if (choice === "1") {
        await processVideo({
            extension: "mp4",
            mimeType: "video/mp4",
            arguments: [
                "-c:v", "libx264",
                "-preset", "ultrafast",
                "-crf", "32",
                "-c:a", "aac",
                "-b:a", "96k",
                "-movflags", "+faststart"
            ]
        });

    } else if (choice === "2") {
        await processVideo({
            extension: "m4a",
            mimeType: "audio/mp4",
            arguments: [
                "-vn",
                "-c:a", "aac",
                "-b:a", "128k"
            ]
        });

    } else if (choice === "3") {
        await processVideo({
            extension: "mp4",
            mimeType: "video/mp4",
            arguments: [
                "-c:v", "libx264",
                "-preset", "ultrafast",
                "-crf", "23",
                "-an",
                "-movflags", "+faststart"
            ]
        });

    } else {
        alert("Please choose 1, 2 or 3.");
    }
}

/* =========================================
   9. VIDEO ENGINE INFORMATION
========================================= */

function getVideoEngineStatus() {
    if (videoEngine) {
        return "Video engine is ready.";
    }

    if (videoEngineLoading) {
        return "Video engine is loading.";
    }

    return "Video engine has not been loaded yet.";
}

console.log("World Online Tools Video Tools loaded.");