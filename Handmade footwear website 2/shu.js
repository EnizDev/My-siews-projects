// ---------- 1. Collection Category Filters (Men / Women) ----------
document.querySelectorAll(".collection").forEach(function (section) {
  const buttons = section.querySelectorAll(".filters button");
  const cards = section.querySelectorAll(".card");
  const emptyMsg = section.querySelector(".empty-msg");

  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      buttons.forEach(function (b) {
        b.classList.remove("active");
      });
      btn.classList.add("active");

      const filter = btn.dataset.filter;
      let visible = 0;

      cards.forEach(function (card) {
        const show = filter === "all" || card.dataset.category === filter;
        card.hidden = !show;
        if (show) visible++;
      });

      if (emptyMsg) {
        emptyMsg.classList.toggle("show", visible === 0);
      }
    });
  });
});

// ---------- 2. Interactive Shoe Detail Modal ----------
const shoeModal = document.getElementById("shoeModal");
const modalClose = document.getElementById("modalClose");
const modalImg = document.getElementById("modalImg");
const modalTag = document.getElementById("modalTag");
const modalTitle = document.getElementById("modalTitle");
const modalPrice = document.getElementById("modalPrice");
const modalDesc = document.getElementById("modalDesc");
const modalDays = document.getElementById("modalDays");
const modalOrderBtn = document.getElementById("modalOrderBtn");

let selectedShoeName = "";
let selectedShoePrice = "";
let selectedShoeColor = "Espresso Dark Brown";

document.querySelectorAll(".card").forEach(function (card) {
  card.addEventListener("click", function () {
    const img = card.querySelector("img");
    const tag = card.querySelector(".tag");
    const title = card.querySelector("h3");
    const price = card.querySelector(".card-info b");
    const desc = card.querySelector(".card-info p");
    const days = card.querySelector(".footer span");

    selectedShoeName = title ? title.textContent.trim() : "Handmade Footwear";
    selectedShoePrice = price ? price.textContent.trim() : "";

    modalImg.src = img ? img.src : "";
    modalImg.alt = selectedShoeName;
    modalTag.textContent = tag ? tag.textContent.trim() : "";
    modalTitle.textContent = selectedShoeName;
    modalPrice.textContent = selectedShoePrice;
    modalDesc.textContent = desc ? desc.textContent.trim() : "";
    modalDays.textContent = days ? days.textContent.trim() : "";

    shoeModal.hidden = false;
  });
});

document.querySelectorAll("#modalSwatches .swatch-btn").forEach(function (btn) {
  btn.addEventListener("click", function () {
    document
      .querySelectorAll("#modalSwatches .swatch-btn")
      .forEach(function (b) {
        b.classList.remove("active");
      });
    btn.classList.add("active");
    selectedShoeColor = btn.dataset.color;
  });
});

if (modalClose) {
  modalClose.addEventListener("click", function () {
    shoeModal.hidden = true;
  });
}

if (shoeModal) {
  shoeModal.addEventListener("click", function (e) {
    if (e.target === shoeModal) shoeModal.hidden = true;
  });
}

if (modalOrderBtn) {
  modalOrderBtn.addEventListener("click", function () {
    shoeModal.hidden = true;
    openChat();
    sendClientMessage(
      `Hi Maker, I'm interested in the ${selectedShoeName} (${selectedShoePrice}) in ${selectedShoeColor}. Can we discuss my size and customisation?`,
    );
  });
}

// ---------- 3. Human-Only In-Website Chat + Image Uploads + Live Sync ----------
const chat = document.getElementById("chat");
const chatFab = document.getElementById("chatFab");
const chatMessages = document.getElementById("chatMessages");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatImageInput = document.getElementById("chatImageInput");
const uploadBtn = document.getElementById("uploadBtn");
const CHAT_KEY = "shuChatHistory";

let chatHistory = [];
try {
  chatHistory = JSON.parse(localStorage.getItem(CHAT_KEY)) || [];
} catch (e) {}

function saveChat() {
  try {
    localStorage.setItem(CHAT_KEY, JSON.stringify(chatHistory));
  } catch (e) {
    alert(
      "Image is too large for browser storage. Please choose a smaller photo.",
    );
  }
}

function nowTime() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function renderAllMessages() {
  chatMessages.innerHTML = "";

  if (chatHistory.length === 0) {
    const hint = document.createElement("div");
    hint.className = "chat-empty-hint";
    hint.textContent =
      "Welcome to SHU Workshop! Send your foot measurements, upload a reference shoe photo, or ask about custom branding.";
    chatMessages.appendChild(hint);
    return;
  }

  chatHistory.forEach(function (msg) {
    const div = document.createElement("div");
    div.className = "msg " + msg.from;

    const label = document.createElement("span");
    label.className = "sender-label";
    label.textContent = msg.from === "maker" ? "SHU Maker" : "You";
    div.appendChild(label);

    if (msg.text) {
      const p = document.createElement("p");
      p.style.margin = "0";
      p.textContent = msg.text;
      div.appendChild(p);
    }

    if (msg.image) {
      const img = document.createElement("img");
      img.src = msg.image;
      img.alt = "Uploaded footwear or measurement reference";
      div.appendChild(img);
    }

    const time = document.createElement("span");
    time.className = "time";
    time.textContent = msg.time;
    div.appendChild(time);

    chatMessages.appendChild(div);
  });

  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function sendClientMessage(text, image = null) {
  chatHistory.push({
    from: "you",
    text: text,
    image: image,
    time: nowTime(),
  });
  saveChat();
  renderAllMessages();
}

// Live sync when the Maker replies from maker.html in another tab
window.addEventListener("storage", function (event) {
  if (event.key === CHAT_KEY) {
    try {
      chatHistory = JSON.parse(event.newValue) || [];
      renderAllMessages();
      if (chat.hidden && chatHistory.length > 0) {
        openChat();
      }
    } catch (e) {}
  }
});

function openChat() {
  chat.hidden = false;
  chatFab.hidden = true;
  renderAllMessages();
  chatInput.focus();
}

function closeChat() {
  chat.hidden = true;
  chatFab.hidden = false;
}

chatFab.addEventListener("click", openChat);
document.getElementById("openChat").addEventListener("click", openChat);
document.getElementById("chatClose").addEventListener("click", closeChat);

document.getElementById("chatClear").addEventListener("click", function () {
  chatHistory = [];
  saveChat();
  renderAllMessages();
});

chatForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;
  chatInput.value = "";
  sendClientMessage(text);
});

// Client photo upload (shoe design picture or foot measurement photo)
uploadBtn.addEventListener("click", function () {
  chatImageInput.click();
});

chatImageInput.addEventListener("change", function (event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    const caption =
      chatInput.value.trim() || "Attached reference / measurement photo:";
    chatInput.value = "";
    sendClientMessage(caption, e.target.result);
  };
  reader.readAsDataURL(file);
  chatImageInput.value = "";
});

document.querySelectorAll("#chatQuick button").forEach(function (btn) {
  btn.addEventListener("click", function () {
    sendClientMessage(btn.textContent);
  });
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    if (!shoeModal.hidden) shoeModal.hidden = true;
    else if (!chat.hidden) closeChat();
  }
});

// ---------- 4. Custom Order & Branding Form Submission ----------
const customOrderForm = document.getElementById("customOrderForm");

if (customOrderForm) {
  customOrderForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const userName = document.getElementById("userName").value.trim();
    const category = document.getElementById("orderCategory").value;
    const style = document.getElementById("orderStyle").value;
    const color = document.getElementById("orderColor").value;
    const size = document.getElementById("orderSize").value.trim();
    const brand = document.getElementById("orderBrand").value.trim();
    const note = document.getElementById("orderNote").value.trim();

    if (!userName || !size) return;

    let orderSummary = `NEW CUSTOM ORDER\n• Client: ${userName}\n• Section: ${category}\n• Style: ${style}\n• Colour: ${color}\n• Size / Foot CM: ${size}`;
    if (brand) orderSummary += `\n• Branding/Logo: ${brand}`;
    if (note) orderSummary += `\n• Notes: ${note}`;

    openChat();
    sendClientMessage(orderSummary);
    customOrderForm.reset();
  });
}

renderAllMessages();
