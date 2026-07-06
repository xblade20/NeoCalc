const MAX_DECIMALS = 12;
const MAX_HISTORY_ITEMS = 10;

function roundValue(value, decimals = MAX_DECIMALS) {
	const factor = 10 ** decimals;
	return Math.round((value + Number.EPSILON) * factor) / factor;
}

function formatValue(value) {
	if (!Number.isFinite(value)) {
		return "Error";
	}

	const rounded = roundValue(value);
	const asString = rounded.toString();

	if (asString.length <= 14) {
		return asString;
	}

	return rounded.toExponential(6);
}

export class Calculator {
	constructor() {
		this.memoryValue = 0;
		this.expressionHistory = [];
		this.clearAll();
	}

	clearAll() {
		this.displayValue = "0";
		this.history = "Ready";
		this.storedValue = null;
		this.pendingOperator = null;
		this.pendingScientificOperation = null;
		this.pendingScientificAngleMode = "deg";
		this.waitingForNextValue = false;
		this.error = false;
	}

	deleteLast() {
		if (this.error || this.waitingForNextValue) {
			return;
		}

		if (this.displayValue.length === 1 || (this.displayValue.length === 2 && this.displayValue.startsWith("-"))) {
			this.displayValue = "0";
			return;
		}

		this.displayValue = this.displayValue.slice(0, -1);
	}

	inputDigit(digit) {
		if (this.error) {
			this.clearAll();
		}

		if (this.waitingForNextValue) {
			this.displayValue = digit;
			this.waitingForNextValue = false;
			return;
		}

		this.displayValue = this.displayValue === "0" ? digit : `${this.displayValue}${digit}`;
	}

	inputDecimal() {
		if (this.error) {
			this.clearAll();
		}

		if (this.waitingForNextValue) {
			this.displayValue = "0.";
			this.waitingForNextValue = false;
			return;
		}

		if (!this.displayValue.includes(".")) {
			this.displayValue = `${this.displayValue}.`;
		}
	}

	toggleSign() {
		if (this.error) {
			return;
		}

		if (this.displayValue !== "0") {
			this.displayValue = this.displayValue.startsWith("-")
				? this.displayValue.slice(1)
				: `-${this.displayValue}`;
		}
	}

	percentage() {
		if (this.error) {
			return;
		}

		this.pendingScientificOperation = null;

		const value = this.getDisplayNumber() / 100;
		this.displayValue = formatValue(value);
		this.history = `${this.displayValue} %`;
	}

	setOperator(operator) {
		if (this.error) {
			return;
		}

		if (this.pendingScientificOperation) {
			this.resolvePendingScientific();
			if (this.error) {
				return;
			}
		}

		const currentValue = this.getDisplayNumber();

		if (this.pendingOperator && !this.waitingForNextValue) {
			this.compute();
		} else {
			this.storedValue = currentValue;
		}

		this.pendingOperator = operator;
		this.waitingForNextValue = true;
		this.history = `${formatValue(this.storedValue)} ${operator}`;
	}

	compute() {
		if (this.error) {
			return;
		}

		if (this.pendingScientificOperation) {
			this.resolvePendingScientific(true);
			return;
		}

		if (!this.pendingOperator || this.storedValue === null) {
			return;
		}

		const currentValue = this.getDisplayNumber();
		let result;

		switch (this.pendingOperator) {
			case "+":
				result = this.storedValue + currentValue;
				break;
			case "-":
				result = this.storedValue - currentValue;
				break;
			case "*":
				result = this.storedValue * currentValue;
				break;
			case "/":
				if (currentValue === 0) {
					this.raiseError("Cannot divide by zero");
					return;
				}
				result = this.storedValue / currentValue;
				break;
			case "^":
				result = this.storedValue ** currentValue;
				break;
			default:
				return;
		}

		const expression = `${formatValue(this.storedValue)} ${this.pendingOperator} ${formatValue(currentValue)}`;

		this.displayValue = formatValue(result);
		this.history = `${expression} =`;
		this.pushExpressionHistory(expression, this.displayValue);
		this.storedValue = result;
		this.pendingOperator = null;
		this.waitingForNextValue = true;
	}

	queueScientific(operation, angleMode = "deg") {
		if (this.error) {
			return;
		}

		if (operation === "power") {
			this.setOperator("^");
			return;
		}

		if (operation === "pi" || operation === "e") {
			this.applyScientific(operation, angleMode, true);
			return;
		}

		this.pendingScientificOperation = operation;
		this.pendingScientificAngleMode = angleMode;
		this.waitingForNextValue = true;
		this.displayValue = "0";
		this.history = `${operation}(...)`;
	}

	resolvePendingScientific(fromEquals = false) {
		if (!this.pendingScientificOperation) {
			return;
		}

		const operation = this.pendingScientificOperation;
		const angleMode = this.pendingScientificAngleMode;
		this.pendingScientificOperation = null;
		this.pendingScientificAngleMode = "deg";

		this.applyScientific(operation, angleMode, false, fromEquals);
	}

	applyScientific(operation, angleMode = "deg", fromQueue = false, appendEquals = false) {
		if (this.error) {
			return;
		}

		this.pendingScientificOperation = null;

		const value = this.getDisplayNumber();
		const toRadians = (degrees) => (degrees * Math.PI) / 180;
		const useRadians = angleMode === "rad";
		let result;

		switch (operation) {
			case "sin":
				result = Math.sin(useRadians ? value : toRadians(value));
				break;
			case "cos":
				result = Math.cos(useRadians ? value : toRadians(value));
				break;
			case "tan":
				if (!useRadians) {
					const normalized = ((value % 180) + 180) % 180;
					if (Math.abs(normalized - 90) < 1e-10) {
						this.raiseError("tan(90\u00b0) undefined");
						return;
					}
				}
				result = Math.tan(useRadians ? value : toRadians(value));
				break;
			case "log":
				if (value <= 0) {
					this.raiseError("log(x) requires x > 0");
					return;
				}
				result = Math.log10(value);
				break;
			case "ln":
				if (value <= 0) {
					this.raiseError("ln input must be > 0");
					return;
				}
				result = Math.log(value);
				break;
			case "sqrt":
				if (value < 0) {
					this.raiseError("sqrt(x) requires x >= 0");
					return;
				}
				result = Math.sqrt(value);
				break;
			case "square":
				result = value ** 2;
				break;
			case "reciprocal":
				if (value === 0) {
					this.raiseError("Cannot divide by zero");
					return;
				}
				result = 1 / value;
				break;
			case "factorial":
				if (value < 0 || !Number.isInteger(value) || value > 170) {
					this.raiseError("x! requires integer 0-170");
					return;
				}
				result = 1;
				for (let i = 2; i <= value; i += 1) {
					result *= i;
				}
				break;
			case "pi":
				result = Math.PI;
				break;
			case "e":
				result = Math.E;
				break;
			default:
				return;
		}

		this.displayValue = formatValue(result);
		this.history = `${operation}(${formatValue(value)})${appendEquals ? " =" : ""}`;
		if (fromQueue && (operation === "pi" || operation === "e")) {
			this.history = `${operation}`;
		}
		if (appendEquals) {
			const expression = `${operation}(${formatValue(value)})`;
			this.pushExpressionHistory(expression, this.displayValue);
		}
		this.waitingForNextValue = true;
	}

	memoryClear() {
		this.memoryValue = 0;
	}

	memoryRecall() {
		this.displayValue = formatValue(this.memoryValue);
		this.history = "MR";
		this.waitingForNextValue = true;
		this.error = false;
	}

	memoryStore() {
		if (this.error) {
			return;
		}
		this.memoryValue = this.getDisplayNumber();
		this.history = "MS";
	}

	memoryAdd() {
		if (this.error) {
			return;
		}
		this.memoryValue += this.getDisplayNumber();
		this.history = "M+";
	}

	memorySubtract() {
		if (this.error) {
			return;
		}
		this.memoryValue -= this.getDisplayNumber();
		this.history = "M-";
	}

	loadHistoryEntry(index) {
		const entry = this.expressionHistory[index];
		if (!entry) {
			return;
		}

		this.displayValue = entry.result;
		this.history = `${entry.expression} =`;
		this.error = false;
		this.waitingForNextValue = true;
	}

	pushExpressionHistory(expression, result) {
		this.expressionHistory.unshift({ expression, result });
		if (this.expressionHistory.length > MAX_HISTORY_ITEMS) {
			this.expressionHistory.length = MAX_HISTORY_ITEMS;
		}
	}

	clearExpressionHistory() {
		this.expressionHistory = [];
		this.history = "History cleared";
	}

	getDisplayNumber() {
		return Number.parseFloat(this.displayValue);
	}

	raiseError(message) {
		this.displayValue = "Error";
		this.history = message;
		this.error = true;
		this.pendingOperator = null;
		this.storedValue = null;
		this.waitingForNextValue = true;
	}

	getSnapshot() {
		return {
			value: this.displayValue,
			history: this.history,
			isError: this.error,
			expressionHistory: [...this.expressionHistory],
			hasMemory: this.memoryValue !== 0
		};
	}
}

export { formatValue };
