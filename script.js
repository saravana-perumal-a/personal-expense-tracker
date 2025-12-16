const form = document.getElementById('expense-form');
const amountInput = document.getElementById('amount');
const categoryInput = document.getElementById('category');
const transactionList = document.getElementById('transaction-list');
const balanceEl = document.getElementById('balance');
const incomeEl = document.getElementById('income');
const expenseEl = document.getElementById('expense');

let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let chart;

form.addEventListener('submit', addTransaction);

displayTransactions();
updateSummary();
updateChart();

function addTransaction(e) {
    e.preventDefault();

    const amount = +amountInput.value;
    const category = categoryInput.value;
    const type = document.querySelector('input[name="type"]:checked').value;

    const transaction = {
        id: Date.now(),
        amount,
        category,
        type
    };

    transactions.push(transaction);
    saveToLocalStorage();

    displayTransactions();
    updateSummary();
    updateChart();

    amountInput.value = '';
}

function displayTransactions() {
    transactionList.innerHTML = '';

    transactions.forEach(t => {
        const li = document.createElement('li');
        li.classList.add(t.type);

        li.innerHTML = `${t.category} - ₹${t.amount}
            <button onclick="deleteTransaction(${t.id})">X</button>`;

        transactionList.appendChild(li);
    });
}

function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    saveToLocalStorage();
    displayTransactions();
    updateSummary();
    updateChart();
}

function updateSummary() {
    let income = 0;
    let expense = 0;

    transactions.forEach(t => {
        if (t.type === 'income') income += t.amount;
        else expense += t.amount;
    });

    balanceEl.innerText = `₹${income - expense}`;
    incomeEl.innerText = `₹${income}`;
    expenseEl.innerText = `₹${expense}`;
}

function saveToLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

function updateChart() {
    const categories = {};

    transactions.filter(t => t.type === 'expense').forEach(t => {
        categories[t.category] = (categories[t.category] || 0) + t.amount;
    });

    const data = {
        labels: Object.keys(categories),
        datasets: [{ data: Object.values(categories) }]
    };

    if (chart) chart.destroy();

    chart = new Chart(document.getElementById('expenseChart'), {
        type: 'pie',
        data: data
    });
}
