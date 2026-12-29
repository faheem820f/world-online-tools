"use strict";

const API_URL = "https://faheem-ai-api.fb847080.workers.dev/chat";

export function initializeFaheemAI() {
    const form = document.getElementById("aiForm");
    const input = document.getElementById("aiMessage");
    const sendButton = document.getElementById("aiSendButton");
    const chatBox = document.getElementById("aiChatBox");
    const status = document.getElementById("aiStatus");

    if (!form || !input || !sendButton || !chatBox) {
        console.warn("Faheem AI chat elements not found.");
        return;
    }

    let sending = false;
    let selectedFiles = [];

    function updateStatus(message) {
        if (status) status.textContent = message;
    }

    function scrollChat() {
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    async function copyText(text, button) {
        try {
            await navigator.clipboard.writeText(text);
            button.textContent = "Copied ✓";
            button.classList.add("copied");
        } catch {
            const textarea = document.createElement("textarea");
            textarea.value = text;
            textarea.style.position = "fixed";
            textarea.style.opacity = "0";
            document.body.appendChild(textarea);
            textarea.select();

            try {
                document.execCommand("copy");
                button.textContent = "Copied ✓";
                button.classList.add("copied");
            } catch {
                button.textContent = "Copy failed";
            }

            textarea.remove();
        }

        setTimeout(() => {
            button.textContent = "Copy";
            button.classList.remove("copied");
        }, 2000);
    }

    function speakMessage(text, button) {
        if (!("speechSynthesis" in window)) {
            updateStatus("Voice playback is not supported.");
            return;
        }

        window.speechSynthesis.cancel();

        const speech = new SpeechSynthesisUtterance(text);
        speech.lang = "ur-PK";
        speech.rate = 1;
        speech.pitch = 1;

        speech.onstart = () => {
            if (button) button.textContent = "Stop 🔇";
        };

        speech.onend = () => {
            if (button) button.textContent = "Listen 🔊";
        };

        speech.onerror = () => {
            if (button) button.textContent = "Listen 🔊";
        };

        if (button) {
            button.onclick = () => {
                if (window.speechSynthesis.speaking) {
                    window.speechSynthesis.cancel();
                    button.textContent = "Listen 🔊";
                } else {
                    speakMessage(text, button);
                }
            };
        }

        window.speechSynthesis.speak(speech);
    }

    function addMessage(message, type) {
        const wrapper = document.createElement("div");
        wrapper.className = "ai-message " + type;

        const content = document.createElement("div");
        content.className = "ai-message-content";
        content.textContent = message;
        wrapper.appendChild(content);

        if (type === "assistant") {
            const actions = document.createElement("div");
            actions.className = "ai-message-actions";

            const copyButton = document.createElement("button");
            copyButton.type = "button";
            copyButton.className = "ai-copy-button";
            copyButton.textContent = "Copy";
            copyButton.addEventListener("click", () => {
                copyText(message, copyButton);
            });

            const listenButton = document.createElement("button");
            listenButton.type = "button";
            listenButton.className = "ai-listen-button";
            listenButton.textContent = "Listen 🔊";
            listenButton.addEventListener("click", () => {
                speakMessage(message, listenButton);
            });

            actions.appendChild(copyButton);
            actions.appendChild(listenButton);
            wrapper.appendChild(actions);
        }

        chatBox.appendChild(wrapper);
        scrollChat();

        return { wrapper, content };
    }

    function getReply(data) {
        if (typeof data === "string") return data.trim();
        if (!data || typeof data !== "object") return "";

        const possibleReplies = [
            data.reply,
            data.response,
            data.message,
            data.answer,
            data.text,
            data.output,
            data.result
        ];

        for (const reply of possibleReplies) {
            if (typeof reply === "string" && reply.trim()) {
                return reply.trim();
            }
        }

        return data.choices?.[0]?.message?.content?.trim() || "";
    }

    function readFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = () => resolve({
                name: file.name,
                type: file.type || "application/octet-stream",
                size: file.size,
                data: reader.result
            });

            reader.onerror = () => {
                reject(new Error("Unable to read " + file.name));
            };

            reader.readAsDataURL(file);
        });
    }

    function getSelectedFiles() {
        const fileInput = document.getElementById("aiFileInput");
        const galleryInput = document.getElementById("aiGalleryInput");
        const cameraInput = document.getElementById("aiCameraInput");

        const files = [
            ...(fileInput?.files || []),
            ...(galleryInput?.files || []),
            ...(cameraInput?.files || []),
            ...selectedFiles
        ];

        return [...new Map(
            files.map(file => [
                file.name + file.size + file.lastModified,
                file
            ])
        ).values()];
    }

    function showSelectedFiles(files) {
        let preview = document.getElementById("aiFilePreview");

        if (!preview) {
            preview = document.createElement("div");
            preview.id = "aiFilePreview";
            preview.className = "ai-file-preview";
            form.parentNode.insertBefore(preview, form.nextSibling);
        }

        preview.replaceChildren();

        files.forEach(file => {
            const item = document.createElement("div");
            item.className = "ai-file-item";

            const name = document.createElement("span");
            name.textContent = "📎 " + file.name;

            const remove = document.createElement("button");
            remove.type = "button";
            remove.textContent = "×";
            remove.setAttribute("aria-label", "Remove file");

            remove.addEventListener("click", () => {
                selectedFiles = selectedFiles.filter(
                    selected => selected !== file
                );
                showSelectedFiles(getSelectedFiles());
            });

            item.appendChild(name);
            item.appendChild(remove);
            preview.appendChild(item);
        });
    }

    ["aiFileInput", "aiGalleryInput", "aiCameraInput"].forEach(id => {
        const fileInput = document.getElementById(id);
        if (!fileInput) return;

        fileInput.addEventListener("change", () => {
            selectedFiles = getSelectedFiles();
            showSelectedFiles(selectedFiles);
        });
    });

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    let recognition = null;
    let isListening = false;

    function initializeVoiceRecognition(button) {
        if (!SpeechRecognition) {
            button.disabled = true;
            button.textContent = "Voice unavailable";
            return;
        }

        recognition = new SpeechRecognition();
        recognition.lang = "ur-PK";
        recognition.continuous = false;
        recognition.interimResults = true;

        recognition.onstart = () => {
            isListening = true;
            button.textContent = "Listening... 🎙️";
            updateStatus("Listening to your voice...");
        };

        recognition.onresult = event => {
            let transcript = "";

            for (
                let i = event.resultIndex;
                i < event.results.length;
                i++
            ) {
                transcript += event.results[i][0].transcript;
            }

            input.value = transcript;
        };

        recognition.onerror = event => {
            updateStatus("Voice error: " + event.error);
        };

        recognition.onend = () => {
            isListening = false;
            button.textContent = "🎙️ Speak";

            if (input.value.trim()) {
                updateStatus("Voice input ready.");
            }
        };

        button.addEventListener("click", () => {
            if (isListening) {
                recognition.stop();
            } else {
                try {
                    recognition.start();
                } catch (error) {
                    console.error(error);
                }
            }
        });
    }

    let toolbar = document.getElementById("aiExtraButtons");

    if (!toolbar) {
        toolbar = document.createElement("div");
        toolbar.id = "aiExtraButtons";
        toolbar.className = "ai-extra-buttons";
        form.parentNode.insertBefore(toolbar, form);
    }

    const voiceButton = document.createElement("button");
    voiceButton.type = "button";
    voiceButton.className = "ai-voice-button";
    voiceButton.textContent = "🎙️ Speak";
    toolbar.appendChild(voiceButton);

    initializeVoiceRecognition(voiceButton);

    const uploadButton = document.createElement("button");
    uploadButton.type = "button";
    uploadButton.className = "ai-upload-button";
    uploadButton.textContent = "📎 Attach File";

    uploadButton.addEventListener("click", () => {
        const fileInput = document.getElementById("aiFileInput");

        if (fileInput) {
            fileInput.click();
        } else {
            updateStatus("File input is not available.");
        }
    });

    toolbar.appendChild(uploadButton);

    let clearButton = document.getElementById("aiClearChat");

    if (!clearButton) {
        clearButton = document.createElement("button");
        clearButton.id = "aiClearChat";
        clearButton.type = "button";
        clearButton.className = "ai-clear-button";
        clearButton.textContent = "Clear Chat";
        toolbar.appendChild(clearButton);
    }

    clearButton.addEventListener("click", () => {
        if (!confirm("Are you sure you want to clear the chat?")) return;

        chatBox.replaceChildren();
        selectedFiles = [];
        showSelectedFiles([]);

        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }

        updateStatus("Chat cleared.");
    });

    async function handleSubmit(event) {
        event.preventDefault();
        event.stopImmediatePropagation();

        if (sending) return;

        const message = input.value.trim();
        const files = getSelectedFiles();

        if (!message && files.length === 0) {
            input.focus();
            return;
        }

        sending = true;
        sendButton.disabled = true;
        sendButton.textContent = "Sending...";

        if (message) addMessage(message, "user");

        for (const file of files) {
            addMessage("📎 Attached: " + file.name, "user");
        }

        input.value = "";
        updateStatus("Connecting to Faheem AI...");

        const loading = addMessage(
            "Faheem AI is thinking...",
            "assistant"
        );

        try {
            const attachments = [];

            for (const file of files) {
                if (file.size > 8 * 1024 * 1024) {
                    throw new Error(
                        file.name + " is larger than 8 MB."
                    );
                }

                attachments.push(await readFile(file));
            }

            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    message,
                    attachments
                })
            });

            const responseText = await response.text();
            let data;

            try {
                data = JSON.parse(responseText);
            } catch {
                data = responseText;
            }

            if (!response.ok) {
                const serverError =
                    typeof data === "object"
                        ? data.error || data.message
                        : data;

                throw new Error(
                    serverError ||
                    "Server error: " + response.status
                );
            }

            const reply = getReply(data);

            if (!reply) {
                throw new Error(
                    "AI server returned no readable answer."
                );
            }

            loading.wrapper.remove();
            addMessage(reply, "assistant");
            updateStatus("Connected ✓");

        } catch (error) {
            console.error("Faheem AI error:", error);

            loading.content.textContent =
                "Faheem AI could not respond. " +
                (error.message || "Please try again.");

            loading.wrapper.classList.add("error");
            updateStatus("Connection problem");

        } finally {
            sending = false;
            sendButton.disabled = false;
            sendButton.textContent = "Send";
            selectedFiles = [];

            [
                "aiFileInput",
                "aiGalleryInput",
                "aiCameraInput"
            ].forEach(id => {
                const element = document.getElementById(id);
                if (element) element.value = "";
            });

            showSelectedFiles([]);
            scrollChat();
        }
    }

    form.addEventListener("submit", handleSubmit, true);

    console.log("Faheem AI controller initialized.");
}
