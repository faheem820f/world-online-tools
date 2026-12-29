"use strict";

export function initializeToolSearch() {
    const searchInput = document.getElementById("toolSearch");
    const noToolsMessage = document.getElementById("noToolsMessage");
    const toolsGrid = document.getElementById("toolsGrid");

    if (!searchInput || !toolsGrid) return;

    const cards = toolsGrid.querySelectorAll(".tool-card");

    function searchTools() {
        const query = searchInput.value.toLowerCase().trim();
        let visibleCount = 0;

        cards.forEach(card => {
            const matched = card.textContent.toLowerCase().includes(query);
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

export function initializeToolButtons() {
    const toolsGrid = document.getElementById("toolsGrid");
    if (!toolsGrid) return;

    toolsGrid.addEventListener("click", event => {
        const button = event.target.closest("[data-action]");
        if (!button) return;

        const action = button.dataset.action;
        const toolFunction = window[action];

        if (typeof toolFunction === "function") {
            try {
                toolFunction();
            } catch (error) {
                console.error("Tool error:", action, error);
                alert("This tool could not be opened. Please try again.");
            }
        } else {
            console.warn("Tool function not available:", action);
        }
    });
}
