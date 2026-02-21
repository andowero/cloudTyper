# Typing Game for Kids

A fun and educational typing game designed for young children to learn letter recognition and keyboard skills.

## Game Description

**Cloud Typing Adventure** is a browser-based game where clouds with letters float around a sunny sky. Players press the corresponding keys on their keyboard to make the clouds lose their letters, change color, and float away. When all clouds are cleared, a beautiful rainbow appears as a reward!

## Features

### 🎮 Gameplay
- **Difficulty Levels**: Easy (5 clouds), Medium (10 clouds), Hard (20 clouds)
- **Cloud Mechanics**: Clouds float naturally around the sun with realistic overlapping
- **Visual Feedback**: Clouds turn pink and float away when letters are matched
- **Reward System**: Rainbow appears when all clouds are cleared
- **Restart Option**: "Play Again" button to restart the game

### 🖥️ Technical
- **Browser-Only**: No installation required, works in any modern browser
- **Responsive Design**: Adapts to different screen sizes
- **Fullscreen Mode**: True fullscreen experience covering the entire screen
- **Pixel-Art Graphics**: Charming visuals with fallback rendering
- **Keyboard Controls**: Simple and intuitive keyboard input

### 🎨 Visual Elements
- **Sun**: Bright yellow sun in the center of the sky
- **Clouds**: Fluffy white clouds with letters that cluster around the sun
- **Rainbow**: Colorful rainbow reward that appears after clearing all clouds
- **Sky Background**: Beautiful blue sky that fills the game area

## How to Play

1. **Start the Game**: Click on a difficulty button (Easy, Medium, or Hard)
2. **Type the Letters**: Press the keys on your keyboard that match the letters on the clouds
3. **Clear the Sky**: Remove all clouds to make the rainbow appear
4. **Play Again**: Click "Play Again" to restart with the same difficulty or choose a new one
5. **Fullscreen**: Click the fullscreen button to enjoy the game in immersive mode

## Game Mechanics

### Cloud Behavior
- **Positioning**: Clouds cluster naturally around the sun with varying sizes
- **Movement**: Gentle floating animation around fixed points in the sky
- **Interaction**: When the correct key is pressed, the cloud loses its letter and floats away
- **Visual Feedback**: Clouds change color and behavior to show successful matches
- **Unique Letters**: Each cloud displays a unique letter (no duplicates in a single game)

### Game Progression
1. **Difficulty Selection**: Choose how many clouds to clear (5, 10, or 20)
2. **Game Start**: Sun appears with randomly positioned clouds, each with a unique letter
3. **Gameplay**: Press letter keys to clear clouds one by one
4. **Completion**: Rainbow appears when all clouds are cleared
5. **Restart**: "Play Again" button appears to restart the game

### Game Loop
The game uses a continuous animation loop with `requestAnimationFrame`:
- Clears the canvas
- Updates cloud positions and states
- Checks for game completion
- Renders all visual elements
- Handles user input

## Technical Implementation

### Technologies Used
- **HTML5 Canvas**: For game rendering and visual elements
- **JavaScript (ES6)**: Game logic, state management, and event handling
- **CSS3**: Styling, layout, and responsive design
- **Fullscreen API**: True fullscreen functionality

### Letter Configuration
- **Configurable Letters**: `LETTERS_CONFIG` object with uppercase A-Z letters plus Czech letters (ěščřžýáíéúů)
- **Unique Letters**: `useUniqueLetters` flag ensures no duplicate letters per game
- **Smart Selection**: Automatically handles cases where more clouds than letters are requested
- **Multilingual Support**: Case-insensitive keyboard handling for both English and Czech letters

### Architecture
- **Game State Object**: Centralized state management
- **Cloud Class**: Encapsulated cloud behavior and properties
- **Game Loop**: Smooth animations with `requestAnimationFrame`
- **Event-Driven Input**: Keyboard and mouse event handling

### Browser Compatibility
- Chrome, Firefox, Safari, Edge
- Mobile browsers (with keyboard support)
- Fullscreen API support across browsers

## Installation

No installation required! Simply open `index.html` in any modern web browser.

## Development

### File Structure
```
typingGame/
├── index.html          # Main HTML structure
├── style.css           # Game styling
├── script.js           # Core game logic
├── assets/             # Pixel-art assets
│   ├── cloud_with_letter.png
│   ├── cloud_without_letter.png
│   ├── sun.png
│   └── rainbow.png
├── README.md           # Game description
└── AGENTS.md           # Implementation guide
```

### Running the Game
1. Open `index.html` in a web browser
2. Click a difficulty button to start
3. Press letter keys to clear clouds
4. Enjoy the rainbow reward!

### Development Setup
- No dependencies required
- Edit files directly
- Test in browser with developer tools
- Use console for debugging

## Game Design

### Educational Benefits
- **Letter Recognition**: Helps children recognize and match letters
- **Keyboard Skills**: Teaches keyboard layout and typing
- **Hand-Eye Coordination**: Develops coordination through interactive play
- **Problem Solving**: Encourages completion of tasks

### Visual Design
- **Child-Friendly**: Bright colors and simple shapes
- **Intuitive**: Clear visual feedback for actions
- **Engaging**: Reward system with rainbow appearance
- **Accessible**: Large, readable text and simple controls

## Future Enhancements

### Potential Features
- Score tracking and high scores
- Level progression with increasing difficulty
- Sound effects and background music
- Animated transitions between states
- Mobile touch support for tablets
- Cloud color variations and themes
- Weather effects (wind, rain, snow)

### Technical Improvements
- Asset preloading for better performance
- Web Workers for complex physics
- LocalStorage for saving game state
- Responsive design improvements
- Accessibility features (screen reader support)
- Internationalization for different languages

## Credits

Created as an educational typing game for young children. Inspired by the joy of learning through play.

## License

This game is provided as-is for educational and personal use.

## Support

For questions or issues, please refer to the implementation guide in `AGENTS.md`.