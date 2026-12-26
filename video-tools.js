"use strict";

/* =====================================
   WORLD ONLINE TOOLS
   VIDEO TOOLS - COMPLETE VERSION
===================================== */

let ffmpegInstance = null;
let ffmpegLoadPromise = null;

/* 1. LOAD FFMPEG ENGINE */

async function loadVideoEngine() {

    if (ffmpegInstance) {
        return ffmpegInstance;
    }

    if (ffmpegLoadPromise) {
        return ffmpegLoadPromise;
    }

    ffmpegLoadPromise = (async function () {

        try {

            if (!window.FFmpegWASM) {
                throw new Error(
                    "FFmpeg library is missing. Check the script in index.html."
                );
            }

            const { FFmpeg } = window.FFmpegWASM;

            const ffmpeg = new FFmpeg();

            const baseURL =
                "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd";

            // Download FFmpeg core files
            async function makeBlobURL(url, mimeType) {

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

            const coreURL = await makeBlobURL(
                baseURL + "/ffmpeg-core.js",
                "text/javascript"
            );

            const wasmURL = await makeBlobURL(
                baseURL + "/ffmpeg-core.wasm",
                "application/wasm"
            );

            // Load engine
            await ffmpeg.load({
                coreURL: coreURL,
                wasmURL: wasmURL
            });

            ffmpegInstance = ffmpeg;

            console.log("FFmpeg engine loaded successfully.");

            return ffmpeg;

        } catch (error) {

            console.error("FFmpeg Engine Error:", error);

            throw error;

        } finally {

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

async function processVideo(
    file,
    command,
    outputName,
    mimeType
) {

    const ffmpeg = await loadVideoEngine();

    const inputName = "input-video.mp4";

    // IMPORTANT: Output filename must have an extension.
    const outputFile = outputName;

    try {

        console.log("Preparing video...");

        await ffmpeg.writeFile(
            inputName,
            new Uint8Array(
                await file.arrayBuffer()
            )
        );

        console.log("Processing video...");

        await ffmpeg.exec([
            "-y",
            "-i",
            inputName,
            ...command,
            outputFile
        ]);

        console.log("Reading processed video...");

        const data = await ffmpeg.readFile(outputFile);

        if (!data || data.length === 0) {
            throw new Error("The output video is empty.");
        }

        downloadVideo(
            data,
            outputName,
            mimeType
        );

        alert("Success! Your video is ready.");

    } finally {

        try {
            await ffmpeg.deleteFile(inputName);
        } catch (error) {
            console.warn("Input cleanup:", error);
        }

        try {
            await ffmpeg.deleteFile(outputFile);
        } catch (error) {
            console.warn("Output cleanup:", error);
        }

    }
}


/* 4. SHOW VIDEO ERROR */

function showVideoError(error, toolName) {

    console.error(toolName + " Error:", error);

    let message = error && error.message
        ? error.message
        : String(error);

    if (
        message.includes("fetch") ||
        message.includes("download") ||
        message.includes("FFmpeg library")
    ) {

        alert(
            "Video engine could not load.\n\n" +
            "Please check your internet connection " +
            "and FFmpeg library."
        );

    } else {

        alert(
            toolName + " failed.\n\n" +
            "Error: " + message
        );

    }
}


/* 5. VIDEO CONVERTER */

async function convertVideo() {

    const input = document.createElement("input");

    input.type = "file";
    input.accept = "video/*";

    input.onchange = async function () {

        const file = input.files && input.files[0];

        if (!file) return;

        const format = prompt(
            "VIDEO CONVERTER\n\n" +
            "1 = MP4\n" +
            "2 = WebM"
        );

        if (format !== "1" && format !== "2") {

            alert("Please choose 1 or 2.");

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

            showVideoError(error, "Video Conversion");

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

        const file = input.files && input.files[0];

        if (!file) return;

        const choice = prompt(
            "VIDEO EDITOR\n\n" +
            "1 = Compress Video\n" +
            "2 = Extract Audio (M4A)\n" +
            "3 = Mute Video"
        );

        if (!["1", "2", "3"].includes(choice)) {

            alert("Please choose 1, 2, or 3.");

            return;
        }

        try {

            // COMPRESS VIDEO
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

            // EXTRACT AUDIO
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

            // MUTE VIDEO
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

            showVideoError(error, "Video Editing");

        }

    };

    input.click();
}


/* 7. WEBSITE READY */

console.log(
    "World Online Tools Video System Loaded Successfully."
);
