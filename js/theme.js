// Theme toggle for light / dark mode, keeps track of user's pref in local storage

const themeToggle = document.querySelector("#dark-mode-toggle");
const savedTheme = localStorage.getItem("theme");

themeToggle.checked = savedTheme === "dark";

themeToggle.addEventListener("change", function () {
    const theme = themeToggle.checked ? "dark" : "light";
    localStorage.setItem("theme", theme);
});