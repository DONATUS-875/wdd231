import { escapeHTML } from "./utils.js";


// Select the navigation elements
const menuButton = document.querySelector("#menu-button");
const navigation = document.querySelector("#nav-bar");

// Toggle the mobile navigation menu
menuButton.addEventListener("click", () => {
    const isExpanded = menuButton.getAttribute("aria-expanded") === "true";

    menuButton.setAttribute("aria-expanded", String(!isExpanded));

    menuButton.setAttribute(
        "aria-label",
        isExpanded ? "Open navigation menu" : "Close navigation menu"
    );

    menuButton.textContent = isExpanded ? "☰" : "✕";

    navigation.classList.toggle("open");
});

// Automatically display the page's last modified date and time
const lastModified = document.querySelector("#last-modified");

if (lastModified) {
    const modifiedDate = new Date(document.lastModified);

    const formattedDate = new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Africa/Lagos"
    }).format(modifiedDate);

    lastModified.textContent = escapeHTML(formattedDate);
}

// Automatically update the copyright year
const currentYear = document.querySelector("#current-year");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}