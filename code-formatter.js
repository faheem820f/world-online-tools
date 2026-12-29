"use strict";

import * as CodeTools from "./code-tools.js";

export async function formatCode() {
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
                return await CodeTools.formatJSON();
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
