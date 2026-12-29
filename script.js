"use strict";

/* =========================================
   WORLD ONLINE TOOLS
   MAIN JAVASCRIPT CONTROLLER
   Founder: Faheem Baloch
========================================= */

// Import Core Module
import * as Core from "./core.js";

// Import Image Tools
import * as ImageTools from "./image-tools.js";

// Import Text Tools
import * as TextTools from "./text-tools.js";

// Import Developer Tools
import * as CodeTools from "./code-tools.js";


/* =========================================
   GLOBAL CONNECTION
========================================= */

window.WOT = Core.WOT;


/* =========================================
   CONNECT ALL TOOLS
========================================= */

Object.assign(
    window,
    Core,
    ImageTools,
    TextTools,
    CodeTools
);


/* =========================================
   CODE FORMATTER CONNECTION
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

    if (choice === null) {
        return;
    }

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

                alert(
                    "Please choose a number from 1 to 4."
                );

                return null;

        }

    } catch (error) {

        console.error(
            "Code formatting error:",
            error
        );

        alert(
            "Unable to format code. Please try again."
        );

        return null;

    }
}

window.formatCode = formatCode;


/* =========================================
   WEBSITE INITIALIZATION
========================================= */

function initializeWorldTools() {

    console.log(
        "World Online Tools initialized."
    );

    console.log("Core Module: Connected");

    console.log("Image Tools: Connected");

    console.log("Text Tools: Connected");

    console.log("Code Tools: Connected");

    console.log("Video Tools: Loaded through index.html");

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

    if (!searchInput || !toolsGrid) {
        return;
    }

    const cards =
        toolsGrid.querySelectorAll(".tool-card");

    function searchTools() {

        const query =
            searchInput.value.toLowerCase().trim();

        let visibleCount = 0;

        cards.forEach(card => {

            const content =
                card.textContent.toLowerCase();

            const matched =
                content.includes(query);

            card.style.display =
                matched ? "" : "none";

            if (matched) {
                visibleCount++;
            }

        });

        if (noToolsMessage) {

            noToolsMessage.style.display =
                visibleCount === 0 ? "block" : "none";

        }

    }

    searchInput.addEventListener(
        "input",
        searchTools
    );

    searchTools();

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
   START WEBSITE
========================================= */

function startWorldOnlineTools() {

    initializeWorldTools();

    initializeToolSearch();

}


if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        startWorldOnlineTools,
        { once: true }
    );

} else {

    startWorldOnlineTools();

}


/* =========================================
   FINAL MESSAGE
========================================= */

console.log(
    "WORLD ONLINE TOOLS | FAHEEM BALOCH"
);
