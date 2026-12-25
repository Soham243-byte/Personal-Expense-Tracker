const STORAGE_KEY = "spendwise_expenses_v1";
const form = document.getElementById("expenseForm");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const list = document.getElementById("expenseList");
const filter = document.getElementById("filterCategory");
const message = document.getElementById("formMessage");

let expenses = loadExpenses();
const today = new Date();
dateInput.value = today.toISOString().slice(0, 10);
document.getElementById("today").textContent = today.toLocaleDateString("en-IN", {
  day: "numeric", month: "short", year: "numeric"
});

function loadExpenses() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}
function saveExpenses() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}
function money(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 2
  }).format(value);
}
function render() {
  const monthKey = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0");
  const total = expenses.reduce((sum, item) => sum + item.amount, 0);
  const monthTotal = expenses.filter(item => item.date.startsWith(monthKey))
    .reduce((sum, item) => sum + item.amount, 0);

  document.getElementById("totalAmount").textContent = money(total);
  document.getElementById("monthAmount").textContent = money(monthTotal);
  document.getElementById("transactionCount").textContent = expenses.length;

  const selected = filter.value;
  const visible = expenses
    .filter(item => selected === "All" || item.category === selected)
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);

  document.getElementById("visibleCount").textContent =
    `${visible.length} ${visible.length === 1 ? "entry" : "entries"}`;

  if (!visible.length) {
    list.innerHTML = `<div class="empty-state">${expenses.length ? "No entries in this category." : "No expenses yet. Add your first entry."}</div>`;
    return;
  }

  list.innerHTML = "";
  visible.forEach(item => {
    const row = document.createElement("article");
    row.className = "expense-item";

    const icon = document.createElement("div");
    icon.className = "expense-icon";
    icon.textContent = item.category.slice(0, 1).toUpperCase();

    const info = document.createElement("div");
    info.className = "expense-info";
    const name = document.createElement("strong");
    name.textContent = item.title;
    const meta = document.createElement("small");
    meta.textContent = `${item.category} · ${new Date(item.date + "T00:00:00").toLocaleDateString("en-IN", {day:"numeric", month:"short", year:"numeric"})}`;
    info.append(name, meta);

    const right = document.createElement("div");
    right.className = "expense-right";
    const amount = document.createElement("strong");
    amount.textContent = money(item.amount);
    const remove = document.createElement("button");
    remove.className = "delete-btn";
    remove.type = "button";
    remove.textContent = "Delete";
    remove.setAttribute("aria-label", `Delete ${item.title}`);
    remove.addEventListener("click", () => {
      expenses = expenses.filter(expense => expense.id !== item.id);
      saveExpenses();
      render();
    });
    right.append(amount, remove);
    row.append(icon, info, right);
    list.append(row);
  });
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const title = titleInput.value.trim();
  const amount = Number(amountInput.value);
  const date = dateInput.value;

  if (!title || !Number.isFinite(amount) || amount <= 0 || !date) {
    message.textContent = "Enter a valid name, amount and date.";
    return;
  }

  expenses.push({
    id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random())),
    title, amount, category: categoryInput.value, date, createdAt: Date.now()
  });
  saveExpenses();
  form.reset();
  dateInput.value = today.toISOString().slice(0, 10);
  message.textContent = "Expense added successfully.";
  render();
});

filter.addEventListener("change", render);
document.getElementById("clearAll").addEventListener("click", () => {
  if (!expenses.length) return;
  if (confirm("Delete all saved expenses? This cannot be undone.")) {
    expenses = [];
    saveExpenses();
    render();
  }
});

render();
