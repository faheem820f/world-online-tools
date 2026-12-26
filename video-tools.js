"use strict";

/* WORLD ONLINE TOOLS - VIDEO TOOLS */

let ffmpegInstance = null;
let ffmpegLoading = false;

/* 1. Load FFmpeg */
async function loadVideoEngine() {
    if (ffmpegInstance) return ffmpegInstance;

    if (ffmpegLoading) {
        while (ffmpegLoading) {
            await new Promise(resolve => setTimeout(resolve, 300));
        }

        if (ffmpegInstance) return ffmpegInstance;
    }

    ffmpegLoading = true;

    try {
        if (!window.FFmpegWASM) {
            throw new Error("FFmpeg library is not loaded.");
        }

        const { FFmpeg } = window.FFmpegWASM;
        const ffmpeg = new FFmpeg();

        const baseURL =
            "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd";

        async function makeBlobURL(url, type) {
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error("Unable to download FFmpeg engine.");
            }

            const blob = await response.blob();

            return URL.createObjectURL(
                new Blob([blob], { type })
            );
        }

        alert("Video engine is loading. Please wait...");

        const coreURL = await makeBlobURL(
            baseURL + "/ffmpeg-core.js",
            "text/javascript"
        );

        const wasmURL = await makeBlobURL(
            baseURL + "/ffmpeg-core.wasm",
            "application/wasm"
        );

        await ffmpeg.load({
            coreURL,
            wasmURL
        });

        ffmpegInstance = ffmpeg;
        return ffmpeg;

    } catch (error) {
        console.error("FFmpeg loading error:", error);
        throw error;

    } finally {
        ffmpegLoading = false;
    }
}

/* 2. Download Video */
function downloadVideo(data, filename, type) {
    const blob = new Blob([data], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 10000);
}

/* 3. Process Video */
async function processVideo(file, command, outputName, mimeType) {
    const ffmpeg = await loadVideoEngine();

    const inputName = "input-video";
    const outputFile = "output-file";

    try {
        await ffmpeg.writeFile(
            inputName,
            new Uint8Array(await file.arrayBuffer())
        );

        await ffmpeg.exec([
            "-i",
            inputName,
            ...command,
            outputFile
        ]);

        const data = await ffmpeg.readFile(outputFile);

        downloadVideo(data, outputName, mimeType);

        alert("Your video is ready!");

    } finally {
        try {
            await ffmpeg.deleteFile(inputName);
        } catch (error) {
            console.warn(error);
        }

        try {
            await ffmpeg.deleteFile(outputFile);
        } catch (error) {
            console.warn(error);
        }
    }
}

/* 4. Video Converter */
async function convertVideo() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "video/*";

    input.onchange = async function () {
        const file = input.files && input.files[0];
        if (!file) return;

        const format = prompt(
            "Choose format:\n1 = MP4\n2 = WebM"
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
                        "-c:a", "aac"
                    ],
                    "converted-video.mp4",
                    "video/mp4"
                );

            } else {
                await processVideo(
                    file,
                    [
                        "-c:v", "libvpx",
                        "-c:a", "libvorbis"
                    ],
                    "converted-video.webm",
                    "video/webm"
                );
            }

        } catch (error) {
            console.error(error);
            alert(
                "Video conversion failed. Try a smaller video or check your internet."
            );
        }
    };

    input.click();
}

/* 5. Video Editor */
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
            if (choice === "1") {
                await processVideo(
                    file,
                    [
                        "-vf", "scale=640:-2",
                        "-c:v", "libx264",
                        "-preset", "ultrafast",
                        "-crf", "30",
                        "-c:a", "aac"
                    ],
                    "compressed-video.mp4",
                    "video/mp4"
                );

            } else if (choice === "2") {
                await processVideo(
                    file,
                    [
                        "-vn",
                        "-c:a", "aac"
                    ],
                    "extracted-audio.m4a",
                    "audio/mp4"
                );

            } else {
                await processVideo(
                    file,
                    [
                        "-an",
                        "-c:v", "libx264",
                        "-preset", "ultrafast"
                    ],
                    "muted-video.mp4",
                    "video/mp4"
                );
            }

        } catch (error) {
            console.error(error);
            alert(
                "Video editing failed. Try a smaller video or check your internet."
            );
        }
    };

    input.click();
}

/* Website Ready */
console.log("World Online Tools video tools loaded successfully.");
