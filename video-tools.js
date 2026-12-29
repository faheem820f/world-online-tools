"use strict";

/* =========================================
   WORLD ONLINE TOOLS
   VIDEO TOOLS MODULE
   Founder: Faheem Baloch
========================================= */

(function () {

    let videoEngine = null;
    let videoEngineLoading = false;

    const MAX_VIDEO_SIZE = 100 * 1024 * 1024;


    /* =========================================
       1. ELEMENTS
    ========================================= */

    function getVideoInput() {
        return document.getElementById("videoInput");
    }

    function getProgressBox() {
        return document.getElementById("videoProgress");
    }

    function getResultBox() {
        return document.getElementById("videoResult");
    }


    /* =========================================
       2. STATUS
    ========================================= */

    function showVideoStatus(message) {

        const box = getProgressBox();

        if (box) {
            box.textContent = message;
        }

        console.log("Video Tools:", message);
    }


    function getVideoEngineStatus() {

        if (videoEngine) {
            return "Video engine is ready.";
        }

        if (videoEngineLoading) {
            return "Video engine is loading.";
        }

        return "Video engine has not been loaded.";
    }


    /* =========================================
       3. SELECT VIDEO
    ========================================= */

    function selectVideoFile() {

        const input = getVideoInput();

        if (!input) {
            alert("Video input not found.");
            return;
        }

        input.click();
    }


    /* =========================================
       4. VALIDATE VIDEO
    ========================================= */

    function getSelectedVideo() {

        const input = getVideoInput();

        if (!input || !input.files.length) {

            alert("Please select a video first.");

            return null;
        }

        const file = input.files[0];

        if (!file.type.startsWith("video/")) {

            alert("Please select a valid video file.");

            return null;
        }

        if (file.size > MAX_VIDEO_SIZE) {

            alert("Video size must be 100 MB or less.");

            return null;
        }

        return file;
    }


    /* =========================================
       5. LOAD VIDEO ENGINE
    ========================================= */

    async function loadVideoEngine() {

        if (videoEngine) {
            return videoEngine;
        }

        if (videoEngineLoading) {

            throw new Error(
                "Video engine is already loading."
            );
        }

        videoEngineLoading = true;

        showVideoStatus("Loading video engine...");

        try {

            const { FFmpeg } = await import(
                "https://esm.sh/@ffmpeg/ffmpeg@0.12.10"
            );

            const { toBlobURL } = await import(
                "https://esm.sh/@ffmpeg/util@0.12.1"
            );

            const engine = new FFmpeg();

            engine.on("log", ({ message }) => {

                console.log("FFmpeg:", message);

            });

            engine.on("progress", ({ progress }) => {

                const percentage = Math.min(
                    100,
                    Math.round(progress * 100)
                );

                showVideoStatus(
                    "Processing video: " +
                    percentage +
                    "%"
                );

            });

            const baseURL =
                "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd";

            await engine.load({

                coreURL: await toBlobURL(
                    baseURL + "/ffmpeg-core.js",
                    "text/javascript"
                ),

                wasmURL: await toBlobURL(
                    baseURL + "/ffmpeg-core.wasm",
                    "application/wasm"
                )

            });

            videoEngine = engine;

            showVideoStatus("Video engine ready.");

            return videoEngine;

        } catch (error) {

            videoEngine = null;

            console.error("Video engine error:", error);

            showVideoStatus(
                "Unable to load video engine."
            );

            throw error;

        } finally {

            videoEngineLoading = false;

        }
    }


    /* =========================================
       6. PROCESS VIDEO
    ========================================= */

    async function processVideo(options) {

        const file = getSelectedVideo();

        if (!file) return;

        let engine;

        let inputName;
        let outputName;

        try {

            engine = await loadVideoEngine();

            showVideoStatus("Preparing video...");

            const extension =
                file.name.split(".").pop().toLowerCase();

            inputName =
                "input_" + Date.now() + "." + extension;

            outputName =
                "output_" +
                Date.now() +
                "." +
                options.extension;

            const fileData = new Uint8Array(
                await file.arrayBuffer()
            );

            await engine.writeFile(
                inputName,
                fileData
            );

            showVideoStatus("Processing video...");

            const command = [
                "-y",
                "-i",
                inputName,
                ...options.arguments,
                outputName
            ];

            const exitCode = await engine.exec(command);

            if (exitCode !== 0) {

                throw new Error(
                    "Video processing failed."
                );
            }

            const outputData =
                await engine.readFile(outputName);

            const blob = new Blob(
                [outputData],
                { type: options.mimeType }
            );

            if (!blob.size) {

                throw new Error(
                    "Generated video is empty."
                );
            }

            const url = URL.createObjectURL(blob);

            const box = getResultBox();

            if (box) {

                box.replaceChildren();

                const heading =
                    document.createElement("h3");

                heading.textContent =
                    "Your video is ready!";

                const download =
                    document.createElement("a");

                download.href = url;

                download.download = outputName;

                download.textContent =
                    "⬇ Download " + outputName;

                download.className = "btn";

                const preview =
                    document.createElement("video");

                preview.src = url;

                preview.controls = true;

                preview.playsInline = true;

                preview.style.maxWidth = "100%";

                box.appendChild(heading);

                box.appendChild(preview);

                box.appendChild(download);

            }

            showVideoStatus(
                "Video processing completed successfully."
            );

            return blob;

        } catch (error) {

            console.error("Video processing error:", error);

            showVideoStatus(
                "Video processing failed. Please try again."
            );

            alert(
                "Video processing failed. " +
                "Please check your internet connection " +
                "and try a smaller video."
            );

        } finally {

            if (engine) {

                try {

                    if (inputName) {
                        await engine.deleteFile(inputName);
                    }

                    if (outputName) {
                        await engine.deleteFile(outputName);
                    }

                } catch (cleanupError) {

                    console.log(
                        "Temporary file cleanup:",
                        cleanupError
                    );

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


        /* COMPRESS VIDEO */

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


        /* EXTRACT AUDIO */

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


        /* REMOVE SOUND */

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
       9. CLEAR VIDEO RESULT
    ========================================= */

    function clearVideoResult() {

        const box = getResultBox();

        if (box) {
            box.replaceChildren();
        }

        showVideoStatus("");

    }


    /* =========================================
       10. GLOBAL CONNECTION
    ========================================= */

    window.selectVideoFile = selectVideoFile;

    window.convertVideo = convertVideo;

    window.editVideo = editVideo;

    window.processVideo = processVideo;

    window.loadVideoEngine = loadVideoEngine;

    window.showVideoStatus = showVideoStatus;

    window.getVideoEngineStatus = getVideoEngineStatus;

    window.clearVideoResult = clearVideoResult;


    /* =========================================
       11. INITIALIZATION
    ========================================= */

    console.log(
        "World Online Tools Video Tools loaded."
    );

})();
