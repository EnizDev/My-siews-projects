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

      emptyMsg.classList.toggle("show", visible === 0);
    });
  });
});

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
