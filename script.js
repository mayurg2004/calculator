class Calculator {
    constructor(historyElement, currentElement) {
        this.historyElement = historyElement;
        this.currentElement = currentElement;
        this.clear();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.updateDisplay();
    }

    delete() {
        if (this.currentOperand === 'Error') {
            this.clear();
            return;
        }
        if (this.currentOperand.length === 1 || (this.currentOperand.length === 2 && this.currentOperand.startsWith('-'))) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.toString().slice(0, -1);
        }
    }

    appendNumber(number) {
        if (this.currentOperand === 'Error') this.clear();
        if (number === '.' && this.currentOperand.includes('.')) return;
        
        // Limit digit length for layout
        if (this.currentOperand.replace(/[^0-9]/g, '').length >= 15) return;

        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === 'Error') return;
        if (this.currentOperand === '' && operation === '-') {
            this.currentOperand = '-';
            return;
        }
        if (this.currentOperand === '' || this.currentOperand === '-') return;
        
        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        
        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '*':
                computation = prev * current;
                break;
            case '/':
                if (current === 0) {
                    this.currentOperand = 'Error';
                    this.previousOperand = '';
                    this.operation = undefined;
                    return;
                }
                computation = prev / current;
                break;
            case '%':
                computation = prev % current;
                break;
            default:
                return;
        }

        // Handle floating point precision issues
        computation = Math.round(computation * 10000000000) / 10000000000;
        
        this.currentOperand = computation.toString();
        this.operation = undefined;
        this.previousOperand = '';
    }

    getDisplayNumber(number) {
        if (number === 'Error') return number;
        if (number === '') return '';
        if (number === '-') return '-';

        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        
        let integerDisplay;
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
        }
        
        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }

    updateDisplay() {
        this.currentElement.innerText = this.getDisplayNumber(this.currentOperand) || '0';
        if (this.operation != null) {
            let opSymbol = this.operation;
            if (opSymbol === '*') opSymbol = '×';
            if (opSymbol === '/') opSymbol = '÷';
            
            this.historyElement.innerText = `${this.getDisplayNumber(this.previousOperand)} ${opSymbol}`;
        } else {
            this.historyElement.innerText = '';
        }
        
        // Add scroll to end if text gets too long
        this.currentElement.scrollLeft = this.currentElement.scrollWidth;
    }
}

const historyElement = document.getElementById('history');
const currentElement = document.getElementById('current');
const buttons = document.querySelectorAll('.btn');

const calculator = new Calculator(historyElement, currentElement);

buttons.forEach(button => {
    button.addEventListener('click', () => {
        // Add subtle vibration on mobile if supported
        if (navigator.vibrate) {
            navigator.vibrate(10);
        }

        if (button.classList.contains('number')) {
            calculator.appendNumber(button.dataset.value);
            calculator.updateDisplay();
        } else if (button.classList.contains('operator')) {
            calculator.chooseOperation(button.dataset.value);
            calculator.updateDisplay();
        } else if (button.classList.contains('clear')) {
            calculator.clear();
        } else if (button.classList.contains('delete')) {
            calculator.delete();
            calculator.updateDisplay();
        } else if (button.classList.contains('equals')) {
            calculator.compute();
            calculator.updateDisplay();
        }
    });
});

// Keyboard support
document.addEventListener('keydown', e => {
    const keyMap = {
        'Escape': '.clear',
        'Backspace': '.delete',
        'Enter': '.equals',
        '=': '.equals',
        '+': '[data-value="+"]',
        '-': '[data-value="-"]',
        '*': '[data-value="*"]',
        '/': '[data-value="/"]',
        '%': '[data-value="%"]',
        '.': '[data-value="."]'
    };

    let btnSelector = null;

    if (e.key >= '0' && e.key <= '9') {
        btnSelector = `[data-value="${e.key}"]`;
        calculator.appendNumber(e.key);
        calculator.updateDisplay();
    } else if (keyMap[e.key]) {
        btnSelector = keyMap[e.key];
        if (e.key === 'Enter' || e.key === '=') {
            e.preventDefault();
            calculator.compute();
            calculator.updateDisplay();
        } else if (e.key === 'Backspace') {
            calculator.delete();
            calculator.updateDisplay();
        } else if (e.key === 'Escape') {
            calculator.clear();
        } else {
            calculator.chooseOperation(e.key);
            calculator.updateDisplay();
        }
    }

    // Add visual feedback to keys on keyboard press
    if (btnSelector) {
        const btn = document.querySelector(btnSelector);
        if (btn) {
            btn.classList.add('active-keyboard');
            btn.style.transform = 'translateY(1px) scale(0.95)';
            btn.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
            
            setTimeout(() => {
                btn.classList.remove('active-keyboard');
                btn.style.transform = '';
                btn.style.boxShadow = '';
            }, 100);
        }
    }
});
