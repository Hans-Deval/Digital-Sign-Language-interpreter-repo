// ===== FRONTEND FUNCTIONALITY =====

// Scroll to demo section
function scrollToDemo() {
    document.getElementById('demo').scrollIntoView({ 
        behavior: 'smooth' 
    });
}

// Text input handling
function setupFrontendListeners() {
    const textInput = document.getElementById('text-input');
    const translateBtn = document.getElementById('translate-btn');
    
    // Translate button click
    translateBtn.addEventListener('click', handleTextInput);
    
    // Enter key in text input
    textInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleTextInput();
        }
    });
}

// Handle text input and map to animations
function handleTextInput() {
    const input = document.getElementById('text-input');
    const text = input.value.trim().toLowerCase();
    
    if (!text) {
        showMessage('Please enter some text', 'error');
        return;
    }
    
    // 🎯 FIXED: Updated animation mapping with all your animations
    const animationMap = {
        'hello': 'hello',
        'hi': 'hello',
        'thank you': 'thank_you',
        'thanks': 'thank_you',
        'thankyou': 'thank_you',
        'bye': 'bye',
        'goodbye': 'bye',
        'good morning': 'good_morning',
        'good afternoon': 'good_afternoon', 
        'good evening': 'good_evening'
    };
    
    const animationName = animationMap[text];
    
    if (animationName && characters.has(animationName)) {
        showCharacter(animationName);
        showMessage(`Showing sign for: "${text}"`, 'success');
    } else {
        showMessage(`Sorry, "${text}" is not supported yet. Try: hello, thank you, bye, good morning`, 'error');
    }
}

// Show status messages
function showMessage(message, type) {
    // Remove existing message
    const existingMsg = document.querySelector('.status-message');
    if (existingMsg) {
        existingMsg.remove();
    }
    
    // Create new message
    const messageEl = document.createElement('div');
    messageEl.className = `status-message ${type}`;
    messageEl.textContent = message;
    
    document.body.appendChild(messageEl);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (messageEl.parentNode) {
            messageEl.remove();
        }
    }, 3000);
}

// ===== EXISTING THREE.JS CODE (INTEGRATED) =====

// Global variables
let scene, camera, renderer;
let currentCharacter = null;
let characters = new Map(); // Store all character instances
const clock = new THREE.Clock();

// 🎯 FIXED: Updated total characters count to match your working code
const TOTAL_CHARACTERS = 7; // idle, hello, thank_you, bye, good_evening, good_afternoon, good_morning

// Modified updateStatus function for frontend integration
function updateStatus(message) {
    const statusElement = document.getElementById('status');
    if (statusElement) {
        statusElement.textContent = message;
    }
    console.log('📢 Status:', message);
}

// Initialize everything when DOM loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Starting Enhanced Sign Language Interpreter...');
    
    // Setup frontend functionality first
    setupFrontendListeners();
    
    // Initialize Three.js system
    init();
    
    console.log('✅ Frontend and Three.js integrated successfully!');
});

function init() {
    createScene();
    createLights();
    loadAllCharacters();
    animate();
    updateStatus('Loading characters...');
}

function createScene() {
    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB);

    // Camera
    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 1.5, 3);
    camera.lookAt(0, 1, 0);

    // Renderer - NOW PLACED IN threejs-container
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    // Clear any existing canvas and add to container
    const container = document.getElementById('threejs-container');
    const existingCanvas = container.querySelector('canvas');
    if (existingCanvas) {
        existingCanvas.remove();
    }
    container.appendChild(renderer.domElement);
    
    console.log('✅ Scene created');
}

function createLights() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 7);
    scene.add(directionalLight);
}

function loadAllCharacters() {
    console.log('📥 Loading all characters with their animations...');
    
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js';
    script.onload = function() {
        console.log('✅ GLTFLoader loaded');
        
        const loader = new THREE.GLTFLoader();
        
        // 🎯 FIXED: Use EXACT file paths from your working code (with spaces)
        loadCharacter(loader, 'idle', 'model/idle.glb');
        loadCharacter(loader, 'hello', 'model/animations/hello.glb');
        loadCharacter(loader, 'thank_you', 'model/animations/thankyou.glb');
        loadCharacter(loader, 'bye', 'model/animations/bye.glb');
        
        // 🎯 CRITICAL FIX: Use the exact file names with SPACES like your working code
        loadCharacter(loader, 'good_evening', 'model/animations/good evening.glb');
        loadCharacter(loader, 'good_afternoon', 'model/animations/good afternoon.glb');
        loadCharacter(loader, 'good_morning', 'model/animations/good morning.glb');
    };
    document.head.appendChild(script);
}

function loadCharacter(loader, characterName, filePath) {
    console.log(`📥 Loading ${characterName} from ${filePath}`);
    
    loader.load(filePath, function(gltf) {
        console.log(`✅ ${characterName} loaded successfully`);
        
        const character = {
            scene: gltf.scene,
            mixer: null,
            animations: gltf.animations || [],
            action: null
        };
        
        // Set up the character
        character.scene.scale.set(1, 1, 1);
        character.scene.position.set(0, 0, 0);
        character.scene.visible = false; // Hide initially
        
        // Create animation mixer for this character
        if (character.animations.length > 0) {
            character.mixer = new THREE.AnimationMixer(character.scene);
            
            // For idle character, immediately start playing idle animation
            if (characterName === 'idle') {
                const clip = character.animations[1] || character.animations[0];
                character.action = character.mixer.clipAction(clip);
                character.action.setLoop(THREE.LoopRepeat);
                console.log(`🔄 ${characterName}: Idle animation ready`);
            } else {
                // For other characters, just store the animation clip
                const clip = character.animations[0];
                character.action = character.mixer.clipAction(clip);
                character.action.setLoop(THREE.LoopOnce);
                character.action.clampWhenFinished = true;
                console.log(`🎬 ${characterName}: Animation ready to play`);
            }
        }
        
        // Store the character
        characters.set(characterName, character);
        scene.add(character.scene);
        
        console.log(`✅ ${characterName} setup complete`);
        
        // Show loading progress
        updateStatus(`Loaded: ${characterName.replace('_', ' ')}`);
        
        // 🎯 FIXED: Check against correct TOTAL_CHARACTERS (7)
        if (characters.size >= TOTAL_CHARACTERS) {
            setTimeout(() => {
                document.body.classList.add('loaded');
                // Show the idle character by default and START ITS ANIMATION
                showCharacter('idle');
                updateStatus('Ready! Type a word and click "Show Sign"');
                console.log('🎉 ALL CHARACTERS LOADED!', Array.from(characters.keys()));
            }, 1000);
        }
        
    }, 
    // Progress callback
    function(xhr) {
        console.log(`${characterName}: ${(xhr.loaded / xhr.total * 100).toFixed(1)}%`);
    },
    // Error callback
    function(error) {
        console.error(`❌ Failed to load ${characterName}:`, error);
        updateStatus(`Failed to load: ${characterName.replace('_', ' ')}`);
    });
}

function showCharacter(characterName) {
    console.log(`🎯 Showing character: ${characterName}`);
    
    // Hide all characters first
    characters.forEach((character, name) => {
        character.scene.visible = false;
        // Stop all animations when hiding characters
        if (character.mixer && character.action) {
            character.action.stop();
        }
    });
    
    // Show the requested character
    const character = characters.get(characterName);
    if (character) {
        character.scene.visible = true;
        currentCharacter = characterName;
        
        // ALWAYS PLAY THE CHARACTER'S ANIMATION WHEN SHOWING IT
        if (character.mixer && character.action) {
            console.log(`🎬 Playing ${characterName} animation`);
            
            character.mixer.stopAllAction(); // Stop any previous actions
            
            if (characterName === 'idle') {
                // For idle character, play in loop
                character.action.setLoop(THREE.LoopRepeat);
                character.action.play();
                console.log(`🔄 ${characterName}: Playing idle animation (looping)`);
                updateStatus('Ready - character in idle position');
            } else {
                // For other characters, play once
                character.action.setLoop(THREE.LoopOnce);
                character.action.clampWhenFinished = true;
                character.action.play();
                console.log(`🎬 ${characterName}: Playing sign animation (once)`);
                
                const displayName = characterName.replace('_', ' ');
                updateStatus(`Signing: "${displayName}"`);
                
                // Return to idle after animation completes
                const duration = character.action.getClip().duration * 1000;
                console.log(`⏰ Will return to idle in ${duration}ms`);
                
                setTimeout(() => {
                    if (currentCharacter === characterName) {
                        console.log('🔄 Animation finished, returning to idle');
                        showCharacter('idle');
                    }
                }, duration);
            }
        } else {
            console.warn(`⚠️ No animation found for ${characterName}`);
            updateStatus(`No animation found for ${characterName}`);
        }
    } else {
        console.error(`❌ Character "${characterName}" not found`);
        updateStatus(`Character "${characterName}" not found`);
    }
}

function animate() {
    requestAnimationFrame(animate);
    
    const delta = clock.getDelta();
    
    // Update all character animations
    characters.forEach((character) => {
        if (character.mixer) {
            character.mixer.update(delta);
        }
    });
    
    renderer.render(scene, camera);
}

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// 🎯 DEBUG FUNCTIONS (Keep for development)
window.showCharacters = function() {
    console.log('🔍 LOADED CHARACTERS:', Array.from(characters.keys()));
    characters.forEach((character, name) => {
        console.log(`   ${name}: ${character.animations.length} animations`);
        character.animations.forEach((clip, index) => {
            console.log(`      ${index}: "${clip.name}" (${clip.duration}s)`);
        });
    });
};

window.testCharacter = function(characterName) {
    console.log(`🧪 TESTING: ${characterName}`);
    showCharacter(characterName);
};

// 🎯 EMERGENCY: Force hide loading screen after 10 seconds
setTimeout(() => {
    if (!document.body.classList.contains('loaded')) {
        console.log('🆘 EMERGENCY: Forcing loading screen to hide');
        document.body.classList.add('loaded');
        if (characters.size > 0) {
            showCharacter('idle');
        }
        updateStatus('System ready (some features may be limited)');
    }
}, 10000);

console.log('✨ Enhanced Sign Language Interpreter Initialized');