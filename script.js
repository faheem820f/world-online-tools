"use strict";

/* =========================================
   WORLD ONLINE TOOLS
   MAIN SCRIPT CONTROLLER
   FAHEEM BALOCH
========================================= */

/* =========================================
   IMPORT MAIN MODULES
========================================= */

import * as Core from "./core.js";
import * as ImageTools from "./image-tools.js";
import * as TextTools from "./text-tools.js";
import * as CodeTools from "./code-tools.js";

import { formatCode } from "./code-formatter.js";
import { initializeFaheemAI } from "./faheem-ai.js";

import {
    initializeToolSearch,
    initializeToolButtons
} from "./tools-ui.js";


/* =========================================
   GLOBAL MODULE CONNECTION
========================================= */

window.WOT = Core.WOT;

Object.assign(
    window,
    Core,
    ImageTools,
    TextTools,
    CodeTools,
    {
        formatCode
    }
);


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
   INITIALIZE WEBSITE
========================================= */

let websiteInitialized = false;

function startWorldOnlineTools() {

    if (websiteInitialized) return;

    websiteInitialized = true;

    console.log("World Online Tools initialized.");

    /* Faheem AI */
    try {
        initializeFaheemAI();
    } catch (error) {
        console.error("Faheem AI initialization error:", error);
    }

    /* Tool Search */
    try {
        initializeToolSearch();
    } catch (error) {
        console.error("Tool Search initialization error:", error);
    }

    /* Tool Buttons */
    try {
        initializeToolButtons();
    } catch (error) {
        console.error("Tool Buttons initialization error:", error);
    }

    console.log("All available modules connected.");
}


/* =========================================
   DOM READY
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


/* =========================================
   PROJECT IDENTITY
========================================= */

console.log(
    "WORLD ONLINE TOOLS | FAHEEM BALOCH"
);
