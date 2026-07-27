/* ============================================================
   GURUPADUKAM — CHATBOT VIRTUAL ASSISTANT (VERTEX AI MOCK)
   ============================================================ */

const CHAT_INTENTS = [
  {
    keywords: ["which pooja", "shanti", "remedy", "what should I"],
    response: "Based on Vedic traditions, performing a *Ganesha Pooja* combined with a *Navagraha Shanti Homam* is highly recommended to remove general obstacles and bring auspicious energies into your path. Would you like me to find a Purohit specialized in Homams nearby?"
  },
  {
    keywords: ["muhurtham", "best time", "auspicious", "good time"],
    response: "The next auspicious Muhurtham for general ventures is on **Monday (Shravana Nakshatra)** from **8:30 AM to 10:15 AM**. Rahu Kalam on this day is between 7:30 AM and 9:00 AM. Avoid starting new rituals during Rahu Kalam."
  },
  {
    keywords: ["panchangam", "tithi", "today"],
    response: "Today is **Pournami (Full Moon)** Tithi, under the auspicious **Uttara Phalguni Nakshatra**. The primary ruling deity today is Chandra Dev (Moon). Performing Satyanarayana Vratam today brings great prosperity."
  },
  {
    keywords: ["temple", "nearby"],
    response: "I found 3 ancient temples within 5 km of your location: 1) Sri Kapaleeshwarar Temple (Mylapore), 2) Sri Parthasarathy Temple (Triplicane), and 3) Sri Marundeeswarar Temple (Thiruvanmiyur)."
  }
];

function sendAIChatMessage() {
  const input = document.getElementById("ai-chat-input-field");
  const query = input.value.trim();
  if (!query) return;

  appendChatBubble(query, "user");
  input.value = "";

  // Show typing indicator
  const messagesContainer = document.getElementById("chat-messages-container");
  const typing = document.createElement("div");
  typing.className = "typing-indicator bubble-ai chat-bubble";
  typing.innerHTML = `<span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span>`;
  messagesContainer.appendChild(typing);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;

  setTimeout(() => {
    typing.remove();
    let responseText = "I apologize, but my spiritual guidelines do not cover this specific question yet. Please feel free to ask about festival schedules, pooja options, or Muhurthams.";
    
    const matched = CHAT_INTENTS.find(intent => 
      intent.keywords.some(keyword => query.toLowerCase().includes(keyword))
    );

    if (matched) {
      responseText = matched.response;
    }

    appendChatBubble(responseText, "ai");
  }, 1200);
}

function appendChatBubble(text, sender) {
  const container = document.getElementById("chat-messages-container");
  if (!container) return;

  const bubble = document.createElement("div");
  bubble.className = `chat-bubble bubble-${sender}`;
  bubble.innerHTML = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>');
  
  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
}

function selectSuggestionPrompt(text) {
  document.getElementById("ai-chat-input-field").value = text;
  sendAIChatMessage();
}
