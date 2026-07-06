# Neon Calculator App

## Overview
The Neon Calculator App is a web-based calculator with a futuristic neon style, realistic calculator layout, and responsive behavior for desktop and mobile. It includes a collapsible scientific panel so users can switch between basic and advanced operations without cluttering the primary keypad.

## Project Structure
```
neon-calculator-app
├── public
│   └── index.html          # Main HTML document for the application
├── src
│   ├── app.js               # App bootstrap and module wiring
│   ├── calculator.js        # Core calculator engine and scientific math logic
│   ├── scientific-panel.js  # Collapsible panel + angle mode controller
│   ├── ui.js                # DOM event handling and display updates
│   └── styles.css           # Neon responsive design and animations
├── package.json            # Configuration file for npm
└── README.md               # Documentation for the project
```

## Features
- **Basic Arithmetic Operations**: Perform addition, subtraction, multiplication, and division.
- **Scientific Operations**: `sin`, `cos`, `tan`, `log`, `ln`, `sqrt`, `x²`, `1/x`, `x!`, constants `pi` and `e`, plus `x^y`.
- **Angle Modes**: Toggle between `DEG` and `RAD` for trigonometric functions.
- **Responsive Design**: The application is designed to work on various screen sizes.
- **Futuristic Neon Aesthetic**: A visually appealing interface that enhances user experience.
- **Interactive UX**: Keyboard support, animated collapsible panel, and visual error states.

## Technologies Used
- **HTML5** for semantic calculator layout.
- **CSS3** with custom properties, gradients, grid layout, and responsive media queries.
- **Vanilla JavaScript (ES Modules)** for modular architecture and app logic.

## Installation
1. Clone the repository:
   ```
   git clone https://github.com/yourusername/neon-calculator-app.git
   ```
2. Navigate to the project directory:
   ```
   cd neon-calculator-app
   ```
3. Install the dependencies:
   ```
   npm install
   ```

## Run the App
Because this project uses browser-native ES modules, run it with any static file server.

Option 1 (Python):
```
python3 -m http.server 8080
```
Then open:
```
http://localhost:8080/public/
```

Option 2 (VS Code Live Server):
- Right-click `public/index.html`
- Choose **Open with Live Server**

## Usage
- Click calculator keys or use keyboard input.
- Press `Escape` for all clear and `Backspace` for delete.
- Expand/collapse the scientific panel using the **Scientific** button.
- Toggle trig angle mode with **DEG/RAD**.

## Contributing
Contributions are welcome! Please open an issue or submit a pull request for any enhancements or bug fixes.

## License
This project is licensed under the MIT License. See the LICENSE file for more details.

## Acknowledgments
- Inspired by modern calculator designs and user interface trends.
- Thanks to the open-source community for their invaluable resources and libraries.