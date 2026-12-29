"use strict";

/* =========================================
   WORLD ONLINE TOOLS
   VIDEO TOOLS MODULE
   Founder: Faheem Baloch
========================================= */

(function () {

    let videoEngine = null;
    let videoEnginePromise = null;
    let isProcessing = false;
    let resultURL = null;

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

        if (videoEnginePromise) {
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

        if (!input || !input.files || !input.files.length) {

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

        if (file.size === 0) {

            alert("The selected video is empty.");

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

        if (videoEnginePromise) {
            return videoEnginePromise;
        }

        videoEnginePromise = (async function () {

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
                        Math.max(0, Math.round(progress * 100))
                    );

                    showVideoStatus(
                        "Processing video: " +
                        percentage +
                        "%"
                    );

                });

                const baseURL =
                    "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd";

                const coreURL = await toBlobURL(
                    baseURL + "/ffmpeg-core.js",
                    "text/javascript"
                );

                const wasmURL = await toBlobURL(
                    baseURL + "/ffmpeg-core.wasm",
                    "application/wasm"
                );

                await engine.load({

                    coreURL: coreURL,

                    wasmURL: wasmURL

                });

                videoEngine = engine;

                showVideoStatus("Video engine ready.");

                return engine;

            } catch (error) {

                videoEngine = null;

                console.error(
                    "Video engine loading error:",
                    error
                );

                showVideoStatus(
                    "Unable to load video engine. Check your internet connection."
                );

                throw error;

            } finally {

                videoEnginePromise = null;

            }

        })();

        return videoEnginePromise;
    }

    /* =========================================
       6. CLEAR OLD RESULT
    ========================================= */

    function clearVideoResult() {

        const box = getResultBox();

        if (resultURL) {

            URL.revokeObjectURL(resultURL);

            resultURL = null;
        }

        if (box) {
            box.replaceChildren();
        }

        showVideoStatus("");

    }

    /* =========================================
       7. PROCESS VIDEO
    ========================================= */

    async function processVideo(options) {

        if (isProcessing) {

            showVideoStatus(
                "Another video operation is already running."
            );

            return;
        }

        if (!options || !options.extension || !options.arguments) {

            alert("Invalid video operation.");

            return;
        }

        const file = getSelectedVideo();

        if (!file) {
            return;
        }

        isProcessing = true;

        let engine = null;

        let inputName = null;

        let outputName = null;

        try {

            clearVideoResult();

            showVideoStatus("Preparing video...");

            engine = await loadVideoEngine();

            const originalExtension =
                file.name.includes(".")
                    ? file.name.split(".").pop().toLowerCase()
                    : "mp4";

            const safeExtension =
                /^[a-z0-9]{1,8}$/.test(originalExtension)
                    ? originalExtension
                    : "mp4";

            const operationID =
                Date.now() + "_" +
                Math.random().toString(36).slice(2, 8);

            inputName =
                "input_" + operationID + "." + safeExtension;

            outputName =
                "output_" +
                operationID +
                "." +
                options.extension;

            showVideoStatus("Reading video file...");

            const fileData = new Uint8Array(
                await file.arrayBuffer()
            );

            showVideoStatus("Loading video into processor...");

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
                    "FFmpeg returned an unsuccessful exit code."
                );
            }

            showVideoStatus("Preparing download...");

            const outputData = await engine.readFile(
                outputName
            );

            const blob = new Blob(

                [outputData],

                {
                    type: options.mimeType
                }

            );

            if (!blob.size) {

                throw new Error(
                    "Generated file is empty."
                );
            }

            const box = getResultBox();

            if (!box) {

                throw new Error(
                    "Video result area not found."
                );
            }

            resultURL = URL.createObjectURL(blob);

            /* RESULT HEADING */

            const heading =
                document.createElement("h3");

            heading.textContent =
                "Your file is ready!";

            /* VIDEO OR AUDIO PREVIEW */

            let preview;

            if (options.mimeType.startsWith("audio/")) {

                preview = document.createElement("audio");

                preview.controls = true;

            } else {

                preview = document.createElement("video");

                preview.controls = true;

                preview.playsInline = true;

            }

            preview.src = resultURL;

            preview.style.maxWidth = "100%";

            /* DOWNLOAD BUTTON */

            const download =
                document.createElement("a");

            download.href = resultURL;

            download.download = outputName;

            download.textContent =
                "⬇ Download " + outputName;

            download.className = "btn";

            /* FILE INFORMATION */

            const information =
                document.createElement("p");

            information.textContent =
                "File size: " +
                (blob.size / (1024 * 1024)).toFixed(2) +
                " MB";

            box.replaceChildren(

                heading,

                preview,

                information,

                download

            );

            showVideoStatus(
                "Video processing completed successfully."
            );

            return blob;

        } catch (error) {

            console.error(
                "Video processing error:",
                error
            );

            showVideoStatus(
                "Video processing failed. Please try again."
            );

            alert(
                "Video processing failed.\n\n" +
                "Possible reasons:\n" +
                "1. Internet connection problem.\n" +
                "2. Unsupported video format.\n" +
                "3. Insufficient device memory.\n" +
                "4. Video processing engine error."
            );

            return null;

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

                    console.warn(
                        "Temporary file cleanup:",
                        cleanupError
                    );

                }
            }

            isProcessing = false;

        }
    }

    /* =========================================
       8. VIDEO CONVERTER
    ========================================= */

    async function convertVideo() {

        const choice = prompt(

            "Choose video format:\n\n" +
            "1 = MP4\n" +
            "2 = WebM",

            "1"

        );

        if (choice === null) {
            return;
        }

        if (choice === "1") {

            await processVideo({

                extension: "mp4",

                mimeType: "video/mp4",

                arguments: [

                    "-c:v",
                    "libx264",

                    "-preset",
                    "ultrafast",

                    "-crf",
                    "28",

                    "-c:a",
                    "aac",

                    "-b:a",
                    "128k",

                    "-movflags",
                    "+faststart"

                ]

            });

        } else if (choice === "2") {

            await processVideo({

                extension: "webm",

                mimeType: "video/webm",

                arguments: [

                    "-c:v",
                    "libvpx",

                    "-b:v",
                    "1M",

                    "-c:a",
                    "libvorbis"

                ]

            });

        } else {

            alert("Please choose 1 or 2.");

        }
    }

    /* =========================================
       9. VIDEO EDITOR
    ========================================= */

    async function editVideo() {

        const choice = prompt(

            "Choose an editing operation:\n\n" +

            "1 = Compress Video\n" +

            "2 = Extract Audio\n" +

            "3 = Remove Video Sound",

            "1"

        );

        if (choice === null) {
            return;
        }

        /* COMPRESS VIDEO */

        if (choice === "1") {

            await processVideo({

                extension: "mp4",

                mimeType: "video/mp4",

                arguments: [

                    "-c:v",
                    "libx264",

                    "-preset",
                    "ultrafast",

                    "-crf",
                    "32",

                    "-c:a",
                    "aac",

                    "-b:a",
                    "96k",

                    "-movflags",
                    "+faststart"

                ]

            });

        /* EXTRACT AUDIO */

        } else if (choice === "2") {

            await processVideo({

                extension: "m4a",

                mimeType: "audio/mp4",

                arguments: [

                    "-vn",

                    "-c:a",
                    "aac",

                    "-b:a",
                    "128k"

                ]

            });

        /* REMOVE SOUND */

        } else if (choice === "3") {

            await processVideo({

                extension: "mp4",

                mimeType: "video/mp4",

                arguments: [

                    "-c:v",
                    "libx264",

                    "-preset",
                    "ultrafast",

                    "-crf",
                    "23",

                    "-an",

                    "-movflags",
                    "+faststart"

                ]

            });

        } else {

            alert("Please choose 1, 2 or 3.");

        }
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
