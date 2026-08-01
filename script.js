const chatForm = document.getElementById('chatForm');
const userInput = document.getElementById('userInput');
const responseArea = document.getElementById('responseArea');

chatForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const question = userInput.value.trim();
  if (!question) {
    return;
  }

  appendUserBubble(question);
  userInput.value = '';
  userInput.disabled = true;

  try {
    const tutorReply = await fetchTutorReply(question);
    appendAssistantBubble(tutorReply);
  } catch (error) {
    appendAssistantBubble('Oops! Something went wrong while contacting the tutor. Please try again.');
    console.error('Tutor fetch error:', error);
  } finally {
    userInput.disabled = false;
    userInput.focus();
  }
});

/**
 * Build the request and call the classroom proxy server using fetch().
 * The proxy forwards the request to the model at the endpoint you requested.
 */
async function fetchTutorReply(userMessage) {
  const url = 'https://vibe-proxy-gqv4.onrender.com/v1/chat/completions';

  const body = {
    model: 'class-chat-model',
    messages: [
      {
        role: 'user',
        content: userMessage,
      },
    ],
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer sk-vibe-summer-2026',
    },
    body: JSON.stringify(body),
  });

  // Check that the proxy returned a successful HTTP response.
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`HTTP ${response.status}: ${errorText}`);
  }

  const data = await response.json();

  // Extract the AI assistant's text from the response path.
  const messageContent = data?.choices?.[0]?.message?.content;
  if (!messageContent) {
    throw new Error('Invalid response structure from the API');
  }

  return messageContent;
}

function appendAssistantBubble(text) {
  const bubble = document.createElement('div');
  bubble.className = 'assistant-bubble';
  bubble.textContent = text;
  responseArea.appendChild(bubble);
  responseArea.scrollTop = responseArea.scrollHeight;
}

function appendUserBubble(text) {
  const bubble = document.createElement('div');
  bubble.className = 'user-bubble';
  bubble.textContent = text;
  responseArea.appendChild(bubble);
  responseArea.scrollTop = responseArea.scrollHeight;
}
