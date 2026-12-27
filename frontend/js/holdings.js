
const API_URL = "http://127.0.0.1:8000";

let allHoldings = [];


// Format numbers as Indian Rupees
function formatCurrency(value) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2
    }).format(value);
}


// Apply profit/loss colour
function getPnLClass(value) {
    return Number(value) >= 0 ? "profit" : "loss";
}


// Load holdings from backend
async function loadHoldings() {
    try {
        const response = await fetch(`${API_URL}/portfolio/holdings`);

        if (!response.ok) {
            throw new Error("Failed to load holdings");
        }

        allHoldings = await response.json();

        updateSummary();
        displayHoldings(allHoldings);

    } catch (error) {
        console.error("Holdings loading error:", error);

        document.getElementById("holdings-table").innerHTML = `
            <tr>
                <td colspan="7">Unable to load holdings.</td>
            </tr>
        `;
    }
}


// Update summary cards
function updateSummary() {
    const totalValue = allHoldings.reduce(
        (sum, holding) => sum + Number(holding.current_value), 0
    );

    const totalCost = allHoldings.reduce(
        (sum, holding) => sum + Number(holding.total_cost), 0
    );

    const totalPnL = allHoldings.reduce(
        (sum, holding) => sum + Number(holding.unrealized_pnl), 0
    );

    document.getElementById("holdings-count").textContent =
        allHoldings.length;

    document.getElementById("holdings-value").textContent =
        formatCurrency(totalValue);

    document.getElementById("holdings-cost").textContent =
        formatCurrency(totalCost);

    const pnlElement = document.getElementById("holdings-pnl");

    pnlElement.textContent = formatCurrency(totalPnL);
    pnlElement.className = getPnLClass(totalPnL);
}


// Display holdings in table
function displayHoldings(holdings) {
    const tbody = document.getElementById("holdings-table");

    if (holdings.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7">No holdings found.</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = holdings.map(holding => `
        <tr>
            <td>
                <strong>${holding.name}</strong><br>
                <small>${holding.symbol}</small>
            </td>

            <td>${holding.asset_type.replace("_", " ")}</td>

            <td>${Number(holding.quantity).toFixed(4)}</td>

            <td>${formatCurrency(holding.average_cost)}</td>

            <td>${formatCurrency(holding.current_price)}</td>

            <td>${formatCurrency(holding.current_value)}</td>

            <td class="${getPnLClass(holding.unrealized_pnl)}">
                ${formatCurrency(holding.unrealized_pnl)}
            </td>
        </tr>
    `).join("");
}


// Filter holdings by asset type
function filterHoldings() {
    const selectedType = document.getElementById("asset-filter").value;

    if (selectedType === "ALL") {
        displayHoldings(allHoldings);
    } else {
        const filteredHoldings = allHoldings.filter(
            holding => holding.asset_type === selectedType
        );

        displayHoldings(filteredHoldings);
    }
}


// Attach filter event
document.getElementById("asset-filter").addEventListener(
    "change",
    filterHoldings
);


// Initialise holdings page
loadHoldings();
