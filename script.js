"use strict";

/* =========================================
   WORLD ONLINE TOOLS
   MAIN JAVASCRIPT CONTROLLER
   Founder: Faheem Baloch
========================================= */

import * as Core from "./core.js";
import * as ImageTools from "./image-tools.js";
import * as TextTools from "./text-tools.js";
import * as CodeTools from "./code-tools.js";


/* =========================================
   GLOBAL CONNECTION
========================================= */

window.WOT = Core.WOT;

Object.assign(
    window,
    Core,
    ImageTools,
    TextTools,
    CodeTools
);


/* =========================================
   CODE FORMATTER
========================================= */

async function formatCode() {

    const choice = prompt(
        "Choose code format:\n\n" +
        "1 = HTML\n" +
        "2 = CSS\n" +
        "3 = JavaScript\n" +
        "4 = JSON",
        "1"
    );

    if (choice === null) return;

    try {

        switch (choice) {

            case "1":
                return await CodeTools.formatHTML();

            case "2":
                return await CodeTools.formatCSS();

            case "3":
                return await CodeTools.formatJavaScript();

            case "4":
                return CodeTools.formatJSON();

            default:
                alert("Please choose a number from 1 to 4.");
                return null;
        }

    } catch (error) {

        console.error("Code formatting error:", error);

        alert("Unable to format code. Please try again.");

        return null;
    }
}

window.formatCode = formatCode;


/* =========================================
   FAHEEM AI CHAT CONTROLLER
========================================= */

function initializeFaheemAI() {

    const API_URL =
        "https://faheem-ai-api.fb847080.workers.dev/chat";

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

    function updateStatus(message) {

        if (status) {
            status.textContent = message;
        }
    }

    function addMessage(message, type) {

        const element = document.createElement("div");

        element.className = "ai-message " + type;
        element.textContent = message;

        chatBox.appendChild(element);

        chatBox.scrollTop = chatBox.scrollHeight;

        return element;
    }

    function getReply(data) {

        if (typeof data === "string") {
            return data.trim();
        }

        if (!data || typeof data !== "object") {
            return "";
        }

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

            if (
                typeof reply === "string" &&
                reply.trim()
            ) {
                return reply.trim();
            }
        }

        if (
            data.choices?.[0]?.message?.content
        ) {
            return data.choices[0].message.content.trim();
        }

        return "";
    }

    async function handleSubmit(event) {

        event.preventDefault();

        /*
         * Stop the previous inline submit handler
         * from running a second time.
         */

        event.stopImmediatePropagation();

        if (sending) return;

        const message = input.value.trim();

        const fileInput =
            document.getElementById("aiFileInput");

        const galleryInput =
            document.getElementById("aiGalleryInput");

        const cameraInput =
            document.getElementById("aiCameraInput");

        const attachedFile =
            fileInput?.files?.[0] ||
            galleryInput?.files?.[0] ||
            cameraInput?.files?.[0];

        if (!message && !attachedFile) {
            input.focus();
            return;
        }

        sending = true;

        sendButton.disabled = true;
        sendButton.textContent = "Sending...";

        if (message) {
            addMessage(message, "user");
        }

        if (attachedFile) {

            addMessage(
                "Attached: " + attachedFile.name,
                "user"
            );
        }

        input.value = "";

        updateStatus("Connecting to Faheem AI...");

        const loading = addMessage(
            "Faheem AI is thinking...",
            "assistant"
        );

        try {

            const requestMessage = attachedFile
                ? message +
                  (message ? "\n\n" : "") +
                  "Attached file name: " +
                  attachedFile.name
                : message;

            const response = await fetch(API_URL, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    message: requestMessage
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

            loading.textContent = reply;

            updateStatus("Connected");

        } catch (error) {

            console.error("Faheem AI error:", error);

            loading.textContent =
                "Faheem AI could not respond. " +
                (error.message || "Please try again.");

            loading.classList.add("error");

            updateStatus("Connection problem");

        } finally {

            sending = false;

            sendButton.disabled = false;
            sendButton.textContent = "Send";

            if (fileInput) fileInput.value = "";
            if (galleryInput) galleryInput.value = "";
            if (cameraInput) cameraInput.value = "";

            /*
             * Scroll inside the chat only.
             * Do not move the whole webpage.
             */

            chatBox.scrollTop = chatBox.scrollHeight;

        }
    }

    /*
     * Capture phase prevents the older inline
     * handler from submitting the same message twice.
     */

    form.addEventListener(
        "submit",
        handleSubmit,
        true
    );

    console.log("Faheem AI controller initialized.");

}


/* =========================================
   TOOL SEARCH
========================================= */

function initializeToolSearch() {

    const searchInput =
        document.getElementById("toolSearch");

    const noToolsMessage =
        document.getElementById("noToolsMessage");

    const toolsGrid =
        document.getElementById("toolsGrid");

    if (!searchInput || !toolsGrid) return;

    const cards =
        toolsGrid.querySelectorAll(".tool-card");

    function searchTools() {

        const query =
            searchInput.value.toLowerCase().trim();

        let visibleCount = 0;

        cards.forEach(card => {

            const matched =
                card.textContent.toLowerCase().includes(query);

            card.style.display = matched ? "" : "none";

            if (matched) visibleCount++;

        });

        if (noToolsMessage) {

            noToolsMessage.style.display =
                visibleCount === 0 ? "block" : "none";

        }
    }

    searchInput.addEventListener("input", searchTools);

    searchTools();

}


/* =========================================
   TOOL BUTTON CONNECTION
========================================= */

function initializeToolButtons() {

    const toolsGrid =
        document.getElementById("toolsGrid");

    if (!toolsGrid) return;

    toolsGrid.addEventListener("click", event => {

        const button =
            event.target.closest("[data-action]");

        if (!button) return;

        const action = button.dataset.action;

        const toolFunction = window[action];

        if (typeof toolFunction === "function") {

            try {

                toolFunction();

            } catch (error) {

                console.error(
                    "Tool error:",
                    action,
                    error
                );

                alert(
                    "This tool could not be opened. Please try again."
                );
            }

        } else {

            console.warn(
                "Tool function not available:",
                action
            );

        }
    });

}


/* =========================================
   GLOBAL ERROR HANDLING
========================================= */

window.addEventListener("error", event => {

    console.error(
        "World Online Tools Error:",
        event.message
    );

});


window.addEventListener(
    "unhandledrejection",
    event => {

        console.error(
            "World Online Tools Promise Error:",
            event.reason
        );

    }
);


/* =========================================
   WEBSITE INITIALIZATION
========================================= */

function startWorldOnlineTools() {

    console.log("World Online Tools initialized.");

    console.log("Core Module: Connected");
    console.log("Image Tools: Connected");
    console.log("Text Tools: Connected");
    console.log("Code Tools: Connected");

    initializeFaheemAI();
    initializeToolSearch();
    initializeToolButtons();

}


/* =========================================
   START
========================================= */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        startWorldOnlineTools,
        { once: true }
    );

} else {

    startWorldOnlineTools();

}


console.log(
    "WORLD ONLINE TOOLS | FAHEEM BALOCH"
);
