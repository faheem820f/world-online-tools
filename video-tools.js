"use strict";

/* WORLD ONLINE TOOLS - VIDEO SYSTEM */

let ffmpegInstance = null;
let ffmpegLoadPromise = null;
let workerBlobURL = null;
let coreBlobURL = null;
let wasmBlobURL = null;

/* 1. LOAD FFmpeg */

async function loadVideoEngine() {

    if (ffmpegInstance) return ffmpegInstance;
    if (ffmpegLoadPromise) return ffmpegLoadPromise;

    ffmpegLoadPromise = (async function () {

        try {

            if (!window.FFmpegWASM ||
                !window.FFmpegWASM.FFmpeg) {
                throw new Error("FFmpeg library not found.");
            }

            const FFmpeg = window.FFmpegWASM.FFmpeg;
            const ffmpeg = new FFmpeg();

            const ffmpegBase =
                "https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.10/dist/umd";

            const coreBase =
                "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd";

            async function makeBlobURL(url, type) {

                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error("Could not download: " + url);
                }

                const data = await response.arrayBuffer();

                return URL.createObjectURL(
                    new Blob([data], { type: type })
                );
            }

            /* Load worker from CDN as Blob */

            workerBlobURL = await makeBlobURL(
                ffmpegBase + "/814.ffmpeg.js",
                "text/javascript"
            );

            /* Load FFmpeg core */

            coreBlobURL = await makeBlobURL(
                coreBase + "/ffmpeg-core.js",
                "text/javascript"
            );

            wasmBlobURL = await makeBlobURL(
                coreBase + "/ffmpeg-core.wasm",
                "application/wasm"
            );

            await ffmpeg.load({

                classWorkerURL: workerBlobURL,
                coreURL: coreBlobURL,
                wasmURL: wasmBlobURL

            });

            ffmpegInstance = ffmpeg;

            console.log("FFmpeg loaded successfully.");

            return ffmpeg;

        } catch (error) {

            console.error("FFmpeg loading error:", error);

            throw error;

        } finally {

            if (workerBlobURL) {
                URL.revokeObjectURL(workerBlobURL);
                workerBlobURL = null;
            }

            if (coreBlobURL) {
                URL.revokeObjectURL(coreBlobURL);
                coreBlobURL = null;
            }

            if (wasmBlobURL) {
                URL.revokeObjectURL(wasmBlobURL);
                wasmBlobURL = null;
            }

            ffmpegLoadPromise = null;
        }

    })();

    return ffmpegLoadPromise;
}


/* 2. DOWNLOAD VIDEO */

function downloadVideo(data, filename, mimeType) {

    const blob = new Blob(
        [data],
        { type: mimeType }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(function () {
        URL.revokeObjectURL(url);
    }, 10000);
}


/* 3. PROCESS VIDEO */

async function processVideo(file, command, outputName, mimeType) {

    const ffmpeg = await loadVideoEngine();

    const extension = file.name.includes(".")
        ? file.name.split(".").pop().toLowerCase()
        : "mp4";

    const inputName = "input-video." + extension;

    try {

        await ffmpeg.writeFile(
            inputName,
            new Uint8Array(await file.arrayBuffer())
        );

        const result = await ffmpeg.exec([
            "-y",
            "-i",
            inputName,
            ...command,
            outputName
        ]);

        if (result !== 0) {
            throw new Error("Video processing failed.");
        }

        const data = await ffmpeg.readFile(outputName);

        if (!data || data.length === 0) {
            throw new Error("Output video is empty.");
        }

        downloadVideo(data, outputName, mimeType);

        alert("Success! Your file is ready.");

    } finally {

        try {
            await ffmpeg.deleteFile(inputName);
        } catch (e) {}

        try {
            await ffmpeg.deleteFile(outputName);
        } catch (e) {}

    }
}


/* 4. ERROR MESSAGE */

function showVideoError(error, toolName) {

    console.error(toolName, error);

    const message = error && error.message
        ? error.message
        : String(error);

    alert(toolName + " failed.\n\n" + message);
}


/* 5. VIDEO CONVERTER */

async function convertVideo() {

    const input = document.createElement("input");

    input.type = "file";
    input.accept = "video/*";

    input.onchange = async function () {

        const file = input.files[0];

        if (!file) return;

        const format = prompt(
            "VIDEO CONVERTER\n\n" +
            "1 = MP4\n" +
            "2 = WebM"
        );

        if (format !== "1" && format !== "2") {
            alert("Choose 1 or 2.");
            return;
        }

        try {

            if (format === "1") {

                await processVideo(
                    file,
                    [
                        "-c:v", "libx264",
                        "-preset", "ultrafast",
                        "-crf", "28",
                        "-c:a", "aac",
                        "-b:a", "128k"
                    ],
                    "converted-video.mp4",
                    "video/mp4"
                );

            } else {

                await processVideo(
                    file,
                    [
                        "-c:v", "libvpx",
                        "-deadline", "realtime",
                        "-cpu-used", "8",
                        "-c:a", "libvorbis"
                    ],
                    "converted-video.webm",
                    "video/webm"
                );

            }

        } catch (error) {

            showVideoError(error, "Video Converter");

        }
    };

    input.click();
}


/* 6. VIDEO EDITOR */

async function editVideo() {

    const input = document.createElement("input");

    input.type = "file";
    input.accept = "video/*";

    input.onchange = async function () {

        const file = input.files[0];

        if (!file) return;

        const choice = prompt(
            "VIDEO EDITOR\n\n" +
            "1 = Compress Video\n" +
            "2 = Extract Audio (M4A)\n" +
            "3 = Mute Video"
        );

        if (!["1", "2", "3"].includes(choice)) {
            alert("Choose 1, 2 or 3.");
            return;
        }

        try {

            if (choice === "1") {

                await processVideo(
                    file,
                    [
                        "-vf", "scale=640:-2",
                        "-c:v", "libx264",
                        "-preset", "ultrafast",
                        "-crf", "30",
                        "-c:a", "aac",
                        "-b:a", "96k"
                    ],
                    "compressed-video.mp4",
                    "video/mp4"
                );

            }

            else if (choice === "2") {

                await processVideo(
                    file,
                    [
                        "-vn",
                        "-c:a", "aac",
                        "-b:a", "128k"
                    ],
                    "extracted-audio.m4a",
                    "audio/mp4"
                );

            }

            else if (choice === "3") {

                await processVideo(
                    file,
                    [
                        "-an",
                        "-c:v", "libx264",
                        "-preset", "ultrafast",
                        "-crf", "28"
                    ],
                    "muted-video.mp4",
                    "video/mp4"
                );

            }

        } catch (error) {

            showVideoError(error, "Video Editor");

        }
    };

    input.click();
}


/* 7. READY */

console.log("World Online Tools Video System Ready.");

        
