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
   WEBSITE INITIALIZATION
========================================= */

function initializeWorldTools() {

    console.log("World Online Tools initialized.");

    console.log("Core Module: Connected");

    console.log("Image Tools: Connected");

    console.log("Text Tools: Connected");

    console.log("Code Tools: Connected");

}


/* =========================================
   TOOL SEARCH
========================================= */

function initializeToolSearch() {

    const searchInput = document.getElementById("toolSearch");

    if (!searchInput) return;

    searchInput.addEventListener("input", () => {

        const query = searchInput.value.toLowerCase().trim();

        const cards = document.querySelectorAll(".tool-card");

        cards.forEach(card => {

            const content = card.textContent.toLowerCase();

            card.style.display =
                content.includes(query) ? "" : "none";

        });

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


window.addEventListener("unhandledrejection", event => {

    console.error(
        "World Online Tools Promise Error:",
        event.reason
    );

});


/* =========================================
   START WEBSITE
========================================= */

if (document.readyState === "loading") {

    document.addEventListener("DOMContentLoaded", () => {

        initializeWorldTools();
        initializeToolSearch();

    });

} else {

    initializeWorldTools();
    initializeToolSearch();

}


console.log("WORLD ONLINE TOOLS | FAHEEM BALOCH");
