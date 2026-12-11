
import { useState, useEffect } from "react";
import {
  PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  ResponsiveContainer, LineChart, Line
} from "recharts";
import "./App.css";

function App() {
  const [transactions, setTransactions] = useState(() => {
    return JSON.parse(localStorage.getItem("transactions") || "[]");
  });

  const [type, setType] = useState("Expense");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  const addTransaction = (e) => {
    e.preventDefault();

    if (!title.trim() || Number(amount) <= 0) {
      alert("Please enter a title and a valid amount.");
      return;
    }

    const newTransaction = {
      id: Date.now(),
      title,
      amount: Number(amount),
      category,
      date,
      type
    };

    setTransactions([...transactions, newTransaction]);
    setTitle("");
    setAmount("");
  };

  const deleteTransaction = (id) => {
    setTransactions(transactions.filter((item) => item.id !== id));
  };

  const income = transactions
    .filter((item) => item.type === "Income")
    .reduce((sum, item) => sum + item.amount, 0);

  const expenses = transactions
    .filter((item) => item.type === "Expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const balance = income - expenses;

  const currentMonth = new Date().toISOString().slice(0, 7);

  const monthlyExpenses = transactions
    .filter((item) => item.type === "Expense" && item.date.startsWith(currentMonth))
    .reduce((sum, item) => sum + item.amount, 0);

  const filteredTransactions = transactions.filter((item) => {
    return filter === "All" || item.category === filter;
  });

  const categoryData = Object.entries(
    transactions
      .filter((item) => item.type === "Expense")
      .reduce((result, item) => {
        result[item.category] = (result[item.category] || 0) + item.amount;
        return result;
      }, {})
  ).map(([name, value]) => ({ name, value }));

  const dailyData = Object.entries(
    transactions
      .filter((item) => item.type === "Expense")
      .reduce((result, item) => {
        result[item.date] = (result[item.date] || 0) + item.amount;
        return result;
      }, {})
  )
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, expense]) => ({ date, expense }));

  const comparisonData = [
    { name: "Income", amount: income },
    { name: "Expense", amount: expenses }
  ];

  const exportCSV = () => {
    const header = ["Title", "Type", "Category", "Amount", "Date"];
    const rows = transactions.map((item) => [
      item.title, item.type, item.category, item.amount, item.date
    ]);

    const csv = [header, ...rows]
      .map((row) => row.map((value) =>
        `"${String(value).replace(/"/g, '""')}"`
      ).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "expense-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const COLORS = ["#6366f1", "#14b8a6", "#f59e0b", "#ef4444", "#8b5cf6"];

  return (
    <div className="app">
      <header>
        <h1>Expense Tracker</h1>
        <p>Manage your income and expenses easily</p>
      </header>

      <section className="summary">
        <div className="summary-card">
          <h3>Total Balance</h3>
          <h2>₹{balance.toFixed(2)}</h2>
        </div>
        <div className="summary-card income">
          <h3>Total Income</h3>
          <h2>₹{income.toFixed(2)}</h2>
        </div>
        <div className="summary-card expense">
          <h3>Total Expenses</h3>
          <h2>₹{expenses.toFixed(2)}</h2>
        </div>
        <div className="summary-card">
          <h3>This Month's Expenses</h3>
          <h2>₹{monthlyExpenses.toFixed(2)}</h2>
        </div>
      </section>

      <section className="panel">
        <h2>Add Transaction</h2>
        <form onSubmit={addTransaction}>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option>Expense</option>
            <option>Income</option>
          </select>

          <input
            placeholder="Enter title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <input
            type="number"
            placeholder="Enter amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option>Food</option>
            <option>Travel</option>
            <option>Shopping</option>
            <option>Education</option>
            <option>Salary</option>
            <option>Other</option>
          </select>

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />

          <button type="submit">Add Transaction</button>
        </form>
      </section>

      <section className="panel">
        <div className="list-heading">
          <h2>Transaction History</h2>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option>All</option>
            <option>Food</option>
            <option>Travel</option>
            <option>Shopping</option>
            <option>Education</option>
            <option>Salary</option>
            <option>Other</option>
          </select>
        </div>

        {filteredTransactions.length === 0 ? (
          <p>No transactions found. Add your first transaction.</p>
        ) : (
          filteredTransactions.map((item) => (
            <div className="transaction" key={item.id}>
              <div>
                <strong>{item.title}</strong>
                <p>{item.category} | {item.date} | {item.type}</p>
              </div>
              <strong className={item.type === "Income" ? "green" : "red"}>
                {item.type === "Income" ? "+" : "-"}₹{item.amount.toFixed(2)}
              </strong>
              <button className="delete" onClick={() => deleteTransaction(item.id)}>
                Delete
              </button>
            </div>
          ))
        )}

        <button onClick={exportCSV}>Export CSV</button>
      </section>

      <section className="charts">
        <div className="panel">
          <h2>Expenses by Category</h2>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={categoryData} dataKey="value" nameKey="name" outerRadius={90} label>
                {categoryData.map((entry, index) => (
                  <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="panel">
          <h2>Income vs Expenses</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={comparisonData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="amount" fill="#6366f1" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="panel">
          <h2>Daily Expenses</h2>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="expense" stroke="#14b8a6" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}

export default App;
