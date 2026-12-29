"use strict";

const API_URL = "https://faheem-ai-api.fb847080.workers.dev/chat";
const MEMORY_KEY = "faheem_ai_conversation_v1";
const MAX_HISTORY = 12;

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

    form.noValidate = true;

    let sending = false;
    let selectedFiles = [];
    let recognition = null;
    let isListening = false;

    let conversationHistory = loadMemory();

    const fileInputIds = [
        "aiFileInput",
        "aiGalleryInput",
        "aiCameraInput"
    ];

    function loadMemory() {
        try {
            const saved = localStorage.getItem(MEMORY_KEY);

            if (!saved) return [];

            const parsed = JSON.parse(saved);

            if (!Array.isArray(parsed)) return [];

            return parsed
                .filter(item =>
                    item &&
                    ["user", "assistant"].includes(item.role) &&
                    typeof item.content === "string"
                )
                .slice(-MAX_HISTORY);

        } catch (error) {
            console.error("Memory loading error:", error);
            return [];
        }
    }

    function saveMemory() {
        try {
            conversationHistory =
                conversationHistory.slice(-MAX_HISTORY);

            localStorage.setItem(
                MEMORY_KEY,
                JSON.stringify(conversationHistory)
            );

        } catch (error) {
            console.error("Memory saving error:", error);
            updateStatus("Memory could not be saved.");
        }
    }

    function remember(role, content) {

        if (!content || !content.trim()) return;

        conversationHistory.push({
            role,
            content: content.trim()
        });

        conversationHistory =
            conversationHistory.slice(-MAX_HISTORY);

        saveMemory();
    }

    function updateStatus(message) {
        if (status) status.textContent = message;
    }

    function scrollChat() {
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    function clearFileInputs() {
        fileInputIds.forEach(id => {
            const element = document.getElementById(id);
            if (element) element.value = "";
        });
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

    function getPreviewBox() {
        return (
            document.getElementById("aiPreview") ||
            document.getElementById("aiFilePreview")
        );
    }

    function showSelectedFiles() {

        const preview = getPreviewBox();

        if (!preview) return;

        preview.replaceChildren();

        selectedFiles.forEach((file, index) => {

            const item = document.createElement("div");
            item.className = "ai-file-item";

            if (file.type.startsWith("image/")) {

                const image = document.createElement("img");

                image.src = URL.createObjectURL(file);
                image.alt = file.name;
                image.className = "ai-preview-image";

                item.appendChild(image);
            }

            const name = document.createElement("span");
            name.textContent = file.name;

            item.appendChild(name);

            const remove = document.createElement("button");

            remove.type = "button";
            remove.textContent = "×";
            remove.setAttribute(
                "aria-label",
                "Remove " + file.name
            );

            remove.addEventListener("click", () => {
                selectedFiles.splice(index, 1);
                showSelectedFiles();
            });

            item.appendChild(remove);
            preview.appendChild(item);
        });
    }

    fileInputIds.forEach(id => {

        const fileInput = document.getElementById(id);

        if (!fileInput) return;

        fileInput.addEventListener("change", () => {

            const newFiles = Array.from(fileInput.files || []);

            newFiles.forEach(file => {

                const exists = selectedFiles.some(existing =>
                    existing.name === file.name &&
                    existing.size === file.size &&
                    existing.lastModified === file.lastModified
                );

                if (!exists) selectedFiles.push(file);
            });

            fileInput.value = "";

            showSelectedFiles();
        });
    });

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
            copyButton.textContent = "Copy";

            copyButton.addEventListener("click", async () => {

                try {
                    await navigator.clipboard.writeText(message);
                    copyButton.textContent = "Copied ✓";

                } catch {
                    copyButton.textContent = "Copy failed";
                }

                setTimeout(() => {
                    copyButton.textContent = "Copy";
                }, 2000);
            });

            const listenButton = document.createElement("button");

            listenButton.type = "button";
            listenButton.textContent = "Listen 🔊";

            listenButton.addEventListener("click", () => {
                speakMessage(message, listenButton);
            });

            actions.append(copyButton, listenButton);
            wrapper.appendChild(actions);
        }

        chatBox.appendChild(wrapper);
        scrollChat();

        return { wrapper, content };
    }

    function restoreConversation() {

        chatBox.replaceChildren();

        conversationHistory.forEach(item => {
            addMessage(item.content, item.role);
        });

        if (conversationHistory.length > 0) {
            updateStatus("Previous conversation restored.");
        } else {
            updateStatus("Faheem AI is ready.");
        }
    }

    function addAttachmentMessage(file, attachment) {

        const wrapper = document.createElement("div");

        wrapper.className =
            "ai-message user ai-attachment-message";

        const name = document.createElement("div");

        name.textContent = "📎 " + file.name;

        wrapper.appendChild(name);

        if (
            file.type.startsWith("image/") &&
            attachment &&
            attachment.data
        ) {

            const image = document.createElement("img");

            image.src = attachment.data;
            image.alt = file.name;
            image.loading = "lazy";

            wrapper.appendChild(image);
        }

        chatBox.appendChild(wrapper);
        scrollChat();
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

    const voiceButton =
        document.getElementById("aiVoiceButton");

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (voiceButton) {

        if (!SpeechRecognition) {

            voiceButton.disabled = true;
            voiceButton.textContent = "Voice unavailable";

        } else {

            recognition = new SpeechRecognition();

            recognition.lang = "ur-PK";
            recognition.continuous = false;
            recognition.interimResults = true;

            recognition.onstart = () => {

                isListening = true;

                voiceButton.textContent = "Listening... 🎙️";

                updateStatus("Listening to your voice...");
            };

            recognition.onresult = event => {

                let transcript = "";

                for (
                    let i = event.resultIndex;
                    i < event.results.length;
                    i++
                ) {
                    transcript +=
                        event.results[i][0].transcript;
                }

                input.value = transcript;
            };

            recognition.onerror = event => {
                updateStatus("Voice error: " + event.error);
            };

            recognition.onend = () => {

                isListening = false;

                voiceButton.textContent = "🎙️ Speak";

                updateStatus("Voice input ready.");
            };

            voiceButton.addEventListener("click", () => {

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
    }

    const clearButton =
        document.getElementById("clearChatButton") ||
        document.getElementById("aiClearChat");

    if (clearButton) {

        clearButton.addEventListener("click", () => {

            if (!confirm("Are you sure you want to clear the chat?")) {
                return;
            }

            chatBox.replaceChildren();

            conversationHistory = [];

            saveMemory();

            selectedFiles = [];

            showSelectedFiles();

            clearFileInputs();

            if (window.speechSynthesis) {
                window.speechSynthesis.cancel();
            }

            updateStatus("Chat and saved conversation cleared.");
        });
    }

    async function handleSubmit(event) {

        event.preventDefault();
        event.stopImmediatePropagation();

        if (sending) return;

        const message = input.value.trim();

        const files = [...selectedFiles];

        if (!message && files.length === 0) {
            input.focus();
            return;
        }

        sending = true;

        sendButton.disabled = true;
        sendButton.textContent = "Sending...";

        updateStatus("Preparing your message...");

        let loading = null;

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

            if (message) {
                addMessage(message, "user");
            }

            files.forEach((file, index) => {
                addAttachmentMessage(
                    file,
                    attachments[index]
                );
            });

            input.value = "";

            updateStatus("Connecting to Faheem AI...");

            loading = addMessage(
                "Faheem AI is thinking...",
                "assistant"
            );

            const previousHistory = [
                ...conversationHistory
            ];

            const response = await fetch(API_URL, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    message,

                    attachments,

                    history: previousHistory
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

            const userMemoryText =
                message ||
                (
                    files.length
                        ? "Please analyze the attached files: " +
                          files.map(file => file.name).join(", ")
                        : ""
                );

            remember("user", userMemoryText);

            remember("assistant", reply);

            updateStatus("Connected ✓ Memory saved.");

        } catch (error) {

            console.error("Faheem AI error:", error);

            if (loading) {

                loading.content.textContent =
                    "Faheem AI could not respond. " +
                    (error.message || "Please try again.");

                loading.wrapper.classList.add("error");

            } else {

                addMessage(
                    "Error: " +
                    (error.message || "Please try again."),
                    "assistant"
                );
            }

            updateStatus("Connection problem");

        } finally {

            sending = false;

            sendButton.disabled = false;
            sendButton.textContent = "Send";

            selectedFiles = [];

            clearFileInputs();

            showSelectedFiles();

            scrollChat();
        }
    }

    form.addEventListener("submit", handleSubmit, true);

    restoreConversation();

    console.log(
        "Faheem AI initialized with local conversation memory."
    );
}

     