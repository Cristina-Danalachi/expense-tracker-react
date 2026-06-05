import { useEffect, useMemo, useState } from "react";
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";
import { Pie, Bar } from "react-chartjs-2";
import "./App.css";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

function App() {
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem("transactions-v2");
    return saved ? JSON.parse(saved) : [];
  });

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("dark-mode") === "true";
  });

  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    description: "",
    amount: "",
    currency: "EUR",
    country: "Germany",
    city: "",
    category: "Food",
    type: "Expense",
    date: new Date().toISOString().split("T")[0],
  };

  const [formData, setFormData] = useState(initialForm);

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

  const symbols = {
    EUR: "€",
    USD: "$",
    GBP: "£",
    RON: "lei",
    MDL: "lei",
    CHF: "CHF",
  };

  useEffect(() => {
    localStorage.setItem("transactions-v2", JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem("dark-mode", darkMode);
  }, [darkMode]);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (!formData.description || !formData.amount || Number(formData.amount) <= 0) {
      alert("Please add a valid description and amount.");
      return;
    }

    if (editingId) {
      setTransactions(
        transactions.map((item) =>
          item.id === editingId
            ? { ...item, ...formData, amount: Number(formData.amount) }
            : item
        )
      );
      setEditingId(null);
    } else {
      const newTransaction = {
        id: Date.now(),
        ...formData,
        amount: Number(formData.amount),
      };

      setTransactions([newTransaction, ...transactions]);
    }

    setFormData(initialForm);
  }

  function deleteTransaction(id) {
    setTransactions(transactions.filter((item) => item.id !== id));
  }

  function editTransaction(transaction) {
    setEditingId(transaction.id);
    setFormData({
      description: transaction.description,
      amount: transaction.amount,
      currency: transaction.currency,
      country: transaction.country,
      city: transaction.city,
      category: transaction.category,
      type: transaction.type,
      date: transaction.date,
    });
  }

  function clearAll() {
    const confirmDelete = window.confirm("Delete all transactions?");
    if (confirmDelete) {
      setTransactions([]);
    }
  }

  const filteredTransactions = transactions.filter((item) => {
    const matchesSearch =
      item.description.toLowerCase().includes(search.toLowerCase()) ||
      item.city.toLowerCase().includes(search.toLowerCase()) ||
      item.country.toLowerCase().includes(search.toLowerCase());

    const matchesType = filterType === "All" || item.type === filterType;

    return matchesSearch && matchesType;
  });

  function totalByType(type) {
    return transactions
      .filter((item) => item.type === type)
      .reduce((sum, item) => sum + item.amount, 0);
  }

  const totals = {
    expenses: totalByType("Expense"),
    income: totalByType("Income"),
    savings: totalByType("Savings"),
    investments: totalByType("Investment"),
  };

  const categoryData = useMemo(() => {
    const result = {};

    transactions.forEach((item) => {
      if (item.type === "Expense") {
        result[item.category] = (result[item.category] || 0) + item.amount;
      }
    });

    return {
      labels: Object.keys(result),
      datasets: [
        {
          label: "Expenses by category",
          data: Object.values(result),
        },
      ],
    };
  }, [transactions]);

  const countryData = useMemo(() => {
    const result = {};

    transactions.forEach((item) => {
      result[item.country] = (result[item.country] || 0) + item.amount;
    });

    return {
      labels: Object.keys(result),
      datasets: [
        {
          label: "Transactions by country",
          data: Object.values(result),
        },
      ],
    };
  }, [transactions]);

  function exportCSV() {
    const header =
      "Description,Amount,Currency,Country,City,Category,Type,Date\n";

    const rows = transactions
      .map(
        (item) =>
          `${item.description},${item.amount},${item.currency},${item.country},${item.city},${item.category},${item.type},${item.date}`
      )
      .join("\n");

    const blob = new Blob([header + rows], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "finance-tracker.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <div className={darkMode ? "app dark" : "app"}>
      <header className="hero">
        <div>
          <h1>Smart Finance & Travel Tracker</h1>
          <p>
            Manage expenses, income, savings, investments and travel spending.
          </p>
        </div>

        <button className="mode-btn" onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
        </button>
      </header>

      <section className="dashboard">
        <div className="stat-card red">
          <span>Expenses</span>
          <strong>€{totals.expenses.toFixed(2)}</strong>
        </div>

        <div className="stat-card green">
          <span>Income</span>
          <strong>€{totals.income.toFixed(2)}</strong>
        </div>

        <div className="stat-card blue">
          <span>Savings</span>
          <strong>€{totals.savings.toFixed(2)}</strong>
        </div>

        <div className="stat-card purple">
          <span>Investments</span>
          <strong>€{totals.investments.toFixed(2)}</strong>
        </div>
      </section>

      <main className="content">
        <form className="form-card" onSubmit={handleSubmit}>
          <h2>{editingId ? "Edit Transaction" : "Add Transaction"}</h2>

          <input
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleChange}
          />

          <input
            name="amount"
            type="number"
            placeholder="Amount"
            value={formData.amount}
            onChange={handleChange}
          />

          <input
            name="date"
            type="date"
            value={formData.date}
            onChange={handleChange}
          />

          <select name="currency" value={formData.currency} onChange={handleChange}>
            {currencies.map((currency) => (
              <option key={currency}>{currency}</option>
            ))}
          </select>

          <select name="country" value={formData.country} onChange={handleChange}>
            {countries.map((country) => (
              <option key={country}>{country}</option>
            ))}
          </select>

          <input
            name="city"
            placeholder="City / Place"
            value={formData.city}
            onChange={handleChange}
          />

          <select name="category" value={formData.category} onChange={handleChange}>
            {categories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>

          <select name="type" value={formData.type} onChange={handleChange}>
            {types.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>

          <button>{editingId ? "Save Changes" : "Add Transaction"}</button>
        </form>

        <section className="list-card">
          <div className="tools">
            <input
              placeholder="Search by description, city or country..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
              <option>All</option>
              {types.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>

            <button onClick={exportCSV}>Export CSV</button>
            <button className="danger" onClick={clearAll}>Clear All</button>
          </div>

          <div className="transactions">
            {filteredTransactions.length === 0 ? (
              <p className="empty">No transactions found.</p>
            ) : (
              filteredTransactions.map((item) => (
                <div className="transaction" key={item.id}>
                  <div>
                    <h3>{item.description}</h3>
                    <p>
                      {item.category} · {item.type} · {item.country}
                      {item.city && `, ${item.city}`}
                    </p>
                    <small>{item.date}</small>
                  </div>

                  <div className="transaction-actions">
                    <strong>
                      {symbols[item.currency]} {item.amount.toFixed(2)}
                    </strong>

                    <button onClick={() => editTransaction(item)}>Edit</button>
                    <button className="danger" onClick={() => deleteTransaction(item.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>

      <section className="charts">
        <div className="chart-card">
          <h2>Expenses by Category</h2>
          <Pie data={categoryData} />
        </div>

        <div className="chart-card">
          <h2>Transactions by Country</h2>
          <Bar data={countryData} />
        </div>
      </section>
    </div>
  );
}

export default App;