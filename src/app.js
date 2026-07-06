import { Calculator } from './calculator.js';
import { ScientificPanel } from './scientific-panel.js';
import { setupUI } from './ui.js';

function setupThemePresets() {
    const themeButtons = Array.from(document.querySelectorAll('[data-theme]'));
    const storageKey = 'neocalcTheme';
    const defaultTheme = 'cyan';

    if (themeButtons.length === 0) {
        return;
    }

    const applyTheme = (themeName) => {
        document.body.dataset.theme = themeName;

        themeButtons.forEach((button) => {
            button.classList.toggle('active', button.dataset.theme === themeName);
        });
    };

    const savedTheme = window.localStorage.getItem(storageKey) || defaultTheme;
    applyTheme(savedTheme);

    themeButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const selectedTheme = button.dataset.theme || defaultTheme;
            window.localStorage.setItem(storageKey, selectedTheme);
            applyTheme(selectedTheme);
        });
    });
}

function setupBackgroundMusic() {
    const playerFrame = document.getElementById('yt-music-embed');
    const muteToggle = document.getElementById('mute-toggle');
    const muteIcon = document.getElementById('mute-icon');
    const chip = document.getElementById('music-chip');
    const videoId = 'grPrKbo9Zqc';
    const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=0&loop=1&playlist=${videoId}&enablejsapi=1`;

    if (!playerFrame || !muteToggle || !muteIcon || !chip) {
        return;
    }

    let hasLoadedPlayer = false;
    let isPlaying = false;

    const postPlayerCommand = (func) => {
        playerFrame.contentWindow?.postMessage(
            JSON.stringify({ event: 'command', func, args: [] }),
            'https://www.youtube.com'
        );
    };

    const setUiPlaying = () => {
        isPlaying = true;
        chip.classList.add('visible');
        muteIcon.textContent = '\u23F8';
        muteToggle.dataset.state = 'playing';
        muteToggle.setAttribute('aria-label', 'Pause music');
        muteToggle.setAttribute('title', 'Pause music');
    };

    const setUiPaused = () => {
        isPlaying = false;
        chip.classList.remove('visible');
        muteIcon.textContent = '\u25B6';
        muteToggle.dataset.state = 'paused';
        muteToggle.setAttribute('aria-label', 'Play music');
        muteToggle.setAttribute('title', 'Play music');
    };

    const startFromBeginningOnce = () => {
        if (!hasLoadedPlayer) {
            hasLoadedPlayer = true;
            playerFrame.src = embedUrl;
            // Wait briefly for the iframe player to initialize, then play.
            window.setTimeout(() => {
                postPlayerCommand('playVideo');
            }, 900);
            setUiPlaying();
            return;
        }

        postPlayerCommand('playVideo');
        setUiPlaying();
    };

    muteToggle.addEventListener('click', () => {
        if (isPlaying) {
            postPlayerCommand('pauseVideo');
            setUiPaused();
            return;
        }

        startFromBeginningOnce();
    });

    setUiPaused();
}

const calculator = new Calculator();
const scientificPanel = new ScientificPanel(
    document.getElementById('scientific-panel'),
    document.getElementById('toggle-scientific'),
    document.getElementById('toggle-angle')
);

setupUI(calculator, scientificPanel);
setupBackgroundMusic();
setupThemePresets();