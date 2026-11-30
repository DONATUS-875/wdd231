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
