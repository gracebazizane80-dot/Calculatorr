const result = document.querySelector("#result");
const history = document.querySelector("#history");
const keys = document.querySelector(".keys");

let expression = "";
let justCalculated = false;

function formatNumber(value) {
  if (!Number.isFinite(value)) return "Error";

  return Number.parseFloat(value.toPrecision(12)).toString();
}

function updateDisplay() {
  result.textContent = expression || "0";
}

function appendValue(value) {
  if (justCalculated) {
    expression = /[+\-*/]/.test(value) ? expression : "";
    justCalculated = false;
  }

  const operators = "+-*/";
  if (operators.includes(value)) {
    if (!expression && value !== "-") return;
    if (operators.includes(expression.at(-1))) {
      expression = expression.slice(0, -1) + value;
    } else {
      expression += value;
    }
  } else if (value === ".") {
    const currentNumber = expression.split(/[+\-*/]/).at(-1);
    if (!currentNumber.includes(".")) {
      expression += expression && !operators.includes(expression.at(-1)) ? value : `0${value}`;
    }
  } else {
    expression += value;
  }

  updateDisplay();
}

function calculate() {
  if (!expression) return;

  const safeExpression = expression.replace(/×/g, "*").replace(/÷/g, "/");
  if (!/^[0-9+\-*/.() ]+$/.test(safeExpression)) return;

  try {
    const value = Function(`"use strict"; return (${safeExpression})`)();
    const formatted = formatNumber(value);
    history.textContent = `${expression} =`;
    expression = formatted === "Error" ? "" : formatted;
    result.textContent = formatted;
    justCalculated = true;
  } catch {
    history.textContent = `${expression} =`;
    result.textContent = "Error";
    expression = "";
    justCalculated = true;
  }
}

function clearCalculator() {
  expression = "";
  history.textContent = "";
  justCalculated = false;
  updateDisplay();
}

function deleteLast() {
  if (justCalculated) {
    clearCalculator();
    return;
  }
  expression = expression.slice(0, -1);
  updateDisplay();
}

function applyPercent() {
  if (!expression) return;

  try {
    const value = Function(`"use strict"; return (${expression})`)();
    expression = formatNumber(value / 100);
    updateDisplay();
  } catch {
    result.textContent = "Error";
  }
}

keys.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.value) appendValue(button.dataset.value);

  switch (button.dataset.action) {
    case "clear":
      clearCalculator();
      break;
    case "delete":
      deleteLast();
      break;
    case "percent":
      applyPercent();
      break;
    case "equals":
      calculate();
      break;
  }
});

document.addEventListener("keydown", (event) => {
  if (/^[0-9.]$/.test(event.key)) appendValue(event.key);
  if (["+", "-", "*", "/"].includes(event.key)) appendValue(event.key);
  if (event.key === "Enter" || event.key === "=") calculate();
  if (event.key === "Backspace") deleteLast();
  if (event.key === "Escape") clearCalculator();
  if (event.key === "%") applyPercent();
});
