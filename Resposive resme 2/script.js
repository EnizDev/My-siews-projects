const toggleBtn = document.querySelector(".theme-toggle");

function updateButton() {
  toggleBtn.innerHTML = document.body.classList.contains("dark-mode")
    ? "☀️ Light Mode"
    : "🌙 Dark Mode";
}

function toggleDarkMode() {
  document.body.classList.toggle("dark-mode");
  updateButton();
  try {
    localStorage.setItem(
      "theme",
      document.body.classList.contains("dark-mode") ? "dark" : "light",
    );
  } catch (e) {}
}

// Remember the last theme
try {
  if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-mode");
  }
} catch (e) {}
updateButton();

// Project filter
const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach(function (btn) {
  btn.addEventListener("click", function () {
    filterButtons.forEach(function (b) {
      b.classList.remove("active");
    });
    btn.classList.add("active");

    const filter = btn.dataset.filter;
    projectCards.forEach(function (card) {
      const show = filter === "all" || card.dataset.category === filter;
      card.style.display = show ? "block" : "none";
    });
  });
});
