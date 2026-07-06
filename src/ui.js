export function setupUI(calculator, scientificPanel) {
    const keypad = document.getElementById("keypad");
    const memoryRow = document.getElementById("memory-row");
    const scientificGrid = document.querySelector(".scientific-grid");
    const displayValue = document.getElementById("display-value");
    const displayHistory = document.getElementById("display-history");
    const angleIndicator = document.getElementById("angle-indicator");
    const expressionHistoryList = document.getElementById("expression-history-list");
    const historyClearButton = document.getElementById("history-clear-btn");
    const toggleScientific = document.getElementById("toggle-scientific");
    const toggleAngle = document.getElementById("toggle-angle");
    const errorPopup = document.getElementById("error-popup");
    const errorPopupMessage = document.getElementById("error-popup-message");

    let popupTimer = null;
    let lastErrorShown = "";

    function showErrorPopup(message) {
        if (!errorPopup || !errorPopupMessage) {
            return;
        }

        errorPopupMessage.textContent = message;
        errorPopup.classList.add("visible");

        if (popupTimer) {
            clearTimeout(popupTimer);
        }

        popupTimer = setTimeout(() => {
            errorPopup.classList.remove("visible");
        }, 2200);
    }

    function render() {
        const snapshot = calculator.getSnapshot();
        displayValue.textContent = snapshot.value;
        displayHistory.textContent = snapshot.history;
        angleIndicator.textContent = scientificPanel.getAngleMode().toUpperCase();
        displayValue.classList.toggle("error", snapshot.isError);

        renderExpressionHistory(snapshot.expressionHistory);

        if (snapshot.hasMemory) {
            angleIndicator.classList.add("has-memory");
        } else {
            angleIndicator.classList.remove("has-memory");
        }

        if (snapshot.isError) {
            if (snapshot.history !== lastErrorShown) {
                lastErrorShown = snapshot.history;

                if (snapshot.history === "Cannot divide by zero") {
                    showErrorPopup("How dare you divide by 0 >:(");
                } else if (
                    snapshot.history === "tan(90\u00b0) undefined" ||
                    snapshot.history === "log(x) requires x > 0" ||
                    snapshot.history === "sqrt(x) requires x >= 0"
                ) {
                    showErrorPopup(snapshot.history);
                }
            }
        } else {
            lastErrorShown = "";
        }
    }

    function renderExpressionHistory(historyItems) {
        if (!expressionHistoryList) {
            return;
        }

        expressionHistoryList.innerHTML = "";

        if (!historyItems || historyItems.length === 0) {
            const placeholder = document.createElement("li");
            placeholder.className = "history-empty";
            placeholder.textContent = "No expressions yet";
            expressionHistoryList.appendChild(placeholder);
            return;
        }

        historyItems.forEach((item, index) => {
            const entry = document.createElement("li");
            entry.className = "history-item";

            const button = document.createElement("button");
            button.type = "button";
            button.className = "history-entry-btn";
            button.dataset.index = String(index);
            button.textContent = `${item.expression} = ${item.result}`;

            entry.appendChild(button);
            expressionHistoryList.appendChild(entry);
        });
    }

    function executeAction(action, value) {
        switch (action) {
            case "clear":
                calculator.clearAll();
                if (errorPopup) {
                    errorPopup.classList.remove("visible");
                }
                break;
            case "delete":
                calculator.deleteLast();
                break;
            case "percent":
                calculator.percentage();
                break;
            case "decimal":
                calculator.inputDecimal();
                break;
            case "toggle-sign":
                calculator.toggleSign();
                break;
            case "operator":
                calculator.setOperator(value);
                break;
            case "equals":
                calculator.compute();
                break;
            case "memory-clear":
                calculator.memoryClear();
                break;
            case "memory-recall":
                calculator.memoryRecall();
                break;
            case "memory-store":
                calculator.memoryStore();
                break;
            case "memory-add":
                calculator.memoryAdd();
                break;
            case "memory-subtract":
                calculator.memorySubtract();
                break;
            case "history-clear":
                calculator.clearExpressionHistory();
                break;
            default:
                break;
        }
        render();
    }

    function addTapFeedback(target) {
        const button = target?.closest?.(".key");
        if (!button) {
            return;
        }

        button.classList.remove("tap-feedback");
        void button.offsetWidth;
        button.classList.add("tap-feedback");
    }

    keypad.addEventListener("click", (event) => {
        addTapFeedback(event.target);

        const button = event.target.closest("button");
        if (!button) {
            return;
        }

        if (button.dataset.digit) {
            calculator.inputDigit(button.dataset.digit);
            render();
            return;
        }

        executeAction(button.dataset.action, button.dataset.value);
    });

    memoryRow.addEventListener("click", (event) => {
        addTapFeedback(event.target);

        const button = event.target.closest("button[data-action]");
        if (!button) {
            return;
        }

        executeAction(button.dataset.action);
    });

    scientificGrid.addEventListener("click", (event) => {
        addTapFeedback(event.target);

        const button = event.target.closest("button[data-scientific]");
        if (!button) {
            return;
        }

        calculator.queueScientific(button.dataset.scientific, scientificPanel.getAngleMode());
        render();
    });

    expressionHistoryList.addEventListener("click", (event) => {
        const button = event.target.closest("button[data-index]");
        if (!button) {
            return;
        }

        calculator.loadHistoryEntry(Number.parseInt(button.dataset.index, 10));
        render();
    });

    historyClearButton.addEventListener("click", () => {
        executeAction("history-clear");
    });

    toggleScientific.addEventListener("click", () => {
        scientificPanel.togglePanel();
    });

    toggleAngle.addEventListener("click", () => {
        scientificPanel.toggleAngleMode();
        render();
    });

    window.addEventListener("keydown", (event) => {
        const { key } = event;
        const normalizedKey = key.toLowerCase();

        if (event.ctrlKey || event.metaKey || event.altKey) {
            return;
        }

        if (/^[0-9]$/.test(key)) {
            calculator.inputDigit(key);
            render();
            return;
        }

        if (["+", "-", "*", "/"].includes(key)) {
            executeAction("operator", key);
            return;
        }

        if (key === "Enter" || key === "=") {
            executeAction("equals");
            return;
        }

        if (key === ".") {
            executeAction("decimal");
            return;
        }

        if (key === "Backspace") {
            executeAction("delete");
            return;
        }

        if (key === "Escape") {
            executeAction("clear");
            return;
        }

        const scientificShortcutMap = {
            s: "sin",
            c: "cos",
            t: "tan",
            l: "log"
        };

        if (scientificShortcutMap[normalizedKey]) {
            calculator.queueScientific(scientificShortcutMap[normalizedKey], scientificPanel.getAngleMode());
            render();
        }
    });

    render();
}