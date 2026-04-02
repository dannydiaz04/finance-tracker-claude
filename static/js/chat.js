// Chat state
let chatOpen = false;
let currentMode = 'analyst';
let sessionIds = {
    analyst: generateSessionId(),
    tutorial: generateSessionId(),
    insight: generateSessionId()
};
let isTyping = false;

const modeDescriptions = {
    analyst: { icon: 'bi-graph-up-arrow', text: 'Financial Analyst - Analyze your spending patterns and financial health' },
    tutorial: { icon: 'bi-mortarboard', text: 'Finance Tutor - Learn personal finance concepts and app usage' },
    insight: { icon: 'bi-lightbulb', text: 'Insight Analyst - Get forward-looking insights and what-if scenarios' }
};

function generateSessionId() {
    return 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Toggle chat panel
function toggleChat() {
    const panel = document.getElementById('chatPanel');
    const overlay = document.getElementById('chatOverlay');
    const main = document.getElementById('mainContent');

    chatOpen = !chatOpen;
    panel.classList.toggle('open', chatOpen);
    overlay.classList.toggle('show', chatOpen);
    main.classList.toggle('chat-open', chatOpen);

    if (chatOpen) {
        document.getElementById('chatInput').focus();
    }
}

// Toggle sidebar (mobile)
function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
}

// Switch chat mode
function switchChatMode(mode) {
    currentMode = mode;

    // Update active button
    document.querySelectorAll('.chat-mode-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
    });

    // Update description
    const desc = modeDescriptions[mode];
    const descEl = document.getElementById('chatModeDescription');
    descEl.innerHTML = `<i class="bi ${desc.icon}"></i><span>${desc.text}</span>`;

    // Load chat history for this mode
    loadChatHistory(mode, sessionIds[mode]);
}

// Load chat history
async function loadChatHistory(mode, sessionId) {
    const messagesEl = document.getElementById('chatMessages');
    const welcomeEl = document.getElementById('chatWelcome');

    try {
        const response = await fetch(`/chat/history?mode=${mode}&session_id=${sessionId}`);
        const data = await response.json();

        if (data.messages && data.messages.length > 0) {
            messagesEl.innerHTML = '';
            if (welcomeEl) welcomeEl.style.display = 'none';
            data.messages.forEach(msg => appendMessage(msg.role, msg.content));
        } else {
            messagesEl.innerHTML = '';
            // Re-add welcome
            messagesEl.innerHTML = getWelcomeHTML();
        }
    } catch (err) {
        console.error('Failed to load chat history:', err);
    }
}

function getWelcomeHTML() {
    return `
        <div class="chat-welcome" id="chatWelcome">
            <div class="welcome-icon"><i class="bi bi-robot"></i></div>
            <h5>AI Financial Assistant</h5>
            <p>Choose a mode above and ask me anything about your finances.</p>
            <div class="quick-prompts">
                <button class="quick-prompt" onclick="sendQuickPrompt('How am I doing financially this month?')">
                    How am I doing this month?
                </button>
                <button class="quick-prompt" onclick="sendQuickPrompt('Where can I cut expenses?')">
                    Where can I cut expenses?
                </button>
                <button class="quick-prompt" onclick="sendQuickPrompt('Teach me about budgeting basics')">
                    Budgeting basics
                </button>
                <button class="quick-prompt" onclick="sendQuickPrompt('What insights can you give me about my spending?')">
                    Spending insights
                </button>
            </div>
        </div>`;
}

// Send message
async function sendMessage(event) {
    event.preventDefault();

    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    if (!message || isTyping) return;

    // Remove welcome screen
    const welcome = document.getElementById('chatWelcome');
    if (welcome) welcome.remove();

    // Add user message
    appendMessage('user', message);
    input.value = '';
    input.style.height = 'auto';

    // Show typing indicator
    showTypingIndicator();
    isTyping = true;

    try {
        const response = await fetch('/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message: message,
                mode: currentMode,
                session_id: sessionIds[currentMode]
            })
        });

        const data = await response.json();
        removeTypingIndicator();
        isTyping = false;

        if (data.error) {
            appendMessage('assistant', 'Sorry, something went wrong: ' + data.error);
        } else {
            if (data.session_id) {
                sessionIds[currentMode] = data.session_id;
            }
            appendMessage('assistant', data.reply);
        }
    } catch (err) {
        removeTypingIndicator();
        isTyping = false;
        appendMessage('assistant', 'Connection error. Please try again.');
    }
}

// Send quick prompt
function sendQuickPrompt(text) {
    document.getElementById('chatInput').value = text;
    sendMessage(new Event('submit'));
}

// Append message to chat
function appendMessage(role, content) {
    const messagesEl = document.getElementById('chatMessages');

    const msgDiv = document.createElement('div');
    msgDiv.className = `chat-message ${role}`;

    const avatar = document.createElement('div');
    avatar.className = 'chat-avatar';
    avatar.innerHTML = role === 'assistant' ? '<i class="bi bi-robot"></i>' : '<i class="bi bi-person"></i>';

    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble';
    bubble.innerHTML = formatMessage(content);

    msgDiv.appendChild(avatar);
    msgDiv.appendChild(bubble);
    messagesEl.appendChild(msgDiv);

    // Scroll to bottom
    messagesEl.scrollTop = messagesEl.scrollHeight;
}

// Format message with basic markdown
function formatMessage(text) {
    // Escape HTML
    let html = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    // Bold
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // Italic
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');

    // Headers (## and ###)
    html = html.replace(/^### (.*$)/gm, '<h6>$1</h6>');
    html = html.replace(/^## (.*$)/gm, '<h5>$1</h5>');

    // Unordered lists
    html = html.replace(/^- (.*$)/gm, '<li>$1</li>');
    html = html.replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>');

    // Numbered lists
    html = html.replace(/^\d+\. (.*$)/gm, '<li>$1</li>');

    // Line breaks
    html = html.replace(/\n\n/g, '</p><p>');
    html = html.replace(/\n/g, '<br>');

    // Wrap in paragraph if needed
    if (!html.startsWith('<')) {
        html = '<p>' + html + '</p>';
    }

    return html;
}

// Typing indicator
function showTypingIndicator() {
    const messagesEl = document.getElementById('chatMessages');
    const indicator = document.createElement('div');
    indicator.className = 'chat-message assistant';
    indicator.id = 'typingIndicator';
    indicator.innerHTML = `
        <div class="chat-avatar"><i class="bi bi-robot"></i></div>
        <div class="chat-bubble">
            <div class="typing-indicator">
                <span></span><span></span><span></span>
            </div>
        </div>`;
    messagesEl.appendChild(indicator);
    messagesEl.scrollTop = messagesEl.scrollHeight;
}

function removeTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) indicator.remove();
}

// New chat session
function newChatSession() {
    sessionIds[currentMode] = generateSessionId();
    const messagesEl = document.getElementById('chatMessages');
    messagesEl.innerHTML = getWelcomeHTML();
}

// Handle Enter key in chat input
function handleChatKeydown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage(event);
    }
}

// Auto-resize textarea
const chatInput = document.getElementById('chatInput');
if (chatInput) {
    chatInput.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = Math.min(this.scrollHeight, 120) + 'px';
    });
}
