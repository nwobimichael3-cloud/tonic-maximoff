const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const messagesContainer = document.getElementById("messagesContainer");
const welcomeScreen = document.getElementById("welcomeScreen");
const typingIndicator = document.getElementById("typingIndicator");

const newChatButton = document.getElementById("newChat");
const themeToggle = document.getElementById("themeToggle");
const menuButton = document.getElementById("menuButton");
const closeSidebar = document.getElementById("closeSidebar");
const sidebar = document.getElementById("sidebar");
const sidebarOverlay = document.getElementById("sidebarOverlay");

const uploadButton = document.getElementById("uploadButton");
const imageUpload = document.getElementById("imageUpload");

let messages = [];
let chats = [];
let isSending = false;

// AUTO-RESIZE MESSAGE INPUT
messageInput.addEventListener("input", () => {
messageInput.style.height = "auto";
messageInput.style.height =
Math.min(messageInput.scrollHeight, 150) + "px";
});

// SEND MESSAGE
async function sendMessage(text) {
const content = (text || messageInput.value).trim();

if (!content || isSending) return;

isSending = true;
sendButton.disabled = true;

welcomeScreen.classList.add("hidden");

messages.push({
role: "user",
content
});

addMessage("user", content);

messageInput.value = "";
messageInput.style.height = "auto";

typingIndicator.classList.remove("hidden");

try {
const response = await fetch("/api/chat", {
method: "POST",
headers: {
"Content-Type": "application/json"
},
body: JSON.stringify({
messages
})
});

const data = await response.json();

if (!response.ok) {
  throw new Error(data.error || "Something went wrong.");
}

if (!data.reply) {
  throw new Error("The AI returned an empty response.");
}

messages.push({
  role: "assistant",
  content: data.reply
});

addMessage("assistant", data.reply);

updateChatHistory();

} catch (error) {
addMessage(
"assistant",
"I'm sorry, something went wrong. " + error.message
);

} finally {
typingIndicator.classList.add("hidden");
isSending = false;
sendButton.disabled = false;
messageInput.focus();
}
}

// DISPLAY MESSAGE
function addMessage(role, content) {
const message = document.createElement("div");
message.className = "message ${role}";

if (role === "assistant") {
const avatar = document.createElement("div");
avatar.className = "message-avatar";
avatar.textContent = "✦";

message.appendChild(avatar);

}

const messageContent = document.createElement("div");
messageContent.className = "message-content";

// Display plain text safely.
messageContent.textContent = content;

message.appendChild(messageContent);

messagesContainer.appendChild(message);

message.scrollIntoView({
behavior: "smooth",
block: "end"
});
}

// SEND BUTTON
sendButton.addEventListener("click", () => {
sendMessage();
});

// ENTER TO SEND
messageInput.addEventListener("keydown", event => {
if (event.key === "Enter" && !event.shiftKey) {
event.preventDefault();
sendMessage();
}
});

// SUGGESTION CARDS
document.querySelectorAll(".suggestion-card").forEach(card => {
card.addEventListener("click", () => {
sendMessage(card.dataset.prompt);
});
});

// NEW CHAT
newChatButton.addEventListener("click", () => {
if (messages.length > 0) {
chats.unshift([...messages]);
}

messages = [];
messagesContainer.innerHTML = "";

welcomeScreen.classList.remove("hidden");

updateChatHistory();
closeMobileSidebar();
});

// CHAT HISTORY
function updateChatHistory() {
const history = document.getElementById("chatHistory");

history.innerHTML = "";

chats.forEach((chat, index) => {
const button = document.createElement("button");

button.textContent =
  chat.find(message => message.role === "user")?.content ||
  "New conversation";

button.addEventListener("click", () => {
  messages = [...chat];
  messagesContainer.innerHTML = "";

  welcomeScreen.classList.add("hidden");

  messages.forEach(message => {
    addMessage(message.role, message.content);
  });

  closeMobileSidebar();
});

history.appendChild(button);

});

if (chats.length === 0) {
history.innerHTML =
'<p class="empty-history">Your conversations will appear here.</p>';
}
}

// THEME SWITCH
themeToggle.addEventListener("click", () => {
document.body.classList.toggle("dark-mode");

const darkMode = document.body.classList.contains("dark-mode");

localStorage.setItem("maximoff-theme", darkMode ? "dark" : "light");
});

if (localStorage.getItem("maximoff-theme") === "dark") {
document.body.classList.add("dark-mode");
}

// MOBILE SIDEBAR
menuButton.addEventListener("click", () => {
sidebar.classList.add("open");
sidebarOverlay.classList.add("show");
});

function closeMobileSidebar() {
sidebar.classList.remove("open");
sidebarOverlay.classList.remove("show");
}

closeSidebar.addEventListener("click", closeMobileSidebar);
sidebarOverlay.addEventListener("click", closeMobileSidebar);

// IMAGE UPLOAD BUTTON
uploadButton.addEventListener("click", () => {
imageUpload.click();
});

imageUpload.addEventListener("change", () => {
const file = imageUpload.files[0];

if (!file) return;

if (!file.type.startsWith("image/")) {
alert("Please select an image file.");
imageUpload.value = "";
return;
}

alert(
"Image selected successfully. Image understanding will be connected in a later development step."
);

imageUpload.value = "";
});
