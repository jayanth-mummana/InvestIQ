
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


// Load predefined assets into dropdown
async function loadAssets() {
    const response = await fetch(`${API_URL}/assets/`);

    if (!response.ok) {
        throw new Error("Unable to load assets");
    }

    const assets = await response.json();

    const assetSelect = document.getElementById("asset");

    assetSelect.innerHTML = `
        <option value="">Select an asset</option>
    `;

    assets.forEach(asset => {
        const option = document.createElement("option");

        option.value = asset.id;
        option.textContent = `${asset.name} (${asset.symbol})`;

        assetSelect.appendChild(option);
    });
}


// Load transaction history
async function loadTransactions() {
    const response = await fetch(`${API_URL}/transactions/`);

    if (!response.ok) {
        throw new Error("Unable to load transactions");
    }

    const transactions = await response.json();

    const assetsResponse = await fetch(`${API_URL}/assets/`);
    const assets = await assetsResponse.json();

    const assetMap = {};

    assets.forEach(asset => {
        assetMap[asset.id] = asset;
    });

    const tbody = document.getElementById("transactions-table");

    if (transactions.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8">No transactions recorded yet.</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = transactions.map(transaction => {
        const asset = assetMap[transaction.asset_id];

        const amount =
            Number(transaction.quantity) * Number(transaction.price);

        return `
            <tr>
                <td>${formatDate(transaction.transaction_date)}</td>
                <td>${asset ? asset.name : "Unknown"}</td>
                <td>${asset ? asset.symbol : "-"}</td>

                <td class="${transaction.transaction_type === "BUY" ? "buy-tag" : "sell-tag"}">
                    ${transaction.transaction_type}
                </td>

                <td>${Number(transaction.quantity).toFixed(4)}</td>
                <td>${formatCurrency(transaction.price)}</td>
                <td>${formatCurrency(transaction.charges)}</td>
                <td>${formatCurrency(amount)}</td>
            </tr>
        `;
    }).join("");
}


// Submit a new transaction
async function submitTransaction(event) {
    event.preventDefault();

    const message = document.getElementById("form-message");
    const submitButton = document.querySelector(
        "#transaction-form button[type='submit']"
    );

    const transactionData = {
        asset_id: Number(document.getElementById("asset").value),
        transaction_type: document.getElementById("transaction-type").value,
        transaction_date: document.getElementById("transaction-date").value,
        quantity: Number(document.getElementById("quantity").value),
        price: Number(document.getElementById("price").value),
        charges: Number(document.getElementById("charges").value)
    };

    try {
        submitButton.disabled = true;
        message.textContent = "Recording transaction...";
        message.className = "";

        const response = await fetch(`${API_URL}/transactions/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(transactionData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.detail || "Transaction failed");
        }

        message.textContent = "Transaction recorded successfully!";
        message.className = "profit";

        document.getElementById("transaction-form").reset();

        // Restore today's date after resetting the form
        setTodayDate();

        await loadTransactions();

    } catch (error) {
        message.textContent = error.message;
        message.className = "loss";

    } finally {
        submitButton.disabled = false;
    }
}


// Set today's date
function setTodayDate() {
    const today = new Date();
    const localDate = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    document.getElementById("transaction-date").value = localDate;
}


// Initialise transactions page
async function initTransactions() {
    try {
        setTodayDate();
        await loadAssets();
        await loadTransactions();

    } catch (error) {
        console.error("Transactions loading error:", error);

        document.getElementById("form-message").textContent =
            "Unable to load transaction data. Please check the backend.";

        document.getElementById("form-message").className = "loss";
    }
}


// Attach form submission event
document.getElementById("transaction-form").addEventListener(
    "submit",
    submitTransaction
);


initTransactions();
