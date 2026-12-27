// Sends questions to the bot and shows the answers without leaving the page.
const form = document.getElementById("chat-form");
const input = document.getElementById("question");
const messages = document.getElementById("messages");
const statusLine = document.getElementById("status");
const buttons = form.querySelectorAll("button");

const history = [];   // recent messages, so follow-up questions make sense
let busy = false;

// Add one bubble to the conversation
function addBubble(text, who) {
  const bubble = document.createElement("div");
  bubble.className = "bubble " + who;
  bubble.textContent = text;   // textContent never runs HTML
  messages.appendChild(bubble);
  messages.scrollTop = messages.scrollHeight;
  return bubble;
}

// Lock the buttons while the bot is thinking
function setBusy(value) {
  busy = value;
  buttons.forEach((button) => (button.disabled = value));
  statusLine.textContent = value ? "● typing..." : "● online";
}

// Send one question and show the reply
async function sendQuestion(question) {
  addBubble(question, "user");
  setBusy(true);
  const reply = addBubble("", "bot");
  reply.innerHTML = '<span class="typing"><span></span><span></span><span></span></span>';

  try {
    const response = await fetch("/api/ask", {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new URLSearchParams({ question, history: JSON.stringify(history.slice(-6)) }),
    });
    if (!response.ok) throw new Error(response.status);
    const data = await response.json();
    reply.textContent = data.answer;
    if (data.ok) {
      history.push({ role: "user", text: question }, { role: "model", text: data.answer });
    }
  } catch (error) {
    reply.textContent = "I couldn't reach the server. Please try again.";
  }

  setBusy(false);
  messages.scrollTop = messages.scrollHeight;
}

// Runs when a quick question or the send button is pressed
form.addEventListener("submit", (event) => {
  event.preventDefault();   // stay on this page
  if (busy) return;

  const preset = event.submitter && event.submitter.name === "preset";
  const question = preset ? event.submitter.value : input.value.trim();
  if (!question) return;

  if (!preset) input.value = "";
  sendQuestion(question);
});

// Enter sends, Shift+Enter makes a new line
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    form.requestSubmit(form.querySelector(".send"));
  }
});
