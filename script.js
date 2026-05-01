// Calculator State
let currentInput = '0';
let previousInput = '';
let operator = '';
let isNewInput = false;
let lastPerPerson = 0;

// DOM Elements
const displayValue = document.getElementById('display-value');
const displayCalc = document.getElementById('display-calc');
const peopleCountEl = document.getElementById('people-count');
const tipInput = document.getElementById('tip-amount');
const finalTotalEl = document.getElementById('final-total');
const perPersonEl = document.getElementById('per-person');

let peopleCount = 2;

// Calculator Functions
function updateDisplay() {
    const formatNumber = (numStr) => {
        if (!numStr) return '';
        const parts = numStr.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        return parts.join('.');
    };

    displayValue.textContent = '฿ ' + formatNumber(currentInput);

    if (previousInput && operator) {
        const opSymbol = operator === '*' ? '×' : operator === '/' ? '÷' : operator;
        displayCalc.textContent = `${formatNumber(previousInput)} ${opSymbol}`;
    } else {
        displayCalc.textContent = '';
    }

    calculateResult();
}

function inputKey(key) {
    if (/[0-9.]/.test(key)) {
        if (isNewInput) {
            currentInput = '';
            isNewInput = false;
        }
        if (key === '.' && currentInput.includes('.')) return;
        if (currentInput === '0' && key !== '.') {
            currentInput = key;
        } else {
            currentInput += key;
        }
    } else if (['+', '-', '*', '/'].includes(key)) {
        if (operator && !isNewInput) {
            calculateMath();
        } else {
            previousInput = currentInput;
        }
        operator = key;
        isNewInput = true;
    } else if (key === '=') {
        if (operator) {
            calculateMath();
            operator = '';
            isNewInput = true;
        }
    } else if (key === 'AC') {
        currentInput = '0';
        previousInput = '';
        operator = '';
        isNewInput = false;
        tipInput.value = '';
        peopleCount = 2;
        peopleCountEl.textContent = peopleCount;
    } else if (key === 'C') {
        if (isNewInput && operator) {
            operator = '';
            currentInput = previousInput;
            previousInput = '';
            isNewInput = false;
        } else if (currentInput.length > 1) {
            currentInput = currentInput.slice(0, -1);
        } else {
            currentInput = '0';
        }
    }
    updateDisplay();
}

function calculateMath() {
    const prev = parseFloat(previousInput);
    const current = parseFloat(currentInput);
    if (isNaN(prev) || isNaN(current)) return;

    let result = 0;
    switch (operator) {
        case '+': result = prev + current; break;
        case '-': result = prev - current; break;
        case '*': result = prev * current; break;
        case '/': result = current === 0 ? 0 : prev / current; break;
    }
    currentInput = Math.round(result * 100) / 100 + '';
    previousInput = currentInput;
}

// Bill Split Logic
function updatePeople(change) {
    peopleCount += change;
    if (peopleCount < 1) peopleCount = 1;
    peopleCountEl.textContent = peopleCount;
    calculateResult();
}

function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const current = progress * (end - start) + start;
        obj.textContent = current.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

function calculateResult() {
    const baseBill = parseFloat(currentInput) || 0;
    const tip = parseFloat(tipInput.value) || 0;
    const finalTotal = baseBill + tip;
    const perPerson = finalTotal / peopleCount;

    finalTotalEl.textContent = finalTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    
    if (Math.abs(perPerson - lastPerPerson) > 0.01) {
        animateValue(perPersonEl, lastPerPerson, perPerson, 300);
        lastPerPerson = perPerson;
    } else {
        perPersonEl.textContent = perPerson.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        lastPerPerson = perPerson;
    }
}

function roundAmount(type) {
    const baseBill = parseFloat(currentInput) || 0;
    if (baseBill === 0) return;

    let currentTotalWithoutTip = baseBill;
    let currentTip = parseFloat(tipInput.value) || 0;
    let currentTotal = currentTotalWithoutTip + currentTip;
    let perPerson = currentTotal / peopleCount;
    let newPerPerson = perPerson;

    if (type === 'up') {
        newPerPerson = Math.ceil(perPerson);
    } else if (type === 'ten') {
        newPerPerson = Math.ceil(perPerson / 10) * 10;
    } else if (type === 'hundred') {
        newPerPerson = Math.ceil(perPerson / 100) * 100;
    }

    let newTotal = newPerPerson * peopleCount;
    let newTip = newTotal - currentTotalWithoutTip;

    tipInput.value = newTip > 0 ? Math.round(newTip * 100) / 100 : 0;
    calculateResult();
}

function copyResult() {
    const baseBill = parseFloat(currentInput) || 0;
    if (baseBill === 0) return;

    const text = `หารดิ | ShareBill\n\nยอดรวมทั้งหมด: ${finalTotalEl.textContent} บาท\nจำนวน ${peopleCount} คน\n\nจ่ายคนละ: ${perPersonEl.textContent} บาท`;

    navigator.clipboard.writeText(text).then(() => {
        // Success silently or with custom UI if needed
    }).catch(err => {
        console.error('Copy failed', err);
    });
}

function shareResult() {
    const baseBill = parseFloat(currentInput) || 0;
    if (baseBill === 0) return;

    const text = `หารดิ | ShareBill\n\nยอดรวมทั้งหมด: ${finalTotalEl.textContent} บาท\nจำนวน ${peopleCount} คน\n\nจ่ายคนละ: ${perPersonEl.textContent} บาท`;

    if (navigator.share) {
        navigator.share({
            title: 'หารดิ | ShareBill',
            text: text,
        }).catch(err => console.error('Error sharing', err));
    } else {
        copyResult();
    }
}

updateDisplay();
