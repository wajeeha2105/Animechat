/**
 * script.js
 * Anime SaaS Chat App - Client-side Logic
 */

// ── API Configuration ──────────────────────────────────────────────
// Automatically uses the current server's URL (works on Render + locally)
// No need to change this! The backend serves the frontend too.
const API_BASE_URL = window.location.origin;
// ───────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
    console.log('script.js: DOM Content Loaded');

    // 1. Listen for clicks on ANY send button in the app
    document.addEventListener('click', (event) => {
        const sendBtn = event.target.closest('.send-btn-pill');
        if (sendBtn) {
            console.log('script.js: Send button clicked');
            handleSend(sendBtn);
        }
    });

    // 2. Listen for 'Enter' key presses in ANY chat input box
    document.addEventListener('keypress', (event) => {
        if (event.key === 'Enter' && event.target.tagName === 'INPUT' && event.target.closest('.panel-input')) {
            console.log('script.js: Enter key pressed in input');
            handleSend(event.target);
        }
    });
});

/**
 * Handles the sending process: gets text, clears input, and triggers backend call.
 */
async function handleSend(triggerElement) {
    console.log('script.js: handleSend triggered');
    
    // Find the elements relative to the trigger (input or button)
    const chatPanel = triggerElement.closest('.chat-panel');
    if (!chatPanel) return;

    const input = chatPanel.querySelector('input');
    const thread = chatPanel.querySelector('.chat-thread');
    const messageText = input.value.trim();

    // Prevent sending empty messages
    if (!messageText) return;

    // Clear the input box immediately
    input.value = '';

    // 1. Display User Message
    appendMessage(thread, 'right', messageText);

    // 2. Get Character Info
    const characterName = getCharacterName(chatPanel);

    // 3. Show Typing Indicator
    const typingIndicator = showTypingIndicator(thread, characterName);

    try {
        // 4. Send to Backend API
        const response = await fetch(`${API_BASE_URL}/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: messageText,
                character: characterName
            })
        });

        const data = await response.json();

        // 5. Remove Typing Indicator and Display Response
        typingIndicator.remove();
        appendMessage(thread, 'left', data.reply || "Sorry, I couldn't process that.");

    } catch (error) {
        console.error('Error connecting to backend:', error);
        typingIndicator.remove();
        appendMessage(thread, 'left', "Error: Could not reach the character.");
    }
}

/**
 * Appends a message bubble to a specific chat thread.
 */
function appendMessage(thread, side, text) {
    if (!thread) return;

    // Create message elements
    const messageDiv = document.createElement('div');
    messageDiv.className = `message message-${side}`;

    // Get Avatar from the section
    let avatarHTML = '';
    if (side === 'left') {
        const section = thread.closest('.page-section');
        const avatarSrc = section.querySelector('.avatar-pill img')?.src || 'default-avatar.jpg';
        avatarHTML = `<div class="msg-avatar-small"><img src="${avatarSrc}" alt="Avatar"></div>`;
    }

    messageDiv.innerHTML = `
        ${avatarHTML}
        <div class="msg-wrapper">
            <div class="msg-bubble">${text}</div>
        </div>
    `;

    // Append and scroll
    thread.appendChild(messageDiv);
    thread.scrollTop = thread.scrollHeight;
}

/**
 * Creates and appends a temporary typing indicator to a specific thread.
 */
function showTypingIndicator(thread, characterName) {
    if (!thread) return;

    const indicator = document.createElement('div');
    indicator.className = 'message message-left typing-indicator-msg';
    indicator.innerHTML = `
        <div class="msg-wrapper">
            <div class="msg-bubble" style="font-style: italic; opacity: 0.7;">
                ${characterName} is typing...
            </div>
        </div>
    `;

    thread.appendChild(indicator);
    thread.scrollTop = thread.scrollHeight;
    return indicator;
}

/**
 * Retrieves the character name from URL query params or the chat panel heading.
 */
function getCharacterName(chatPanel) {
    const urlParams = new URLSearchParams(window.location.search);
    const queryName = urlParams.get('character') || urlParams.get('char');
    if (queryName) return queryName;

    // Fallback: Get name from the current chat panel's header
    const nameHeader = chatPanel.querySelector('.header-main h2');
    return nameHeader ? nameHeader.innerText : "Character";
}
