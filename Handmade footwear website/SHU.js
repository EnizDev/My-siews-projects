// Filter buttons: each collection (Men / Women) filters on its own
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

// ---------- Chat with the maker ----------
// NOTE: this is the chat window itself (front end only). The maker's replies below are
// automatic. To talk to a real person you need a backend (for example Firebase) or a
// ready-made chat service that you connect to this window.
const chat = document.getElementById("chat");
const chatFab = document.getElementById("chatFab");
const chatMessages = document.getElementById("chatMessages");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const CHAT_KEY = "shuChatHistory";

let chatHistory = [];
try {
  chatHistory = JSON.parse(localStorage.getItem(CHAT_KEY)) || [];
} catch (e) {}

function saveChat() {
  try {
    localStorage.setItem(CHAT_KEY, JSON.stringify(chatHistory));
  } catch (e) {}
}

function nowTime() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function renderMessage(msg) {
  const div = document.createElement("div");
  div.className = "msg " + msg.from;
  div.textContent = msg.text;
  const time = document.createElement("span");
  time.className = "time";
  time.textContent = msg.time;
  div.appendChild(time);
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function addMessage(from, text) {
  const msg = { from: from, text: text, time: nowTime() };
  chatHistory.push(msg);
  saveChat();
  renderMessage(msg);
}

function makerReply(text) {
  const t = text.toLowerCase();
  if (/colou?r|dye|shade/.test(t)) {
    return "Loafers come in 4 colours, Oxfords and Derbys in 3. Tell me which pair and the colour you want, and I'll check with the workshop.";
  }
  if (/day|how long|when|deliver|time/.test(t)) {
    return "Production time: Penny Loafer 14 days, Plain Derby 18 days, Cap-Toe Oxford 21 days. Tell me which pair and I'll confirm your date.";
  }
  if (/size|fit|measure|wide|narrow/.test(t)) {
    return "Send me your foot length in cm (or your usual UK/EU size) and I'll confirm the right fit. Derbys are cut wider through the instep.";
  }
  if (/price|cost|how much|pay|\$/.test(t)) {
    return "Prices: Penny Loafer $185, Plain Derby $210, Cap-Toe Oxford $240. Custom colours can change the price, so tell me what you have in mind.";
  }
  if (/^(hi|hello|hey)\b/.test(t)) {
    return "Hello! Which pair are you interested in?";
  }
  return "Thanks for your message! Tell me which pair you like and what you'd like to change (colour, timing or size), and I'll get back to you with details.";
}

function sendMessage(text) {
  addMessage("you", text);

  const typing = document.createElement("div");
  typing.className = "msg maker typing";
  typing.textContent = "Maker is typing...";
  chatMessages.appendChild(typing);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  setTimeout(function () {
    typing.remove();
    addMessage("maker", makerReply(text));
  }, 1100);
}

function greetIfEmpty() {
  if (chatHistory.length === 0) {
    addMessage(
      "maker",
      "Hello! I'm your SHU maker. Ask me about colours, sizing, how many days a pair takes, or tell me what you'd like to adjust.",
    );
  }
}

function openChat() {
  chat.hidden = false;
  chatFab.hidden = true;
  greetIfEmpty();
  chatMessages.scrollTop = chatMessages.scrollHeight;
  chatInput.focus();
}

function closeChat() {
  chat.hidden = true;
  chatFab.hidden = false;
}

// Show saved messages
chatHistory.forEach(renderMessage);

chatFab.addEventListener("click", openChat);
document.getElementById("openChat").addEventListener("click", openChat);
document.getElementById("chatClose").addEventListener("click", closeChat);

document.getElementById("chatClear").addEventListener("click", function () {
  chatHistory = [];
  saveChat();
  chatMessages.innerHTML = "";
  greetIfEmpty();
});

chatForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;
  chatInput.value = "";
  sendMessage(text);
});

document.querySelectorAll("#chatQuick button").forEach(function (btn) {
  btn.addEventListener("click", function () {
    sendMessage(btn.textContent);
  });
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && !chat.hidden) closeChat();
});

// ---------- Custom Order Form Integration ----------
const customOrderForm = document.getElementById("customOrderForm");

if (customOrderForm) {
  customOrderForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const style = document.getElementById("orderStyle").value;
    const color = document.getElementById("orderColor").value;
    const size = document.getElementById("orderSize").value.trim();

    if (!size) return;

    const orderSummary = `Custom Order Request: ${style} in ${color}, Size: ${size}.`;

    openChat();
    sendMessage(orderSummary);
    customOrderForm.reset();
  });
}

// ---------- Non-destructive Live Sync with maker.html & Full Order Fields ----------
window.addEventListener("storage", function (event) {
  if (
    event.key === CHAT_KEY &&
    typeof chatMessages !== "undefined" &&
    chatMessages
  ) {
    try {
      chatHistory = JSON.parse(event.newValue) || [];
      chatMessages.innerHTML = "";
      chatHistory.forEach(renderMessage);
    } catch (e) {}
  }
});

if (customOrderForm) {
  customOrderForm.addEventListener("submit", function (event) {
    const customerNameEl = document.getElementById("userName");
    const orderNoteEl = document.getElementById("orderNote");
    const customerName = customerNameEl ? customerNameEl.value.trim() : "";
    const orderNote = orderNoteEl ? orderNoteEl.value.trim() : "";

    if (customerName || orderNote) {
      const details = [
        customerName ? `Name: ${customerName}` : "",
        orderNote ? `Note: ${orderNote}` : "",
      ]
        .filter(Boolean)
        .join(" | ");

      setTimeout(function () {
        if (details && typeof addMessage === "function") {
          addMessage("you", `Order Details: ${details}`);
        }
      }, 50);
    }
  });
}

const firebaseConfig = {
  apiKey: "AIzaSyAxJFfEjzOlgu2rzTfrAdg7DYcKaSADn3A",
  authDomain: "shu-footwear.firebaseapp.com",
  databaseURL: "https://shu-footwear-default-rtdb.firebaseio.com",
  projectId: "shu-footwear",
  storageBucket: "shu-footwear.firebasestorage.app",
  messagingSenderId: "1026196807702",
  appId: "1:1026196807702:web:8b47a0c7b0181553929537",
};
firebase.initializeApp(firebaseConfig);
window.shuChatRef = firebase.database().ref("shuChat");
