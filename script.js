// Basic game setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set canvas size
canvas.width = 800;
canvas.height = 600;

// Game state
const gameState = {
    clouds: [],
    gameOver: false,
    showRainbow: false,
    showSun: false,
    showDifficultyButtons: true,
    showPlayAgainButton: false,
    gameStarted: false,  // Track if game has actually started
    isFullscreen: false, // Track fullscreen state
    livesRemaining: 5,   // Track remaining lives (5 at start)
    gameOverByLives: false, // Track if game ended due to losing all lives
    wrongLetterEffectActive: false, // Track if wrong letter effect is active
    wrongLetterEffectTimeout: null, // Timeout for wrong letter effect
    wrongLetterEffectOpacity: 0, // Current opacity for smooth transition (0-1)
};

// Fullscreen elements
const gameContainer = document.getElementById('gameContainer');
const fullscreenButton = document.getElementById('fullscreenButton');
const muteButton = document.getElementById('muteButton');
let fullscreenContainer = null;
let fullscreenCanvas = null;

// Audio elements
const backgroundMusic = new Audio('assets/background_music.mp3');
const correctSound = new Audio('assets/correct_letter_sound.wav');
const incorrectSound = new Audio('assets/incorrect_letter_sound.wav');

// Audio state
const audioState = {
    isMuted: false,
    backgroundMusicPlaying: false
};

// Cloud animation state (shared for all clouds)
const cloudAnimation = {
    frameCount: 4,  // 2x2 grid = 4 frames
    frameWidth: 421,  // 842px / 2
    frameHeight: 386.5,   // 773px / 2
    getCurrentFrameX: function(frameIndex) {
        return (frameIndex % 2) * this.frameWidth;
    },
    getCurrentFrameY: function(frameIndex) {
        return Math.floor(frameIndex / 2) * this.frameHeight;
    }
};

// Cloud class
class Cloud {
    constructor(letter, x, y, sunX, sunY) {
        this.letter = letter;
        this.baseX = x;  // Fixed position center
        this.baseY = y;  // Fixed position center
        this.x = x;
        this.y = y;
        this.hasLetter = true;
        this.color = '#aaccff';
        this.floatingAway = false;
        this.floatDirection = null;
        this.floatSpeed = 0;
        
        // Calculate distance from sun to determine size (closer = larger)
        const distanceFromSun = Math.sqrt(Math.pow(sunX - x, 2) + Math.pow(sunY - y, 2));
        
        // Size based on distance: closer to sun = larger clouds (80-140px range)
        // Use inverse relationship: smaller distance = larger size
        const maxDistance = 300; // Normalization factor
        const distanceFactor = Math.min(1, distanceFromSun / maxDistance); // 0-1 where 0 = very close
        this.size = 140 - (distanceFactor * 60); // 80-140px: closer = larger
        this.size = Math.max(60, Math.min(140, this.size)); // Clamp to 60-140px
        
        console.log(`Cloud at (${Math.round(x)}, ${Math.round(y)}): distance=${Math.round(distanceFromSun)}, size=${Math.round(this.size)}`);
        this.radius = this.size / 2; // Half of size for drawing
        
        // Floating animation properties
        this.floatAngle = Math.random() * Math.PI * 2;  // Starting angle
        this.floatRadius = Math.random() * 15 + 5;      // Floating radius (5-20px)
        this.floatSpeedNormal = Math.random() * 0.02 + 0.01; // Slow floating speed
        
        // Cloud animation properties
        this.animationFrame = Math.floor(Math.random() * cloudAnimation.frameCount); // Random starting frame
        this.animationDelay = 0;
        this.animationChangeInterval = 15 + Math.random() * 10; // Random interval between 15-25 frames
        
        this.cloudWithLetterImage = new Image();
        this.cloudWithLetterImage.src = 'assets/cloud_with_letter.png';
        this.cloudWithLetterImage.onerror = () => {
            console.log('Failed to load cloud with letter image');
        };
        
        this.cloudWithoutLetterImage = new Image();
        this.cloudWithoutLetterImage.src = 'assets/cloud_without_letter.png';
        this.cloudWithoutLetterImage.onerror = () => {
            console.log('Failed to load cloud without letter image');
        };
    }

    draw() {
        // Draw cloud based on current state
        if (this.hasLetter) {
            // Draw cloud with letter
            if (this.cloudWithLetterImage.complete && this.cloudWithLetterImage.naturalWidth !== 0) {
                // Update cloud animation frame
                this.animationDelay++;
                if (this.animationDelay >= this.animationChangeInterval) {
                    this.animationDelay = 0;
                    this.animationFrame = (this.animationFrame + 1) % cloudAnimation.frameCount;
                }
                
                // Draw only the current animation frame
                const frameX = cloudAnimation.getCurrentFrameX(this.animationFrame);
                const frameY = cloudAnimation.getCurrentFrameY(this.animationFrame);
                ctx.drawImage(
                    this.cloudWithLetterImage,
                    frameX, frameY, cloudAnimation.frameWidth, cloudAnimation.frameHeight,  // Source rectangle
                    this.x - this.radius, this.y - this.radius, this.size, this.size  // Destination rectangle
                );
            } else {
                ctx.fillStyle = this.color;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fill();
            }
            
            // Draw letter (scaled font based on cloud size)
            ctx.fillStyle = '#000';
            ctx.font = `${Math.floor(this.size * 0.45)}px Arial`; // Scale font with cloud size
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(this.letter, this.x, this.y);
        } else {
            // Draw cloud without letter (different color)
            if (this.cloudWithoutLetterImage.complete && this.cloudWithoutLetterImage.naturalWidth !== 0) {
                // Update cloud animation frame (even when floating away)
                this.animationDelay++;
                if (this.animationDelay >= this.animationChangeInterval) {
                    this.animationDelay = 0;
                    this.animationFrame = (this.animationFrame + 1) % cloudAnimation.frameCount;
                }
                
                // Draw only the current animation frame
                const frameX = cloudAnimation.getCurrentFrameX(this.animationFrame);
                const frameY = cloudAnimation.getCurrentFrameY(this.animationFrame);
                ctx.drawImage(
                    this.cloudWithoutLetterImage,
                    frameX, frameY, cloudAnimation.frameWidth, cloudAnimation.frameHeight,  // Source rectangle
                    this.x - this.radius, this.y - this.radius, this.size, this.size  // Destination rectangle
                );
            } else {
                ctx.fillStyle = this.color;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    update() {
        if (this.floatingAway) {
            // Cloud is floating away
            if (this.floatDirection === 'right') {
                this.x += this.floatSpeed;
            } else if (this.floatDirection === 'left') {
                this.x -= this.floatSpeed;
            } else if (this.floatDirection === 'up') {
                this.y -= this.floatSpeed;
            }
            
            // Remove cloud if it goes out of bounds
            if (this.x < -this.size || this.x > canvas.width + this.size || this.y < -this.size) {
                return false; // Mark for removal
            }
        } else {
            // Gentle floating around fixed point with boundary checking
            this.floatAngle += this.floatSpeedNormal;
            
            // Calculate new position
            let newX = this.baseX + Math.sin(this.floatAngle) * this.floatRadius;
            let newY = this.baseY + Math.cos(this.floatAngle) * this.floatRadius * 0.5; // Less vertical movement
            
            // Ensure clouds stay within canvas bounds (accounting for variable cloud size)
            newX = Math.max(this.radius, Math.min(canvas.width - this.radius, newX));
            newY = Math.max(this.radius, Math.min(canvas.height - this.radius, newY));
            
            this.x = newX;
            this.y = newY;
        }
        return true; // Keep cloud
    }
    
    removeLetter() {
        this.hasLetter = false;
        this.color = '#ffcccc'; // Change to pinkish color
        this.floatingAway = true;
        
        // Random float direction
        const directions = ['right', 'left', 'up'];
        this.floatDirection = directions[Math.floor(Math.random() * directions.length)];
        this.floatSpeed = Math.random() * 3 + 2; // Faster floating away
    }
}

// Configurable list of letters to choose from
const LETTERS_CONFIG = {
    availableLetters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZěščřžýáíéúů', // Include Czech letters
    useUniqueLetters: true, // Ensure each letter appears only once
    getLetters: function(count) {
        if (!this.useUniqueLetters || count > this.availableLetters.length) {
            // If we need more letters than available or unique letters are disabled,
            // return random letters with possible duplicates
            let result = '';
            for (let i = 0; i < count; i++) {
                const randomIndex = Math.floor(Math.random() * this.availableLetters.length);
                result += this.availableLetters[randomIndex];
            }
            return result;
        } else {
            // Return unique letters by shuffling and taking first 'count' letters
            const shuffled = this.availableLetters.split('').sort(() => 0.5 - Math.random());
            return shuffled.slice(0, count).join('');
        }
    }
};

// Initialize game with specified number of clouds
function initGame(numClouds = 10) {
    // Get letters based on configuration
    const letters = LETTERS_CONFIG.getLetters(numClouds);
    
    for (let i = 0; i < numClouds; i++) {
        const letter = letters[i];
        
        // Position clouds clustered around the sun
        let x, y;
        let attempts = 0;
        const maxAttempts = 50;
        
        do {
            // Create cluster around sun (center of canvas)
            const sunX = canvas.width / 2;
            const sunY = canvas.height / 2 - 50; // Sun is slightly above center
            
            // Cluster clouds around sun with some randomness
            const clusterRadius = 150 + Math.random() * 100; // 150-250px from sun center
            const angle = Math.random() * Math.PI * 2; // Random angle
            
            x = sunX + Math.cos(angle) * clusterRadius;
            y = sunY + Math.sin(angle) * clusterRadius * 0.7; // Slightly less vertical spread
            
            // Add some randomness to make it more natural
            x += (Math.random() - 0.5) * 80; // -40 to +40 pixels
            y += (Math.random() - 0.5) * 60; // -30 to +30 pixels
            
            // Keep clouds within canvas bounds
            if (x < 30 || x > canvas.width - 30 || y < 30 || y > canvas.height - 30) {
                attempts++;
                if (attempts >= maxAttempts) break;
                continue;
            }
            
            break; // Found a good position
        } while (true);
        
        // Pass sun position to create size variation based on distance
        const sunX = canvas.width / 2;
        const sunY = canvas.height / 2 - 50;
        gameState.clouds.push(new Cloud(letter, x, y, sunX, sunY));
        
        // Debug: Log cloud positions and letters to verify clustering and uniqueness
        console.log(`Cloud ${i+1}/${numClouds}: (${Math.round(x)}, ${Math.round(y)}) with letter "${letter}"`);
    }
}

// Game loop
function gameLoop() {
    // Draw black background with smooth transition if wrong letter effect is active
    if (gameState.wrongLetterEffectOpacity > 0) {
        ctx.fillStyle = `rgba(0, 0, 0, ${gameState.wrongLetterEffectOpacity})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    
    // Debug: Show current game state
    console.log('Game loop - showRainbow:', gameState.showRainbow, 'clouds:', gameState.clouds.length, 'gameStarted:', gameState.gameStarted);

    // Draw sun only when showSun is true and not game over by lives
    if (gameState.showSun && !gameState.gameOverByLives) {
        if (sunImage.complete && sunImage.naturalWidth !== 0) {
            // Update sun animation frame
            sunAnimation.frameDelay++;
            if (sunAnimation.frameDelay >= sunAnimation.frameChangeInterval) {
                sunAnimation.frameDelay = 0;
                sunAnimation.currentFrame = (sunAnimation.currentFrame + 1) % sunAnimation.frameCount;
            }
            
            // Draw only the current animation frame
            const frameX = sunAnimation.getCurrentFrameX();
            const frameY = sunAnimation.getCurrentFrameY();
            ctx.drawImage(
                sunImage,
                frameX, frameY, sunAnimation.frameWidth, sunAnimation.frameHeight,  // Source rectangle
                canvas.width / 2 - 50, canvas.height / 2 - 100, 100, 100  // Destination rectangle
            );
        } else {
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.arc(canvas.width / 2, canvas.height / 2 - 50, 50, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    // Draw rainbow only when showRainbow is true
    if (gameState.showRainbow) {
        console.log('Drawing rainbow - showRainbow is true');
        if (rainbowImage.complete && rainbowImage.naturalWidth !== 0) {
            // Calculate size to fill 2/3 of canvas width while maintaining original 2:1 aspect ratio
            const rainbowWidth = canvas.width * (2/3); // Fill 2/3 of canvas width
            const rainbowHeight = rainbowWidth / 2; // Maintain 2:1 aspect ratio (original is 960x484 = 2:1)
            
            ctx.drawImage(
                rainbowImage,
                canvas.width / 2 - rainbowWidth / 2, 
                canvas.height / 2 - rainbowHeight / 2,
                rainbowWidth, 
                rainbowHeight
            );
        } else {
            // Only draw fallback rainbow if image failed to load
            console.log('Drawing fallback rainbow');
            const rainbowWidth = canvas.width * (2/3); // Fill 2/3 of canvas width
            const rainbowHeight = rainbowWidth / 2; // Maintain 2:1 aspect ratio
            const stripeHeight = rainbowHeight / 6;
            
            ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
            ctx.fillRect(canvas.width / 2 - rainbowWidth / 2, canvas.height / 2 - rainbowHeight / 2, rainbowWidth, stripeHeight);
            ctx.fillStyle = 'rgba(255, 165, 0, 0.3)';
            ctx.fillRect(canvas.width / 2 - rainbowWidth / 2, canvas.height / 2 - rainbowHeight / 2 + stripeHeight, rainbowWidth, stripeHeight);
            ctx.fillStyle = 'rgba(255, 255, 0, 0.3)';
            ctx.fillRect(canvas.width / 2 - rainbowWidth / 2, canvas.height / 2 - rainbowHeight / 2 + stripeHeight * 2, rainbowWidth, stripeHeight);
            ctx.fillStyle = 'rgba(0, 128, 0, 0.3)';
            ctx.fillRect(canvas.width / 2 - rainbowWidth / 2, canvas.height / 2 - rainbowHeight / 2 + stripeHeight * 3, rainbowWidth, stripeHeight);
            ctx.fillStyle = 'rgba(0, 0, 255, 0.3)';
            ctx.fillRect(canvas.width / 2 - rainbowWidth / 2, canvas.height / 2 - rainbowHeight / 2 + stripeHeight * 4, rainbowWidth, stripeHeight);
            ctx.fillStyle = 'rgba(75, 0, 130, 0.3)';
            ctx.fillRect(canvas.width / 2 - rainbowWidth / 2, canvas.height / 2 - rainbowHeight / 2 + stripeHeight * 5, rainbowWidth, stripeHeight);
        }
    } else {
        console.log('NOT drawing rainbow - showRainbow is false');
    }

    // Draw game over image if game ended by losing all lives
    if (gameState.gameOverByLives) {
        if (gameOverImage.complete && gameOverImage.naturalWidth !== 0) {
            // Calculate size to fill half of screen width while maintaining original aspect ratio
            const targetWidth = canvas.width / 2;
            const targetHeight = targetWidth; // 1:1 aspect ratio (original is 1024x1024)
            
            ctx.drawImage(
                gameOverImage,
                canvas.width / 2 - targetWidth / 2, 
                canvas.height / 2 - targetHeight / 2,
                targetWidth, 
                targetHeight
            );
        } else {
            // Fallback game over text - make it bigger to match the intended size
            ctx.fillStyle = '#FF0000';
            ctx.font = '72px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2);
        }
    }

    // Draw life indicators in bottom left corner
    if (gameState.gameStarted && !gameState.gameOverByLives) {
        const lifeSize = 40; // Size of each life icon
        const spacing = 10;  // Spacing between icons
        const startX = 20;   // Starting X position
        const startY = canvas.height - lifeSize - 20; // Starting Y position
        
        for (let i = 0; i < 5; i++) {
            const x = startX + i * (lifeSize + spacing);
            const y = startY;
            
            if (i < gameState.livesRemaining) {
                // Draw remaining life
                if (lifeRemainingImage.complete && lifeRemainingImage.naturalWidth !== 0) {
                    ctx.drawImage(lifeRemainingImage, x, y, lifeSize, lifeSize);
                } else {
                    // Fallback: draw a heart
                    ctx.fillStyle = '#FF0000';
                    ctx.beginPath();
                    ctx.moveTo(x + lifeSize/2, y + lifeSize/4);
                    ctx.bezierCurveTo(x + lifeSize/4, y, x, y + lifeSize/4, x + lifeSize/4, y + lifeSize/2);
                    ctx.bezierCurveTo(x, y + 3*lifeSize/4, x + lifeSize/4, y + lifeSize, x + lifeSize/2, y + 3*lifeSize/4);
                    ctx.bezierCurveTo(x + 3*lifeSize/4, y + lifeSize, x + lifeSize, y + 3*lifeSize/4, x + 3*lifeSize/4, y + lifeSize/2);
                    ctx.bezierCurveTo(x + lifeSize, y + lifeSize/4, x + 3*lifeSize/4, y, x + lifeSize/2, y + lifeSize/4);
                    ctx.fill();
                }
            } else {
                // Draw lost life
                if (lifeLostImage.complete && lifeLostImage.naturalWidth !== 0) {
                    ctx.drawImage(lifeLostImage, x, y, lifeSize, lifeSize);
                } else {
                    // Fallback: draw an empty heart
                    ctx.strokeStyle = '#FF0000';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(x + lifeSize/2, y + lifeSize/4);
                    ctx.bezierCurveTo(x + lifeSize/4, y, x, y + lifeSize/4, x + lifeSize/4, y + lifeSize/2);
                    ctx.bezierCurveTo(x, y + 3*lifeSize/4, x + lifeSize/4, y + lifeSize, x + lifeSize/2, y + 3*lifeSize/4);
                    ctx.bezierCurveTo(x + 3*lifeSize/4, y + lifeSize, x + lifeSize, y + 3*lifeSize/4, x + 3*lifeSize/4, y + lifeSize/2);
                    ctx.bezierCurveTo(x + lifeSize, y + lifeSize/4, x + 3*lifeSize/4, y, x + lifeSize/2, y + lifeSize/4);
                    ctx.stroke();
                }
            }
        }
    }

    if (!gameState.gameOver) {
        // Update and filter clouds
        gameState.clouds = gameState.clouds.filter(cloud => {
            const shouldKeep = cloud.update();
            if (shouldKeep) {
                cloud.draw();
            }
            return shouldKeep;
        });
        
        // Check if all clouds are gone (game completion) - only if not game over by lives
        if (!gameState.gameOverByLives && gameState.clouds.length === 0 && !gameState.gameOver && gameState.gameStarted) {
            gameState.gameOver = true;
            gameState.showRainbow = true;
            gameState.showPlayAgainButton = true;
            gameState.showSun = false; // Hide the sun after successfully clearing the clouds
            console.log('Game completed - showing Play Again button and hiding sun');
            document.getElementById('playAgainButton').style.display = 'block';
            console.log('Play Again button display style:', document.getElementById('playAgainButton').style.display);
        }
    }

    requestAnimationFrame(gameLoop);
}

// Load assets
const sunImage = new Image();
sunImage.src = 'assets/sun.png';
sunImage.onerror = () => {
    console.log('Failed to load sun image');
};

// Sun animation state
const sunAnimation = {
    currentFrame: 0,
    frameCount: 4,  // 2x2 grid = 4 frames
    frameWidth: 421.5,  // 843px / 2
    frameHeight: 400,   // 800px / 2
    frameDelay: 0,      // Frame counter for animation timing
    frameChangeInterval: 10, // Change frame every 10 game loops
    getCurrentFrameX: function() {
        return (this.currentFrame % 2) * this.frameWidth;
    },
    getCurrentFrameY: function() {
        return Math.floor(this.currentFrame / 2) * this.frameHeight;
    }
};

const rainbowImage = new Image();
rainbowImage.src = 'assets/rainbow.png';
rainbowImage.onerror = () => {
    console.log('Failed to load rainbow image');
};

// Life system assets
const lifeRemainingImage = new Image();
lifeRemainingImage.src = 'assets/life_remaining.png';
lifeRemainingImage.onerror = () => {
    console.log('Failed to load life remaining image');
};

const lifeLostImage = new Image();
lifeLostImage.src = 'assets/life_lost.png';
lifeLostImage.onerror = () => {
    console.log('Failed to load life lost image');
};

const gameOverImage = new Image();
gameOverImage.src = 'assets/game_over.png';
gameOverImage.onerror = () => {
    console.log('Failed to load game over image');
};

// Initialize audio
function initializeAudio() {
    // Set up audio properties
    backgroundMusic.loop = true;
    backgroundMusic.volume = 0.2; // Quieter background music (20%)
    
    correctSound.volume = 0.8;   // Louder correct sound (80%)
    incorrectSound.volume = 0.5; // Keep incorrect sound at medium volume (50%)
    
    // Add error handlers
    backgroundMusic.onerror = () => {
        console.log('Failed to load background music');
    };
    
    correctSound.onerror = () => {
        console.log('Failed to load correct letter sound');
    };
    
    incorrectSound.onerror = () => {
        console.log('Failed to load incorrect letter sound');
    };
    
    // Try to start playing background music
    // Modern browsers require user interaction for autoplay, so we'll try to play
    // and handle any errors gracefully
    tryToPlayBackgroundMusic();
}

// Try to play background music with error handling for autoplay restrictions
function tryToPlayBackgroundMusic() {
    // First, try to play immediately
    backgroundMusic.play().then(() => {
        audioState.backgroundMusicPlaying = true;
        console.log('Background music started successfully');
        updateMuteButtonText();
    }).catch(error => {
        console.log('Background music autoplay blocked:', error);
        // If autoplay is blocked, we'll wait for user interaction
        audioState.backgroundMusicPlaying = false;
        updateMuteButtonText();
        
        // Add event listeners to start music on first user interaction
        const startMusicOnInteraction = () => {
            backgroundMusic.play().then(() => {
                audioState.backgroundMusicPlaying = true;
                console.log('Background music started after user interaction');
                updateMuteButtonText();
            }).catch(error => {
                console.log('Background music play failed after interaction:', error);
            });
            
            // Remove the event listeners after first interaction
            document.removeEventListener('click', startMusicOnInteraction);
            document.removeEventListener('keydown', startMusicOnInteraction);
        };
        
        document.addEventListener('click', startMusicOnInteraction);
        document.addEventListener('keydown', startMusicOnInteraction);
    });
}

// Audio control functions
function playBackgroundMusic() {
    if (!audioState.isMuted && !audioState.backgroundMusicPlaying) {
        backgroundMusic.play().then(() => {
            audioState.backgroundMusicPlaying = true;
            console.log('Background music started');
            updateMuteButtonText();
        }).catch(error => {
            console.log('Background music play failed:', error);
        });
    }
}

function stopBackgroundMusic() {
    backgroundMusic.pause();
    backgroundMusic.currentTime = 0;
    audioState.backgroundMusicPlaying = false;
}

function toggleMute() {
    audioState.isMuted = !audioState.isMuted;
    
    if (audioState.isMuted) {
        stopBackgroundMusic();
        muteButton.textContent = '🔊 Unmute';
    } else {
        // If background music was playing before mute, resume it
        if (audioState.backgroundMusicPlaying) {
            playBackgroundMusic();
        } else {
            // If background music wasn't playing, try to start it
            tryToPlayBackgroundMusic();
        }
        muteButton.textContent = '🔇 Mute';
    }
    
    // Update button text based on actual playing state
    updateMuteButtonText();
}

function updateMuteButtonText() {
    if (audioState.isMuted) {
        muteButton.textContent = '🔊 Unmute';
    } else if (audioState.backgroundMusicPlaying) {
        muteButton.textContent = '🔇 Mute (🎵)';
    } else {
        muteButton.textContent = '🔇 Mute';
    }
}

function playCorrectSound() {
    if (!audioState.isMuted) {
        // Clone the sound to allow multiple simultaneous plays
        const soundClone = correctSound.cloneNode();
        soundClone.volume = correctSound.volume;
        soundClone.play().catch(error => {
            console.log('Correct sound play failed:', error);
        });
    }
}

function playIncorrectSound() {
    if (!audioState.isMuted) {
        // Clone the sound to allow multiple simultaneous plays
        const soundClone = incorrectSound.cloneNode();
        soundClone.volume = incorrectSound.volume;
        soundClone.play().catch(error => {
            console.log('Incorrect sound play failed:', error);
        });
    }
}

// Function to activate wrong letter effect with smooth transitions
function activateWrongLetterEffect() {
    // Clear any existing timeout to prevent multiple effects from stacking
    if (gameState.wrongLetterEffectTimeout) {
        clearTimeout(gameState.wrongLetterEffectTimeout);
    }
    
    // Reset opacity to start fresh
    gameState.wrongLetterEffectOpacity = 0;
    
    // Fade in effect (fast fade in)
    const fadeInInterval = setInterval(() => {
        gameState.wrongLetterEffectOpacity += 0.1;
        if (gameState.wrongLetterEffectOpacity >= 0.8) { // Max opacity 0.8 for semi-transparent effect
            gameState.wrongLetterEffectOpacity = 0.8;
            clearInterval(fadeInInterval);
            
            // Start fade out after 100ms (total duration: 100ms fade in + 100ms fade out = 200ms)
            setTimeout(() => {
                const fadeOutInterval = setInterval(() => {
                    gameState.wrongLetterEffectOpacity -= 0.08;
                    if (gameState.wrongLetterEffectOpacity <= 0) {
                        gameState.wrongLetterEffectOpacity = 0;
                        clearInterval(fadeOutInterval);
                        gameState.wrongLetterEffectTimeout = null;
                    }
                }, 20); // Faster fade out
            }, 100);
        }
    }, 20); // Fade in every 20ms
    
    // Store the timeout reference for cleanup
    gameState.wrongLetterEffectTimeout = { fadeInInterval };
}

// Event listeners
document.addEventListener('keydown', (e) => {
    // Handle escape key for fullscreen exit
    if (e.key === 'Escape') {
        // Let browser handle escape for fullscreen exit
        // Our fullscreen change event will handle the UI updates
    }
    
    if (gameState.gameOver) return;

    const pressedKey = e.key;
    
    // Check if pressed key is a letter (A-Z or Czech letters, case insensitive)
    const allLetters = LETTERS_CONFIG.availableLetters.toLowerCase();
    const pressedLetterLower = pressedKey.toLowerCase();
    const isLetter = allLetters.includes(pressedLetterLower);
    
    // Find and update clouds with matching letter (case insensitive comparison)
    let anyCloudRemoved = false;
    gameState.clouds.forEach(cloud => {
        if (cloud.letter.toLowerCase() === pressedLetterLower && cloud.hasLetter) {
            cloud.removeLetter();
            anyCloudRemoved = true;
        }
    });

    // Play appropriate sound
    if (isLetter) {
        if (anyCloudRemoved) {
            playCorrectSound();
        } else {
            playIncorrectSound();
            
            // Activate wrong letter effect (black screen flash)
            activateWrongLetterEffect();
            
            // Lose a life for incorrect letter press
            if (gameState.gameStarted && !gameState.gameOver && gameState.livesRemaining > 0) {
                gameState.livesRemaining--;
                console.log(`Life lost! Remaining lives: ${gameState.livesRemaining}`);
                
                // Check if all lives are lost
                if (gameState.livesRemaining <= 0) {
                    console.log('All lives lost - Game Over!');
                    gameState.gameOver = true;
                    gameState.gameOverByLives = true;
                    gameState.showPlayAgainButton = true;
                    gameState.showSun = false;
                    
                    // Stop background music
                    stopBackgroundMusic();
                    
                    // Show play again button
                    document.getElementById('playAgainButton').style.display = 'block';
                    console.log('Game Over by lives - Play Again button display style:', document.getElementById('playAgainButton').style.display);
                }
            }
        }
    }

    // Filter out clouds that have floated away
    gameState.clouds = gameState.clouds.filter(cloud => {
        return cloud.update() !== false; // Keep clouds that return true
    });

    // Check if all clouds with letters are gone (only if not game over by lives)
    if (!gameState.gameOverByLives) {
        const cloudsWithLetters = gameState.clouds.filter(cloud => cloud.hasLetter);
        if (cloudsWithLetters.length === 0 && gameState.clouds.length === 0 && gameState.gameStarted) {
            console.log('Event listener: All clouds cleared, completing game');
            gameState.gameOver = true;
            gameState.showRainbow = true;
            gameState.showPlayAgainButton = true;
            gameState.showSun = false; // Hide the sun after successfully clearing the clouds
            document.getElementById('playAgainButton').style.display = 'block';
            console.log('Event listener: Play Again button display style:', document.getElementById('playAgainButton').style.display);
        }
    }
});

// Difficulty buttons
document.getElementById('easyButton').addEventListener('click', () => {
    startGame('easy');
});

document.getElementById('mediumButton').addEventListener('click', () => {
    startGame('medium');
});

document.getElementById('hardButton').addEventListener('click', () => {
    startGame('hard');
});

// Fullscreen button
document.getElementById('fullscreenButton').addEventListener('click', toggleFullscreen);

// Mute button
document.getElementById('muteButton').addEventListener('click', toggleMute);

// Play again button
function resetToStart() {
    // Reset to initial state
    gameState.clouds = [];
    gameState.gameOver = false;
    gameState.showRainbow = false;
    gameState.showSun = false;
    gameState.showDifficultyButtons = true;
    gameState.showPlayAgainButton = false;
    gameState.gameStarted = false;  // Reset game started flag
    gameState.livesRemaining = 5;   // Reset lives to 5
    gameState.gameOverByLives = false; // Reset game over by lives flag
    gameState.wrongLetterEffectOpacity = 0; // Reset wrong letter effect opacity
    
    // Clear any active wrong letter effect intervals/timeouts
    if (gameState.wrongLetterEffectTimeout) {
        if (gameState.wrongLetterEffectTimeout.fadeInInterval) {
            clearInterval(gameState.wrongLetterEffectTimeout.fadeInInterval);
        }
        gameState.wrongLetterEffectTimeout = null;
    }
    
    // Update UI visibility
    document.getElementById('difficultyButtons').style.display = 'block';
    document.getElementById('playAgainButton').style.display = 'none';
    
    // Restart background music if not muted
    if (!audioState.isMuted) {
        tryToPlayBackgroundMusic();
    }
}

document.getElementById('playAgainButton').addEventListener('click', () => {
    resetToStart();
});

// Start the game with medium difficulty by default
function startGame(difficulty = 'medium') {
    let numClouds;
    switch(difficulty) {
        case 'easy':
            numClouds = 5;
            break;
        case 'hard':
            numClouds = 20;
            break;
        case 'medium':
        default:
            numClouds = 10;
            break;
    }
    
    // Reset game state
    gameState.clouds = [];
    gameState.gameOver = false;
    gameState.showRainbow = false;
    gameState.showSun = true;
    gameState.showDifficultyButtons = false;
    gameState.showPlayAgainButton = false;
    gameState.gameStarted = true;  // Mark that game has started
    gameState.livesRemaining = 5;   // Reset lives to 5
    gameState.gameOverByLives = false; // Reset game over by lives flag
    
    // Update UI visibility
    document.getElementById('difficultyButtons').style.display = 'none';
    document.getElementById('playAgainButton').style.display = 'none';
    
    // Initialize with selected difficulty
    initGame(numClouds);
}

// Start the game - initially show only difficulty buttons
function initializeGame() {
    gameState.clouds = [];
    gameState.gameOver = false;
    gameState.showSun = false;
    gameState.showRainbow = false;
    gameState.showDifficultyButtons = true;
    gameState.showPlayAgainButton = false;
    
    // Ensure proper initial UI state
    document.getElementById('difficultyButtons').style.display = 'flex';
    document.getElementById('playAgainButton').style.display = 'none';
    
    // Debug: Check initial state and button existence
    console.log('Initial game state:', {
        showRainbow: gameState.showRainbow,
        showPlayAgainButton: gameState.showPlayAgainButton,
        cloudsCount: gameState.clouds.length,
        gameStarted: gameState.gameStarted
    });
    console.log('Play Again button exists:', !!document.getElementById('playAgainButton'));
    
    // Force clear the canvas to ensure no leftover drawings
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// Fullscreen functionality using Fullscreen API
function toggleFullscreen() {
    if (!gameState.isFullscreen) {
        enterFullscreen();
    } else {
        exitFullscreen();
    }
}

function enterFullscreen() {
    console.log('Entering true fullscreen mode');
    
    // Use Fullscreen API to make the game container fullscreen
    if (gameContainer.requestFullscreen) {
        gameContainer.requestFullscreen().then(() => {
            gameState.isFullscreen = true;
            fullscreenButton.textContent = '🗖 Exit Fullscreen';
            resizeGameForFullscreen();
        }).catch(err => {
            console.error('Error entering fullscreen:', err);
        });
    } else if (gameContainer.webkitRequestFullscreen) { /* Safari */
        gameContainer.webkitRequestFullscreen().then(() => {
            gameState.isFullscreen = true;
            fullscreenButton.textContent = '🗖 Exit Fullscreen';
            resizeGameForFullscreen();
        }).catch(err => {
            console.error('Error entering fullscreen:', err);
        });
    } else if (gameContainer.msRequestFullscreen) { /* IE11 */
        gameContainer.msRequestFullscreen().then(() => {
            gameState.isFullscreen = true;
            fullscreenButton.textContent = '🗖 Exit Fullscreen';
            resizeGameForFullscreen();
        }).catch(err => {
            console.error('Error entering fullscreen:', err);
        });
    }
}

function exitFullscreen() {
    console.log('Exiting true fullscreen mode');
    
    if (document.exitFullscreen) {
        document.exitFullscreen().then(() => {
            gameState.isFullscreen = false;
            fullscreenButton.textContent = '🔍 Fullscreen';
            restoreOriginalGameSize();
        }).catch(err => {
            console.error('Error exiting fullscreen:', err);
        });
    } else if (document.webkitExitFullscreen) { /* Safari */
        document.webkitExitFullscreen().then(() => {
            gameState.isFullscreen = false;
            fullscreenButton.textContent = '🔍 Fullscreen';
            restoreOriginalGameSize();
        }).catch(err => {
            console.error('Error exiting fullscreen:', err);
        });
    } else if (document.msExitFullscreen) { /* IE11 */
        document.msExitFullscreen().then(() => {
            gameState.isFullscreen = false;
            fullscreenButton.textContent = '🔍 Fullscreen';
            restoreOriginalGameSize();
        }).catch(err => {
            console.error('Error exiting fullscreen:', err);
        });
    }
}

function resizeGameForFullscreen() {
    console.log('Resizing game for fullscreen');
    
    // Store original dimensions
    if (!gameContainer.dataset.originalWidth) {
        gameContainer.dataset.originalWidth = gameContainer.style.width || '800px';
        gameContainer.dataset.originalHeight = gameContainer.style.height || '600px';
    }
    
    // Make game container fill the screen
    gameContainer.style.width = '100vw';
    gameContainer.style.height = '100vh';
    
    // Resize canvas to fill container
    canvas.width = gameContainer.clientWidth;
    canvas.height = gameContainer.clientHeight;
    
    console.log('Fullscreen dimensions:', canvas.width, 'x', canvas.height);
}

function restoreOriginalGameSize() {
    console.log('Restoring original game size');
    
    // Restore original dimensions
    if (gameContainer.dataset.originalWidth) {
        gameContainer.style.width = gameContainer.dataset.originalWidth;
        gameContainer.style.height = gameContainer.dataset.originalHeight;
    } else {
        gameContainer.style.width = '800px';
        gameContainer.style.height = '600px';
    }
    
    // Restore original canvas size
    canvas.width = 800;
    canvas.height = 600;
}

// Handle fullscreen change events
document.addEventListener('fullscreenchange', handleFullscreenChange);
document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
document.addEventListener('msfullscreenchange', handleFullscreenChange);

function handleFullscreenChange() {
    const isFullscreenNow = !!(
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.msFullscreenElement
    );
    
    gameState.isFullscreen = isFullscreenNow;
    
    if (isFullscreenNow) {
        fullscreenButton.textContent = '🗖 Exit Fullscreen';
        resizeGameForFullscreen();
    } else {
        fullscreenButton.textContent = '🔍 Fullscreen';
        restoreOriginalGameSize();
    }
}

// Initialize game
initializeGame();
initializeAudio();

// Clean up any existing intervals/timeouts when page unloads
window.addEventListener('beforeunload', () => {
    if (gameState.wrongLetterEffectTimeout) {
        if (gameState.wrongLetterEffectTimeout.fadeInInterval) {
            clearInterval(gameState.wrongLetterEffectTimeout.fadeInInterval);
        }
        gameState.wrongLetterEffectTimeout = null;
    }
});

gameLoop();