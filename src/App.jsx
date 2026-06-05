import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [transactions, setTransactions] = useState(() => {
    const savedTransactions = localStorage.getItem("transactions");
    return savedTransactions ? JSON.parse(savedTransactions) : [];
  });

  const [formData, setFormData] = useState({
    description: "",
    amount: "",
    currency: "EUR",
    country: "Germany",
    city: "",
    category: "Food",
    type: "Expense",
  });

  const [filter, setFilter] = useState("All");

  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  const currencies = ["EUR", "USD", "GBP", "RON", "MDL", "CHF"];
  const countries = [
    "Germany",
    "Romania",
    "Moldova",
    "Turkey",
    "Spain",
    "Italy",
    "France",
    "Other",
  ];

  const categories = [
    "Food",
    "Auto",
    "Entertainment",
    "Clothing",
    "Utilities",
    "Travel",
    "Health",
    "Education",
    "Savings",
    "Investments",
    "Other",
  ];

  const types = ["Expense", "Income", "Savings", "Investment"];

  const currencySymbols = {
    EUR: "€",
    USD: "$",
    GBP: "£",
    RON: "lei",
    MDL: "lei",
    CHF: "CHF",
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const addTransaction = (event) => {
    event.preventDefault();

    if (!formData.description || !formData.amount || Number(formData.amount) <= 0) {
      alert("Please add a description and a valid amount.");
      return;
    }

    const newTransaction = {
      id: Date.now(),
      ...formData,
      amount: Number(formData.amount),
      date: new Date().toLocaleDateString(),
    };

    setTransactions([newTransaction, ...transactions]);

    setFormData({
      description: "",
      amount: "",
      currency: "EUR",
      country: "Germany",
      city: "",
      category: "Food",
      type: "Expense",
    });
  };

  const deleteTransaction = (id) => {
    setTransactions(transactions.filter((transaction) => transaction.id !== id));
  };

  const filteredTransactions =
    filter === "All"
      ? transactions
      : transactions.filter(
          (transaction) =>
            transaction.category === filter || transaction.type === filter
        );

  const calculateTotalByType = (type) => {
    return transactions
      .filter((transaction) => transaction.type === type)
      .reduce((total, transaction) => total + transaction.amount, 0);
  };

  const totalExpenses = calculateTotalByType("Expense");
  const totalIncome = calculateTotalByType("Income");
  const totalSavings = calculateTotalByType("Savings");
  const totalInvestments = calculateTotalByType("Investment");

  return (
    <div className="app">
      <header className="hero">
        <h1>Smart Finance & Travel Tracker</h1>
        <p>
          Track expenses, income, savings, investments and travel spending in one modern dashboard.
        </p>
      </header>

      <section className="dashboard">
        <div className="stat-card expense">
          <span>Total Expenses</span>
          <strong>€{totalExpenses.toFixed(2)}</strong>
        </div>

        <div className="stat-card income">
          <span>Total Income</span>
          <strong>€{totalIncome.toFixed(2)}</strong>
        </div>

        <div className="stat-card savings">
          <span>Total Savings</span>
          <strong>€{totalSavings.toFixed(2)}</strong>
        </div>

        <div className="stat-card investment">
          <span>Total Investments</span>
          <strong>€{totalInvestments.toFixed(2)}</strong>
        </div>
      </section>

      <main className="content">
        <form className="form-card" onSubmit={addTransaction}>
          <h2>Add New Transaction</h2>

          <input
            type="text"
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleChange}
          />

          <input
            type="number"
            name="amount"
            placeholder="Amount"
            value={formData.amount}
            onChange={handleChange}
          />

          <select name="currency" value={formData.currency} onChange={handleChange}>
            {currencies.map((currency) => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>

          <select name="country" value={formData.country} onChange={handleChange}>
            {countries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>

          <input
            type="text"
            name="city"
            placeholder="City / Place"
            value={formData.city}
            onChange={handleChange}
          />

          <select name="category" value={formData.category} onChange={handleChange}>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select name="type" value={formData.type} onChange={handleChange}>
            {types.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <button type="submit">Add Transaction</button>
        </form>

        <section className="list-card">
          <div className="list-header">
            <h2>Transactions</h2>

            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="All">All</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
              {types.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {filteredTransactions.length === 0 ? (
            <p className="empty">No transactions yet.</p>
          ) : (
            <div className="transactions">
              {filteredTransactions.map((transaction) => (
                <div className="transaction" key={transaction.id}>
                  <div>
                    <h3>{transaction.description}</h3>
                    <p>
                      {transaction.category} · {transaction.type} ·{" "}
                      {transaction.country}
                      {transaction.city && `, ${transaction.city}`}
                    </p>
                    <small>{transaction.date}</small>
                  </div>

                  <div className="transaction-right">
                    <strong>
                      {currencySymbols[transaction.currency]}{" "}
                      {transaction.amount.toFixed(2)}
                    </strong>

                    <button onClick={() => deleteTransaction(transaction.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;