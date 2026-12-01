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

// ---------- Chat with the maker (No automated replies) ----------
const chat = document.getElementById("chat");
const chatFab = document.getElementById("chatFab");
const chatMessages = document.getElementById("chatMessages");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatImageInput = document.getElementById("chatImageInput");
const uploadBtn = document.getElementById("uploadBtn");
const CHAT_KEY = "shuChatHistory";

// Optional Firebase setup: replace apiKey to enable cloud sync across devices
const firebaseConfig = {
  apiKey: "AIzaSyAxJFfEjzOlgu2rzTfrAdg7DYcKaSADn3A",
  authDomain: "shu-footwear.firebaseapp.com",
  databaseURL: "https://shu-footwear-default-rtdb.firebaseio.com",
  projectId: "shu-footwear",
  storageBucket: "shu-footwear.firebasestorage.app",
  messagingSenderId: "1026196807702",
  appId: "1:1026196807702:web:8b47a0c7b0181553929537",
};

let chatRef = null;
if (
  typeof firebase !== "undefined" &&
  firebaseConfig.apiKey &&
  !firebaseConfig.apiKey.startsWith("PASTE_")
) {
  firebase.initializeApp(firebaseConfig);
  chatRef = firebase.database().ref("shuChat");
}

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

function renderAllMessages() {
  chatMessages.innerHTML = "";
  if (chatHistory.length === 0) {
    const hint = document.createElement("div");
    hint.className = "msg maker";
    hint.textContent =
      "Welcome to SHU Workshop! Send your foot measurements, upload a reference photo, or ask about custom branding.";
    chatMessages.appendChild(hint);
    return;
  }

  chatHistory.forEach(function (msg) {
    const div = document.createElement("div");
    div.className = "msg " + msg.from;
    div.textContent = msg.text || "";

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

function sendMessage(text, image = null) {
  const msg = {
    from: "you",
    text: text,
    image: image,
    time: nowTime(),
    createdAt: Date.now(),
  };

  if (chatRef) {
    chatRef.push(msg);
  } else {
    chatHistory.push(msg);
    saveChat();
    renderAllMessages();
  }
}

if (chatRef) {
  chatRef.on("value", function (snapshot) {
    const data = snapshot.val();
    chatHistory = data ? Object.values(data) : [];
    renderAllMessages();
  });
} else {
  window.addEventListener("storage", function (event) {
    if (event.key === CHAT_KEY) {
      try {
        chatHistory = JSON.parse(event.newValue) || [];
        renderAllMessages();
      } catch (e) {}
    }
  });
}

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

renderAllMessages();

chatFab.addEventListener("click", openChat);
document.getElementById("openChat").addEventListener("click", openChat);
document.getElementById("chatClose").addEventListener("click", closeChat);

document.getElementById("chatClear").addEventListener("click", function () {
  if (chatRef) {
    chatRef.remove();
  } else {
    chatHistory = [];
    saveChat();
    renderAllMessages();
  }
});

chatForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;
  chatInput.value = "";
  sendMessage(text);
});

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
    sendMessage(caption, e.target.result);
  };
  reader.readAsDataURL(file);
  chatImageInput.value = "";
});

document.querySelectorAll("#chatQuick button").forEach(function (btn) {
  btn.addEventListener("click", function () {
    sendMessage(btn.textContent);
  });
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && !chat.hidden) closeChat();
});

// ---------- Custom Order Form Submission ----------
const customOrderForm = document.getElementById("customOrderForm");
const orderConfirmation = document.getElementById("orderConfirmation");

if (customOrderForm) {
  customOrderForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const name = document.getElementById("orderName").value.trim();
    const model = document.getElementById("orderModel").value;
    const color = document.getElementById("orderColor").value;
    const size = document.getElementById("orderSize").value.trim();
    const brand = document.getElementById("orderBrand").value.trim();
    const notes = document.getElementById("orderNotes").value.trim();

    orderConfirmation.innerHTML =
      "<strong>Specification Logged!</strong> Thank you, " +
      name +
      ". Your request for a <strong>" +
      model +
      "</strong> in <strong>" +
      color +
      "</strong> (Size: " +
      size +
      ") has been sent to the SHU workshop.";
    orderConfirmation.classList.add("show");

    let summary =
      "Custom Order Request\n• Name: " +
      name +
      "\n• Style: " +
      model +
      "\n• Colour: " +
      color +
      "\n• Size: " +
      size;
    if (brand) summary += "\n• Branding: " + brand;
    if (notes) summary += "\n• Notes: " + notes;

    openChat();
    sendMessage(summary);
    customOrderForm.reset();
  });
}
