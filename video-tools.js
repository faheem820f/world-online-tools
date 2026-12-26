"use strict";

/* WORLD ONLINE TOOLS - VIDEO SYSTEM */

let ffmpegInstance = null;
let ffmpegLoadPromise = null;
let videoStatusBox = null;

/* 1. STATUS MESSAGE */

function showVideoStatus(message) {

    if (!videoStatusBox) {

        videoStatusBox = document.createElement("div");

        videoStatusBox.style.cssText = `
            position:fixed;
            top:20px;
            left:5%;
            width:90%;
            padding:18px;
            background:#073b8c;
            color:white;
            text-align:center;
            font-size:16px;
            border-radius:12px;
            z-index:999999;
            box-shadow:0 4px 15px #0005;
        `;

        document.body.appendChild(videoStatusBox);
    }

    videoStatusBox.textContent = message;
    videoStatusBox.style.display = "block";
}

function hideVideoStatus() {

    if (videoStatusBox) {
        videoStatusBox.remove();
        videoStatusBox = null;
    }
}


/* 2. LOAD FFmpeg ENGINE */

async function loadVideoEngine() {

    if (ffmpegInstance) {
        return ffmpegInstance;
    }

    if (ffmpegLoadPromise) {
        return ffmpegLoadPromise;
    }

    ffmpegLoadPromise = (async function () {

        let coreURL = null;
        let wasmURL = null;

        try {

            if (
                !window.FFmpegWASM ||
                !window.FFmpegWASM.FFmpeg
            ) {
                throw new Error(
                    "FFmpeg library not found. Check index.html."
                );
            }

            const FFmpeg = window.FFmpegWASM.FFmpeg;

            const ffmpeg = new FFmpeg();

            const baseURL =
                "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd";

            showVideoStatus(
                "Loading video engine. Please wait..."
            );

            async function makeBlobURL(url, type) {

                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error(
                        "Could not download FFmpeg engine."
                    );
                }

                const data = await response.arrayBuffer();

                return URL.createObjectURL(
                    new Blob([data], { type: type })
                );
            }

            coreURL = await makeBlobURL(
                baseURL + "/ffmpeg-core.js",
                "text/javascript"
            );

            wasmURL = await makeBlobURL(
                baseURL + "/ffmpeg-core.wasm",
                "application/wasm"
            );

            await ffmpeg.load({
                coreURL: coreURL,
                wasmURL: wasmURL
            });

            ffmpeg.on("progress", function (event) {

                if (event && typeof event.progress === "number") {

                    const percent = Math.min(
                        100,
                        Math.max(0, Math.round(event.progress * 100))
                    );

                    showVideoStatus(
                        "Processing video: " + percent + "%"
                    );
                }
            });

            ffmpegInstance = ffmpeg;

            return ffmpeg;

        } catch (error) {

            console.error("FFmpeg loading error:", error);

            throw error;

        } finally {

            if (coreURL) {
                URL.revokeObjectURL(coreURL);
            }

            if (wasmURL) {
                URL.revokeObjectURL(wasmURL);
            }

            ffmpegLoadPromise = null;
        }

    })();

    return ffmpegLoadPromise;
}


/* 3. DOWNLOAD FILE */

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
    }, 15000);
}


/* 4. PROCESS VIDEO */

async function processVideo(
    file,
    command,
    outputName,
    mimeType
) {

    let ffmpeg = null;

    const id = Date.now();

    const extension = file.name.includes(".")
        ? file.name.split(".").pop().toLowerCase()
        : "mp4";

    const inputName = "input-" + id + "." + extension;

    try {

        showVideoStatus(
            "Starting video engine..."
        );

        ffmpeg = await loadVideoEngine();

        showVideoStatus(
            "Video processing started. Please wait..."
        );

        await ffmpeg.writeFile(
            inputName,
            new Uint8Array(
                await file.arrayBuffer()
            )
        );

        const result = await ffmpeg.exec([
            "-y",
            "-i",
            inputName,
            ...command,
            outputName
        ]);

        if (result !== 0) {

            throw new Error(
                "Video processing failed. Try a smaller video."
            );
        }

        showVideoStatus(
            "Preparing your download..."
        );

        const data = await ffmpeg.readFile(outputName);

        if (!data || data.length === 0) {

            throw new Error(
                "Output file is empty."
            );
        }

        downloadVideo(
            data,
            outputName,
            mimeType
        );

        showVideoStatus(
            "Success! Your video is ready to download."
        );

        setTimeout(hideVideoStatus, 4000);

    } catch (error) {

        hideVideoStatus();

        throw error;

    } finally {

        if (ffmpeg) {

            try {
                await ffmpeg.deleteFile(inputName);
            } catch (e) {}

            try {
                await ffmpeg.deleteFile(outputName);
            } catch (e) {}
        }
    }
}


/* 5. ERROR MESSAGE */

function showVideoError(error, toolName) {

    console.error(toolName, error);

    hideVideoStatus();

    const message = error && error.message
        ? error.message
        : String(error);

    alert(
        toolName + " failed.\n\n" + message
    );
}


/* 6. VIDEO CONVERTER */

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
            "2 = WebM\n\n" +
            "Enter 1 or 2:"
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
                        "-threads", "1",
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
                        "-threads", "1",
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


/* 7. VIDEO EDITOR */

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
            "3 = Mute Video\n\n" +
            "Enter 1, 2 or 3:"
        );

        if (!["1", "2", "3"].includes(choice)) {

            alert("Please choose 1, 2 or 3.");

            return;
        }

        try {

            /* COMPRESS VIDEO */

            if (choice === "1") {

                await processVideo(
                    file,
                    [
                        "-vf", "scale=640:-2",
                        "-c:v", "libx264",
                        "-preset", "ultrafast",
                        "-crf", "30",
                        "-threads", "1",
                        "-c:a", "aac",
                        "-b:a", "96k"
                    ],
                    "compressed-video.mp4",
                    "video/mp4"
                );

            }

            /* EXTRACT AUDIO */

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

            /* MUTE VIDEO */

            else if (choice === "3") {

                await processVideo(
                    file,
                    [
                        "-an",
                        "-c:v", "libx264",
                        "-preset", "ultrafast",
                        "-crf", "28",
                        "-threads", "1"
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


/* 8. READY */

console.log(
    "World Online Tools Video System Ready."
);
                
    
