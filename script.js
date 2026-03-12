const API_KEY = 'AIzaSyAZsUxSHL9Eqk8A4iPI1trzbD9ir1dcU6E';
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

const chatForm = document.getElementById('chatForm');
const userInput = document.getElementById('userInput');
const chatMessages = document.getElementById('chatMessages');

function addMessage(content, isUser = false) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message');
    messageDiv.classList.add(isUser ? 'user-message' : 'ai-message');

    const messageContent = document.createElement('div');
    messageContent.classList.add('message-content');
    
    // For AI messages, render HTML or text. Here we simply use plain text for safety/simplicity
    // but in a more advanced app, you'd use a markdown parser.
    const p = document.createElement('p');
    p.textContent = content;
    messageContent.appendChild(p);
    
    messageDiv.appendChild(messageContent);
    chatMessages.appendChild(messageDiv);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showLoading() {
    const loadingDiv = document.createElement('div');
    loadingDiv.classList.add('message', 'ai-message');
    loadingDiv.id = 'loadingIndicator';
    
    const content = document.createElement('div');
    content.classList.add('message-content', 'loading');
    content.innerHTML = '<span></span><span></span><span></span>';
    
    loadingDiv.appendChild(content);
    chatMessages.appendChild(loadingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeLoading() {
    const loadingDiv = document.getElementById('loadingIndicator');
    if (loadingDiv) {
        loadingDiv.remove();
    }
}

async function generateResponse(prompt) {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }]
            })
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        const data = await response.json();
        
        // Extract the text from the response
        if (data.candidates && data.candidates.length > 0) {
            const candidate = data.candidates[0];
            if (candidate.content && candidate.content.parts && candidate.content.parts.length > 0) {
                return candidate.content.parts[0].text;
            }
        }
        
        throw new Error('Unexpected API response format');
    } catch (error) {
        console.error('Error generating response:', error);
        return 'Sorry, I encountered an error while processing your request. Please try again.';
    }
}

chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const message = userInput.value.trim();
    if (!message) return;
    
    // Clear input
    userInput.value = '';
    
    // Add user message to UI
    addMessage(message, true);
    
    // Show AI typing indicator
    showLoading();
    
    // Get AI response
    const responseText = await generateResponse(message);
    
    // Remove typing indicator and show AI response
    removeLoading();
    addMessage(responseText, false);
});
