const form = document.getElementById("registrationForm");
const formPage = document.getElementById("formPage");
const idCardPage = document.getElementById("idCardPage");

const inputName = document.getElementById("inputName");
const inputEmail = document.getElementById("inputEmail");
const inputMatric = document.getElementById("inputMatric");
const inputCourse = document.getElementById("inputCourse");
const photoInput = document.getElementById("inputPhoto");

const cardName = document.getElementById("cardName");
const cardEmail = document.getElementById("cardEmail");
const cardMatric = document.getElementById("cardMatric");
const cardDept = document.getElementById("cardDept");
const cardGender = document.getElementById("cardGender");
const cardImage = document.getElementById("cardImage");

// Matric numbers already registered in this browser
const usedMatrics = JSON.parse(localStorage.getItem("registeredMatrics")) || [];

// Only writes text if the element exists, so a missing id can't crash the script
function setText(element, text) {
  if (element) element.textContent = text;
}

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const matric = inputMatric.value.trim().toUpperCase();

  if (usedMatrics.includes(matric)) {
    alert("This matric number has already been registered");
    return;
  }

  // Fill the ID card
  setText(cardName, inputName.value.trim());
  setText(cardEmail, inputEmail.value.trim());
  setText(cardMatric, matric);
  setText(cardDept, inputCourse.value.trim());

  const selectedGender = document.querySelector('input[name="gender"]:checked');
  if (selectedGender) setText(cardGender, selectedGender.value);

  if (photoInput.files && photoInput.files[0]) {
    const reader = new FileReader();
    reader.onload = function (e) {
      cardImage.src = e.target.result;
    };
    reader.readAsDataURL(photoInput.files[0]);
  }

  // Show the card first...
  formPage.classList.add("hidden");
  idCardPage.classList.remove("hidden");

  // ...and save the matric number last, only after everything above worked
  usedMatrics.push(matric);
  localStorage.setItem("registeredMatrics", JSON.stringify(usedMatrics));
});
