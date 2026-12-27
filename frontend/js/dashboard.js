
const API_URL = "http://127.0.0.1:8000";


// Format numbers as Indian Rupees
function formatCurrency(value) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2
    }).format(value);
}


// Format dates
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


// Apply profit/loss colour
function getPnLClass(value) {
    return Number(value) >= 0 ? "profit" : "loss";
}


// Load portfolio summary
async function loadSummary() {
    const response = await fetch(`${API_URL}/portfolio/summary`);
    const data = await response.json();

    document.getElementById("current-value").textContent =
        formatCurrency(data.current_value);

    document.getElementById("total-invested").textContent =
        formatCurrency(data.total_invested);

    const realizedElement = document.getElementById("realized-pnl");
    realizedElement.textContent = formatCurrency(data.realized_pnl);
    realizedElement.className = getPnLClass(data.realized_pnl);

    const unrealizedElement = document.getElementById("unrealized-pnl");
    unrealizedElement.textContent = formatCurrency(data.unrealized_pnl);
    unrealizedElement.className = getPnLClass(data.unrealized_pnl);
}


// Load allocation chart
async function loadAllocationChart() {
    const response = await fetch(`${API_URL}/portfolio/allocation`);
    const data = await response.json();

    const labels = data.map(item => item.asset_type);
    const values = data.map(item => Number(item.value));

    new Chart(document.getElementById("allocation-chart"), {
        type: "doughnut",
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: [
                    "#2563A6",
                    "#16A085",
                    "#F59E0B",
                    "#8B5CF6"
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}


// Load invested vs current value chart
async function loadPerformanceChart() {
    const response = await fetch(`${API_URL}/portfolio/summary`);
    const data = await response.json();

    new Chart(document.getElementById("performance-chart"), {
        type: "bar",
        data: {
            labels: ["Portfolio"],
            datasets: [
                {
                    label: "Cost Basis",
                    data: [Number(data.total_invested)],
                    backgroundColor: "#2563A6"
                },
                {
                    label: "Current Value",
                    data: [Number(data.current_value)],
                    backgroundColor: "#16A085"
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: "bottom"
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}


// Load recent transactions
async function loadRecentTransactions() {
    const response = await fetch(`${API_URL}/transactions/`);
    const transactions = await response.json();

    const assetsResponse = await fetch(`${API_URL}/assets/`);
    const assets = await assetsResponse.json();

    const assetMap = {};
    assets.forEach(asset => {
        assetMap[asset.id] = asset;
    });

    const tbody = document.getElementById("recent-transactions");

    if (transactions.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6">No transactions recorded yet.</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = transactions.slice(0, 5).map(transaction => {
        const asset = assetMap[transaction.asset_id];

        const amount =
            Number(transaction.quantity) * Number(transaction.price);

        return `
            <tr>
                <td>${formatDate(transaction.transaction_date)}</td>
                <td>${asset ? asset.name : "Unknown"}</td>
                <td class="${transaction.transaction_type === "BUY" ? "buy-tag" : "sell-tag"}">
                    ${transaction.transaction_type}
                </td>
                <td>${Number(transaction.quantity).toFixed(4)}</td>
                <td>${formatCurrency(transaction.price)}</td>
                <td>${formatCurrency(amount)}</td>
            </tr>
        `;
    }).join("");
}


// Initialise dashboard
async function initDashboard() {
    try {
        await Promise.all([
            loadSummary(),
            loadAllocationChart(),
            loadPerformanceChart(),
            loadRecentTransactions()
        ]);
    } catch (error) {
        console.error("Dashboard loading error:", error);
    }
}

initDashboard();
