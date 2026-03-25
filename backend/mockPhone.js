// Mock iPhone controller - simulates phone state and actions

const MOCK_APPS = {
  home: {
    name: 'Home Screen',
    elements: [
      { type: 'icon', label: 'Notes', x: 60, y: 200 },
      { type: 'icon', label: 'Messages', x: 160, y: 200 },
      { type: 'icon', label: 'Tinder', x: 260, y: 200 },
      { type: 'icon', label: 'Safari', x: 60, y: 320 },
      { type: 'icon', label: 'Settings', x: 160, y: 320 },
      { type: 'icon', label: 'Photos', x: 260, y: 320 },
      { type: 'icon', label: 'Calendar', x: 60, y: 440 },
      { type: 'icon', label: 'Camera', x: 160, y: 440 },
      { type: 'icon', label: 'Phone', x: 260, y: 440 },
    ],
    description: 'iPhone home screen with app icons arranged in a grid.',
  },
  Notes: {
    name: 'Notes',
    elements: [
      { type: 'button', label: 'New Note', x: 300, y: 60 },
      { type: 'text_field', label: 'Note content area', x: 180, y: 400 },
      { type: 'button', label: 'Back', x: 30, y: 60 },
      { type: 'list_item', label: 'Shopping List', x: 180, y: 150 },
      { type: 'list_item', label: 'Ideas', x: 180, y: 210 },
    ],
    description: 'Notes app showing a list of notes. "New Note" button at top-right. Back button at top-left.',
  },
  'Notes:editor': {
    name: 'Notes - Editor',
    elements: [
      { type: 'text_field', label: 'Title field', x: 180, y: 120 },
      { type: 'text_field', label: 'Body field', x: 180, y: 350 },
      { type: 'button', label: 'Done', x: 320, y: 60 },
      { type: 'button', label: 'Back', x: 30, y: 60 },
      { type: 'keyboard', label: 'On-screen keyboard', x: 180, y: 650 },
    ],
    description: 'Notes editor with title and body text fields. Keyboard is visible. Done button at top-right.',
  },
  Messages: {
    name: 'Messages',
    elements: [
      { type: 'button', label: 'New Message', x: 320, y: 60 },
      { type: 'list_item', label: 'John - Hey!', x: 180, y: 150 },
      { type: 'list_item', label: 'Mom - Call me', x: 180, y: 220 },
      { type: 'list_item', label: 'Work Group - Meeting at 3', x: 180, y: 290 },
      { type: 'button', label: 'Back', x: 30, y: 60 },
    ],
    description: 'Messages app showing conversation list. Recent chats with John, Mom, and Work Group visible.',
  },
  'Messages:chat': {
    name: 'Messages - Chat',
    elements: [
      { type: 'text_field', label: 'Message input', x: 180, y: 750 },
      { type: 'button', label: 'Send', x: 340, y: 750 },
      { type: 'button', label: 'Back', x: 30, y: 60 },
      { type: 'message', label: 'Hey, what\'s up?', x: 250, y: 300 },
      { type: 'message', label: 'Not much, you?', x: 100, y: 370 },
    ],
    description: 'Chat view with message bubbles. Text input field at bottom with Send button.',
  },
  Tinder: {
    name: 'Tinder',
    elements: [
      { type: 'card', label: 'Profile: Sarah, 28 - Loves hiking', x: 180, y: 350 },
      { type: 'button', label: 'Dislike (X)', x: 100, y: 650 },
      { type: 'button', label: 'Like (Heart)', x: 260, y: 650 },
      { type: 'button', label: 'Super Like (Star)', x: 180, y: 650 },
      { type: 'button', label: 'Profile', x: 30, y: 60 },
    ],
    description: 'Tinder app showing a profile card. Sarah, 28 - Loves hiking and coffee. Action buttons at bottom.',
    profileIndex: 0,
  },
};

const TINDER_PROFILES = [
  'Sarah, 28 - Loves hiking and coffee',
  'Mike, 31 - Software engineer, dog dad',
  'Emma, 25 - Travel enthusiast',
  'James, 29 - Musician and foodie',
  'Olivia, 27 - Yoga instructor',
  'Alex, 30 - Photographer',
  'Sophia, 26 - Med student',
  'Daniel, 32 - Chef and wine lover',
  'Mia, 24 - Artist and dreamer',
  'Lucas, 28 - Startup founder',
  'Ava, 29 - Book lover',
  'Ethan, 33 - Fitness coach',
];

class MockPhoneController {
  constructor() {
    this.currentScreen = 'home';
    this.typedText = '';
    this.tinderIndex = 0;
    this.notesContent = '';
    this.messagesDraft = '';
  }

  async getState() {
    const screenData = this._getCurrentScreenData();
    return {
      currentApp: screenData.name,
      screenDescription: screenData.description,
      elements: screenData.elements.map(e => ({
        type: e.type,
        label: e.label,
        position: { x: e.x, y: e.y },
      })),
      typedText: this.typedText,
      screenId: this.currentScreen,
      screenSize: { width: 375, height: 812 },
    };
  }

  async executeAction(action) {
    const delay = ms => new Promise(r => setTimeout(r, ms));
    await delay(300 + Math.random() * 400); // Simulate execution time

    switch (action.action) {
      case 'tap':
        return this._handleTap(action.x, action.y);
      case 'swipe':
        return this._handleSwipe(action);
      case 'type_text':
        return this._handleTypeText(action.text);
      case 'key_press':
        return this._handleKeyPress(action.key);
      case 'open_app':
        return this._handleOpenApp(action.name);
      case 'wait':
        await delay((action.seconds || 1) * 1000);
        return { success: true, message: `Waited ${action.seconds}s` };
      case 'done':
        return { success: true, message: action.message };
      case 'fail':
        return { success: false, message: action.reason };
      default:
        return { success: false, message: `Unknown action: ${action.action}` };
    }
  }

  _getCurrentScreenData() {
    const data = MOCK_APPS[this.currentScreen] || MOCK_APPS.home;
    // Update Tinder profile dynamically
    if (this.currentScreen === 'Tinder') {
      const profile = TINDER_PROFILES[this.tinderIndex % TINDER_PROFILES.length];
      data.elements[0].label = `Profile: ${profile}`;
      data.description = `Tinder app showing a profile card. ${profile}. Action buttons at bottom.`;
    }
    if (this.currentScreen === 'Notes:editor') {
      data.description = `Notes editor. Content so far: "${this.notesContent || '(empty)'}". Keyboard is visible.`;
    }
    if (this.currentScreen === 'Messages:chat') {
      const draft = this.messagesDraft ? ` Draft: "${this.messagesDraft}"` : '';
      data.description = `Chat view with John. Message bubbles visible. Text input at bottom.${draft}`;
    }
    return { ...data };
  }

  _handleTap(x, y) {
    const screen = this._getCurrentScreenData();
    // Find closest element
    let closest = null;
    let minDist = Infinity;
    for (const el of screen.elements) {
      const dist = Math.sqrt((el.x - x) ** 2 + (el.y - y) ** 2);
      if (dist < minDist && dist < 80) {
        minDist = dist;
        closest = el;
      }
    }

    if (!closest) {
      return { success: true, message: `Tapped at (${x}, ${y}) - no element hit` };
    }

    // Handle navigation
    if (closest.label === 'Back') {
      this.currentScreen = 'home';
      return { success: true, message: 'Navigated back to home screen' };
    }

    if (this.currentScreen === 'home') {
      const appName = closest.label;
      if (MOCK_APPS[appName]) {
        this.currentScreen = appName;
        return { success: true, message: `Opened ${appName}` };
      }
    }

    if (this.currentScreen === 'Notes' && closest.label === 'New Note') {
      this.currentScreen = 'Notes:editor';
      this.notesContent = '';
      return { success: true, message: 'Opened new note editor' };
    }

    if (this.currentScreen === 'Notes:editor' && closest.label === 'Done') {
      this.currentScreen = 'Notes';
      return { success: true, message: 'Saved note and returned to notes list' };
    }

    if (this.currentScreen === 'Messages' && closest.label.includes('John')) {
      this.currentScreen = 'Messages:chat';
      this.messagesDraft = '';
      return { success: true, message: 'Opened chat with John' };
    }

    if (this.currentScreen === 'Messages:chat' && closest.label === 'Send') {
      const msg = this.messagesDraft || this.typedText;
      this.messagesDraft = '';
      this.typedText = '';
      return { success: true, message: `Sent message: "${msg}"` };
    }

    if (this.currentScreen === 'Tinder') {
      if (closest.label.includes('Like') && !closest.label.includes('Dislike')) {
        this.tinderIndex++;
        return { success: true, message: `Liked profile. Showing next profile.` };
      }
      if (closest.label.includes('Dislike')) {
        this.tinderIndex++;
        return { success: true, message: `Disliked profile. Showing next profile.` };
      }
    }

    return { success: true, message: `Tapped ${closest.label} at (${x}, ${y})` };
  }

  _handleSwipe(action) {
    if (this.currentScreen === 'Tinder') {
      const dx = (action.x2 || 0) - (action.x1 || 0);
      this.tinderIndex++;
      if (dx > 50) {
        return { success: true, message: 'Swiped right (Like). Next profile.' };
      } else if (dx < -50) {
        return { success: true, message: 'Swiped left (Dislike). Next profile.' };
      }
    }
    return { success: true, message: `Swiped from (${action.x1},${action.y1}) to (${action.x2},${action.y2})` };
  }

  _handleTypeText(text) {
    this.typedText = text;
    if (this.currentScreen === 'Notes:editor') {
      this.notesContent += text;
      return { success: true, message: `Typed "${text}" in notes editor` };
    }
    if (this.currentScreen === 'Messages:chat') {
      this.messagesDraft = text;
      return { success: true, message: `Typed "${text}" in message field` };
    }
    return { success: true, message: `Typed "${text}"` };
  }

  _handleKeyPress(key) {
    if (key === 'enter' || key === 'return') {
      return { success: true, message: 'Pressed Enter/Return' };
    }
    return { success: true, message: `Pressed key: ${key}` };
  }

  _handleOpenApp(name) {
    const normalized = Object.keys(MOCK_APPS).find(
      k => k.toLowerCase() === name.toLowerCase()
    );
    if (normalized && normalized !== 'home') {
      this.currentScreen = normalized;
      return { success: true, message: `Opened ${name}` };
    }
    // Fallback - pretend we opened it
    this.currentScreen = 'home';
    return { success: true, message: `Opened ${name} (simulated)` };
  }

  async getScreenshot() {
    // In mock mode, return a text description instead of an actual image
    const state = await this.getState();
    return {
      type: 'mock',
      description: state.screenDescription,
      elements: state.elements,
    };
  }
}

module.exports = MockPhoneController;
