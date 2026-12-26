"use strict";

// WORLD ONLINE TOOLS - VIDEO TOOLS

let ffmpegInstance = null;

// Load FFmpeg
async function loadVideoEngine() {
    if (ffmpegInstance) return ffmpegInstance;

    alert("Video engine is loading. Please wait...");

    const { FFmpeg } = FFmpegWASM;
    const ffmpeg = new FFmpeg();

    const baseURL =
        "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd";

    await ffmpeg.load({
        coreURL: baseURL + "/ffmpeg-core.js",
        wasmURL: baseURL + "/ffmpeg-core.wasm"
    });

    ffmpegInstance = ffmpeg;
    return ffmpeg;
}


// Download processed video
function downloadVideo(data, filename, type) {
    const blob = new Blob([data], { type });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 3000);
}


// VIDEO CONVERTER
async function convertVideo() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "video/*";

    input.onchange = async function () {
        const file = input.files[0];
        if (!file) return;

        const format = prompt(
            "Choose format:\n1 = MP4\n2 = WebM\n3 = AVI"
        );

        const formats = {
            "1": "mp4",
            "2": "webm",
            "3": "avi"
        };

        const output = formats[format];

        if (!output) {
            alert("Invalid format.");
            return;
        }

        try {
            const ffmpeg = await loadVideoEngine();

            await ffmpeg.writeFile(
                "input-video",
                new Uint8Array(await file.arrayBuffer())
            );

            const result = await ffmpeg.exec([
                "-i", "input-video",
                "-threads", "1",
                "output." + output
            ]);

            if (result !== 0) {
                throw new Error("Conversion failed");
            }

            const data = await ffmpeg.readFile(
                "output." + output
            );

            downloadVideo(
                data,
                "converted-video." + output,
                "video/" + output
            );

            alert("Video converted successfully!");

        } catch (error) {
            console.error(error);
            alert("Video conversion failed. Try a smaller video.");
        }
    };

    input.click();
}


// VIDEO EDITOR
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
            "2 = Extract Audio\n" +
            "3 = Mute Video\n"
        );

        if (!["1", "2", "3"].includes(choice)) {
            alert("Invalid option.");
            return;
        }

        try {
            const ffmpeg = await loadVideoEngine();

            await ffmpeg.writeFile(
                "input-video",
                new Uint8Array(await file.arrayBuffer())
            );

            let command;
            let filename;
            let type;

            if (choice === "1") {
                command = [
                    "-i", "input-video",
                    "-vf", "scale=640:-2",
                    "-c:v", "libx264",
                    "-preset", "ultrafast",
                    "-crf", "30",
                    "-c:a", "aac",
                    "edited.mp4"
                ];

                filename = "compressed-video.mp4";
                type = "video/mp4";

            } else if (choice === "2") {
                command = [
                    "-i", "input-video",
                    "-vn",
                    "-c:a", "mp3",
                    "edited.mp3"
                ];

                filename = "extracted-audio.mp3";
                type = "audio/mpeg";

            } else {
                command = [
                    "-i", "input-video",
                    "-an",
                    "-c:v", "copy",
                    "edited.mp4"
                ];

                filename = "muted-video.mp4";
                type = "video/mp4";
            }

            const result = await ffmpeg.exec(command);

            if (result !== 0) {
                throw new Error("Editing failed");
            }

            const data = await ffmpeg.readFile(
                choice === "2" ? "edited.mp3" : "edited.mp4"
            );

            downloadVideo(data, filename, type);

            alert("Video editing completed!");

        } catch (error) {
            console.error(error);
            alert("Video editing failed. Try a smaller video.");
        }
    };

    input.click();
}

console.log("Video tools loaded.");
