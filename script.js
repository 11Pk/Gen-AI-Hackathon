// Global variables
let currentMood = 3;
let isRecording = false;
let recordingTimer = null;
let recordingStartTime = null;
let currentPersonality = 'peer';
let challengeTimer = null;
let challengeActive = false;

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Initialize the application
function initializeApp() {
    setupNavigation();
    setupMoodTracker();
    setupDiary();
    setupVoiceRecorder();
    setupReversePsychology();
    setupChallenges();
    setupTimeCapsule();
    setupPsychologistMode();
    setupCommunity();
    setupThinkBeforePosting();
}

// Navigation functionality
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section, .hero-section');
    
    // Smooth scrolling for navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            scrollToSection(targetId);
        });
    });
    
    // Update active navigation link on scroll
    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            if (window.pageYOffset >= sectionTop) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
}

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
    }
}

// Mood Tracker functionality
function setupMoodTracker() {
    const moodOptions = document.querySelectorAll('.mood-option');
    const moodSlider = document.getElementById('moodRange');
    const saveMoodBtn = document.querySelector('.save-mood-btn');
    
    // Mood option selection
    moodOptions.forEach(option => {
        option.addEventListener('click', () => {
            moodOptions.forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');
            currentMood = parseInt(option.dataset.value);
            moodSlider.value = currentMood;
        });
    });
    
    // Slider change
    moodSlider.addEventListener('input', (e) => {
        currentMood = parseInt(e.target.value);
        moodOptions.forEach(opt => opt.classList.remove('selected'));
        moodOptions[currentMood - 1].classList.add('selected');
    });
    
    // Save mood
    saveMoodBtn.addEventListener('click', () => {
        saveMood(currentMood);
    });
}

function saveMood(mood) {
    const moodData = {
        mood: mood,
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleDateString()
    };
    
    // Store in localStorage
    let moods = JSON.parse(localStorage.getItem('moods') || '[]');
    moods.push(moodData);
    localStorage.setItem('moods', JSON.stringify(moods));
    
    // Show success message
    showNotification('Mood saved successfully!', 'success');
}

// Diary functionality
function setupDiary() {
    const diaryText = document.getElementById('diaryText');
    const saveDiaryBtn = document.querySelector('.save-diary-btn');
    const voiceToTextBtn = document.querySelector('.voice-to-text-btn');
    
    // Save diary entry
    saveDiaryBtn.addEventListener('click', () => {
        const content = diaryText.value.trim();
        if (content) {
            saveDiaryEntry(content);
            diaryText.value = '';
        } else {
            showNotification('Please write something before saving!', 'error');
        }
    });
    
    // Voice to text
    voiceToTextBtn.addEventListener('click', () => {
        startVoiceToText();
    });
}

function saveDiaryEntry(content) {
    const entry = {
        content: content,
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleDateString()
    };
    
    let entries = JSON.parse(localStorage.getItem('diaryEntries') || '[]');
    entries.push(entry);
    localStorage.setItem('diaryEntries', JSON.stringify(entries));
    
    showNotification('Diary entry saved!', 'success');
}

function startVoiceToText() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
        
        recognition.onstart = () => {
            showNotification('Listening... Speak now!', 'info');
        };
        
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            document.getElementById('diaryText').value += transcript + ' ';
        };
        
        recognition.onerror = (event) => {
            showNotification('Voice recognition error: ' + event.error, 'error');
        };
        
        recognition.start();
    } else {
        showNotification('Voice recognition not supported in this browser', 'error');
    }
}

// Voice Recorder functionality
function setupVoiceRecorder() {
    const recordBtn = document.getElementById('recordBtn');
    const recordingIndicator = document.getElementById('recordingIndicator');
    const recordingTime = document.getElementById('recordingTime');
    const voiceNotesList = document.getElementById('voiceNotesList');
    
    recordBtn.addEventListener('click', () => {
        if (!isRecording) {
            startRecording();
        } else {
            stopRecording();
        }
    });
    
    // Load existing voice notes
    loadVoiceNotes();
}

function startRecording() {
    isRecording = true;
    recordingStartTime = Date.now();
    
    document.getElementById('recordBtn').innerHTML = '<i class="fas fa-stop"></i> Stop Recording';
    document.getElementById('recordBtn').style.background = '#e91e63';
    document.getElementById('recordingIndicator').classList.add('recording');
    
    // Start timer
    recordingTimer = setInterval(() => {
        const elapsed = Math.floor((Date.now() - recordingStartTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        document.getElementById('recordingTime').textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }, 1000);
    
    showNotification('Recording started...', 'info');
}

function stopRecording() {
    isRecording = false;
    
    document.getElementById('recordBtn').innerHTML = '<i class="fas fa-microphone"></i> Start Recording';
    document.getElementById('recordBtn').style.background = '#e91e63';
    document.getElementById('recordingIndicator').classList.remove('recording');
    document.getElementById('recordingTime').textContent = '00:00';
    
    clearInterval(recordingTimer);
    
    // Simulate saving voice note
    const duration = Math.floor((Date.now() - recordingStartTime) / 1000);
    saveVoiceNote(duration);
    
    showNotification('Recording saved!', 'success');
}

function saveVoiceNote(duration) {
    const note = {
        duration: duration,
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleDateString()
    };
    
    let notes = JSON.parse(localStorage.getItem('voiceNotes') || '[]');
    notes.push(note);
    localStorage.setItem('voiceNotes', JSON.stringify(notes));
    
    loadVoiceNotes();
}

function loadVoiceNotes() {
    const voiceNotesList = document.getElementById('voiceNotesList');
    const notes = JSON.parse(localStorage.getItem('voiceNotes') || '[]');
    
    voiceNotesList.innerHTML = '';
    
    notes.slice(-5).reverse().forEach(note => {
        const noteElement = document.createElement('div');
        noteElement.className = 'voice-note-item';
        noteElement.innerHTML = `
            <div class="note-info">
                <i class="fas fa-play-circle"></i>
                <span>Voice Note - ${note.duration}s</span>
            </div>
            <div class="note-date">${note.date}</div>
        `;
        voiceNotesList.appendChild(noteElement);
    });
}

// Reverse Psychology functionality
function setupReversePsychology() {
    const startChallengeBtn = document.getElementById('startChallengeBtn');
    const timerDisplay = document.getElementById('timerDisplay');
    
    startChallengeBtn.addEventListener('click', () => {
        if (!challengeActive) {
            startChallenge();
        } else {
            stopChallenge();
        }
    });
}

function startChallenge() {
    challengeActive = true;
    let timeLeft = 120; // 2 minutes
    
    document.getElementById('startChallengeBtn').textContent = 'Give Up?';
    document.getElementById('startChallengeBtn').style.background = '#e91e63';
    
    challengeTimer = setInterval(() => {
        timeLeft--;
        document.getElementById('timerDisplay').textContent = timeLeft;
        
        if (timeLeft <= 0) {
            completeChallenge();
        }
    }, 1000);
    
    showNotification('Challenge started! Stay calm...', 'info');
}

function stopChallenge() {
    challengeActive = false;
    clearInterval(challengeTimer);
    
    document.getElementById('startChallengeBtn').textContent = 'Accept Challenge';
    document.getElementById('startChallengeBtn').style.background = '#e91e63';
    document.getElementById('timerDisplay').textContent = '120';
    
    showNotification('Challenge stopped. Try again when you\'re ready!', 'info');
}

function completeChallenge() {
    challengeActive = false;
    clearInterval(challengeTimer);
    
    document.getElementById('startChallengeBtn').textContent = 'Challenge Complete!';
    document.getElementById('startChallengeBtn').style.background = '#4caf50';
    
    showNotification('Congratulations! You proved me wrong! 🎉', 'success');
    
    // Reset after 3 seconds
    setTimeout(() => {
        document.getElementById('startChallengeBtn').textContent = 'Accept Challenge';
        document.getElementById('startChallengeBtn').style.background = '#e91e63';
        document.getElementById('timerDisplay').textContent = '120';
    }, 3000);
}

// Challenges functionality
function setupChallenges() {
    const completeBtns = document.querySelectorAll('.complete-btn');
    
    completeBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            completeChallenge(e.target);
        });
    });
}

function completeChallenge(btn) {
    const challengeItem = btn.closest('.challenge-item');
    challengeItem.style.opacity = '0.5';
    challengeItem.style.textDecoration = 'line-through';
    btn.textContent = 'Completed!';
    btn.style.background = '#4caf50';
    btn.disabled = true;
    
    showNotification('Great job! Challenge completed!', 'success');
}

// Time Capsule functionality
function setupTimeCapsule() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const quickMoodBtns = document.querySelectorAll('.quick-mood');
    const addGoalBtn = document.querySelector('.add-goal-btn');
    const goalInput = document.querySelector('.goal-input');
    
    // Tab switching
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.dataset.tab;
            
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });
    
    // Quick mood selection
    quickMoodBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const mood = btn.dataset.mood;
            saveQuickMood(mood);
        });
    });
    
    // Add goal
    addGoalBtn.addEventListener('click', () => {
        const goalText = goalInput.value.trim();
        if (goalText) {
            addGoal(goalText);
            goalInput.value = '';
        }
    });
    
    // Load existing data
    loadTimeCapsuleData();
}

function saveQuickMood(mood) {
    const moodData = {
        mood: mood,
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleDateString()
    };
    
    let quickMoods = JSON.parse(localStorage.getItem('quickMoods') || '[]');
    quickMoods.push(moodData);
    localStorage.setItem('quickMoods', JSON.stringify(quickMoods));
    
    showNotification(`Mood "${mood}" saved!`, 'success');
}

function addGoal(goalText) {
    const goal = {
        text: goalText,
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleDateString()
    };
    
    let goals = JSON.parse(localStorage.getItem('goals') || '[]');
    goals.push(goal);
    localStorage.setItem('goals', JSON.stringify(goals));
    
    // Add to UI
    const goalsList = document.querySelector('.goals-list');
    const goalElement = document.createElement('div');
    goalElement.className = 'goal';
    goalElement.innerHTML = `
        <span>${goalText}</span>
        <button class="remove-goal" onclick="removeGoal(this)">×</button>
    `;
    goalsList.appendChild(goalElement);
    
    showNotification('Goal added!', 'success');
}

function removeGoal(btn) {
    const goalElement = btn.closest('.goal');
    goalElement.remove();
    showNotification('Goal removed!', 'info');
}

function loadTimeCapsuleData() {
    // Load goals
    const goals = JSON.parse(localStorage.getItem('goals') || '[]');
    const goalsList = document.querySelector('.goals-list');
    
    goals.forEach(goal => {
        const goalElement = document.createElement('div');
        goalElement.className = 'goal';
        goalElement.innerHTML = `
            <span>${goal.text}</span>
            <button class="remove-goal" onclick="removeGoal(this)">×</button>
        `;
        goalsList.appendChild(goalElement);
    });
}

// Psychologist Mode functionality
function setupPsychologistMode() {
    const personalityCards = document.querySelectorAll('.personality-card');
    const chatInput = document.getElementById('chatInput');
    const sendMessageBtn = document.getElementById('sendMessageBtn');
    const escalateBtn = document.querySelector('.escalate-btn');
    
    // Personality selection
    personalityCards.forEach(card => {
        card.addEventListener('click', () => {
            personalityCards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            currentPersonality = card.dataset.personality;
            updatePersonality();
        });
    });
    
    // Send message
    sendMessageBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    
    // Escalate to human
    escalateBtn.addEventListener('click', () => {
        escalateToHuman();
    });
}

function updatePersonality() {
    const personalities = {
        peer: {
            name: 'Peer',
            style: 'I understand what you\'re going through because I\'ve been there too.',
            color: '#4caf50'
        },
        buddy: {
            name: 'Buddy',
            style: 'Hey! I\'m here to cheer you on and support you every step of the way!',
            color: '#ff9800'
        },
        guider: {
            name: 'Guider',
            style: 'Let me help you find the path forward with wisdom and guidance.',
            color: '#9c27b0'
        }
    };
    
    const personality = personalities[currentPersonality];
    showNotification(`Switched to ${personality.name} mode`, 'info');
}

function sendMessage() {
    const chatInput = document.getElementById('chatInput');
    const message = chatInput.value.trim();
    
    if (message) {
        addMessageToChat(message, 'user');
        chatInput.value = '';
        
        // Simulate AI response
        setTimeout(() => {
            const response = generateAIResponse(message);
            addMessageToChat(response, 'ai');
        }, 1000);
    }
}

function addMessageToChat(message, sender) {
    const chatMessages = document.getElementById('chatMessages');
    const messageElement = document.createElement('div');
    messageElement.className = `message ${sender}-message`;
    
    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';
    messageContent.textContent = message;
    
    messageElement.appendChild(messageContent);
    chatMessages.appendChild(messageContent);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function generateAIResponse(userMessage) {
    const responses = {
        peer: [
            "I've felt that way too. It's completely normal to have these feelings.",
            "I understand the struggle. You're not alone in this.",
            "I've been there, and I know how overwhelming it can feel.",
            "That sounds really tough. I've experienced similar situations."
        ],
        buddy: [
            "You've got this! I believe in you! 💪",
            "Hey, that's awesome progress! Keep going!",
            "I'm so proud of you for sharing that!",
            "You're doing great! Don't give up now!"
        ],
        guider: [
            "Let's explore this together. What do you think might help?",
            "I see the pattern here. Consider this perspective...",
            "This is a common challenge. Here's what I suggest...",
            "Let me guide you through this step by step."
        ]
    };
    
    const personalityResponses = responses[currentPersonality];
    return personalityResponses[Math.floor(Math.random() * personalityResponses.length)];
}

function escalateToHuman() {
    showNotification('Connecting you with a licensed psychologist...', 'info');
    
    // Simulate escalation
    setTimeout(() => {
        showNotification('A psychologist will contact you within 24 hours.', 'success');
    }, 2000);
}

// Community functionality
function setupCommunity() {
    const communityTabs = document.querySelectorAll('.community-tab');
    const communitySections = document.querySelectorAll('.community-section');
    const thinkBeforePostBtn = document.querySelector('.think-before-post');
    const postBtn = document.querySelector('.post-btn');
    
    // Tab switching
    communityTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetSection = tab.dataset.community;
            
            communityTabs.forEach(t => t.classList.remove('active'));
            communitySections.forEach(s => s.classList.remove('active'));
            
            tab.classList.add('active');
            document.getElementById(targetSection).classList.add('active');
        });
    });
    
    // Think before posting
    thinkBeforePostBtn.addEventListener('click', () => {
        showThinkModal();
    });
    
    // Post
    postBtn.addEventListener('click', () => {
        postToCommunity();
    });
}

function showThinkModal() {
    const modal = document.getElementById('thinkModal');
    modal.style.display = 'block';
    
    // Close modal
    const closeModal = document.querySelector('.close-modal');
    closeModal.addEventListener('click', () => {
        modal.style.display = 'none';
    });
    
    // Modal actions
    const editPostBtn = document.querySelector('.edit-post-btn');
    const postAnywayBtn = document.querySelector('.post-anyway-btn');
    
    editPostBtn.addEventListener('click', () => {
        modal.style.display = 'none';
        showNotification('Take your time to edit your post', 'info');
    });
    
    postAnywayBtn.addEventListener('click', () => {
        modal.style.display = 'none';
        postToCommunity();
    });
}

function postToCommunity() {
    const postTextarea = document.querySelector('.post-composer textarea');
    const content = postTextarea.value.trim();
    
    if (content) {
        addPostToFeed(content);
        postTextarea.value = '';
        showNotification('Post published!', 'success');
    } else {
        showNotification('Please write something before posting!', 'error');
    }
}

function addPostToFeed(content) {
    const postsFeed = document.querySelector('.posts-feed');
    const postElement = document.createElement('div');
    postElement.className = 'post';
    
    postElement.innerHTML = `
        <div class="post-header">
            <div class="user-info">
                <div class="avatar">U</div>
                <span>You</span>
            </div>
            <span class="post-time">Just now</span>
        </div>
        <div class="post-content">
            <p>${content}</p>
        </div>
        <div class="post-actions">
            <button class="like-btn"><i class="fas fa-heart"></i> 0</button>
            <button class="comment-btn"><i class="fas fa-comment"></i> 0</button>
        </div>
    `;
    
    postsFeed.insertBefore(postElement, postsFeed.firstChild);
}

// Think Before Posting functionality
function setupThinkBeforePosting() {
    // This is handled in the community section
}

// Utility functions
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Style the notification
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#4caf50' : type === 'error' ? '#f44336' : type === 'info' ? '#2196f3' : '#ff9800'};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 3000;
        font-weight: 500;
        max-width: 300px;
        animation: slideIn 0.3s ease;
    `;
    
    // Add animation keyframes
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeApp);
