import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Wallet,
  Plus,
  ShoppingBag,
  TrendingUp,
  Receipt,
  CalendarDays,
  Trash2,
  Sparkles,
  PiggyBank,
  X,
} from "lucide-react";
import "./BudgetTracker.css";
import { readStorage, writeStorage } from "../utils/storage";

const PURCHASES_KEY = "stylesync-purchases";
const BUDGET_KEY = "stylesync-monthly-budget";
const WISHLIST_KEY = "stylesync-wishlist";

const categories = [
  "Tops",
  "Bottoms",
  "Dresses",
  "Shoes",
  "Accessories",
  "Other",
];

const currentMonth = () => new Date().toISOString().slice(0, 7);

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

function BudgetTracker() {
  const [purchases, setPurchases] = useState(() => {
    const savedPurchases = readStorage(PURCHASES_KEY, []);
    return Array.isArray(savedPurchases) ? savedPurchases : [];
  });

  const [monthlyBudget, setMonthlyBudget] = useState(() => {
    const savedBudget = Number(readStorage(BUDGET_KEY, 5000));
    return Number.isFinite(savedBudget) && savedBudget >= 0
      ? savedBudget
      : 5000;
  });

  const [budgetInput, setBudgetInput] = useState(() => {
    const savedBudget = Number(readStorage(BUDGET_KEY, 5000));
    return String(
      Number.isFinite(savedBudget) && savedBudget >= 0 ? savedBudget : 5000
    );
  });

  const [wishlist, setWishlist] = useState(() => {
    const savedWishlist = readStorage(WISHLIST_KEY, []);
    return Array.isArray(savedWishlist) ? savedWishlist : [];
  });

  const [selectedMonth, setSelectedMonth] = useState(currentMonth());
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    name: "",
    category: "Tops",
    amount: "",
    date: new Date().toISOString().slice(0, 10),
    wishlistId: "",
    notes: "",
  });

  useEffect(() => {
    writeStorage(PURCHASES_KEY, purchases);
  }, [purchases]);

  useEffect(() => {
    writeStorage(BUDGET_KEY, monthlyBudget);
  }, [monthlyBudget]);

  const monthlyPurchases = useMemo(
    () =>
      purchases.filter((purchase) =>
        purchase.date?.startsWith(selectedMonth)
      ),
    [purchases, selectedMonth]
  );

  const totalSpent = monthlyPurchases.reduce(
    (sum, purchase) => sum + Number(purchase.amount || 0),
    0
  );

  const remaining = monthlyBudget - totalSpent;
  const spendingPercentage =
    monthlyBudget > 0
      ? Math.min((totalSpent / monthlyBudget) * 100, 100)
      : 0;

  const categorySpending = categories
    .map((category) => ({
      name: category,
      amount: monthlyPurchases
        .filter((purchase) => purchase.category === category)
        .reduce((sum, purchase) => sum + Number(purchase.amount || 0), 0),
    }))
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const averagePurchase =
    monthlyPurchases.length > 0
      ? totalSpent / monthlyPurchases.length
      : 0;

  const recentMonths = useMemo(() => {
    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - (5 - index));

      const monthKey = date.toISOString().slice(0, 7);

      const amount = purchases
        .filter((purchase) => purchase.date?.startsWith(monthKey))
        .reduce((sum, purchase) => sum + Number(purchase.amount || 0), 0);

      return {
        key: monthKey,
        label: date.toLocaleDateString("en-IN", { month: "short" }),
        amount,
      };
    });
  }, [purchases]);

  const highestMonth = Math.max(
    ...recentMonths.map((month) => month.amount),
    1
  );

  function saveBudget(e) {
    e.preventDefault();
    const value = Number(budgetInput);

    if (!Number.isFinite(value) || value < 0) return;

    setMonthlyBudget(value);
  }

  function addPurchase(e) {
    e.preventDefault();

    if (!form.name.trim() || Number(form.amount) <= 0) return;

    const purchase = {
      id: Date.now(),
      name: form.name.trim(),
      category: form.category,
      amount: Number(form.amount),
      date: form.date,
      wishlistId: form.wishlistId || null,
      notes: form.notes.trim(),
    };

    setPurchases((prev) => [purchase, ...prev]);

    if (form.wishlistId) {
      const updatedWishlist = wishlist.map((item) =>
        String(item.id) === String(form.wishlistId)
          ? { ...item, status: "Acquired" }
          : item
      );

      setWishlist(updatedWishlist);
      writeStorage(WISHLIST_KEY, updatedWishlist);
    }

    setForm({
      name: "",
      category: "Tops",
      amount: "",
      date: new Date().toISOString().slice(0, 10),
      wishlistId: "",
      notes: "",
    });

    setShowForm(false);
  }

  function selectWishlistItem(id) {
    const item = wishlist.find(
      (entry) => String(entry.id) === String(id)
    );

    setForm((prev) => ({
      ...prev,
      wishlistId: id,
      name: item?.name || prev.name,
      category: item?.category || prev.category,
      amount: item?.price ? String(item.price) : prev.amount,
    }));
  }

  function deletePurchase(id) {
    setPurchases((prev) =>
      prev.filter((purchase) => purchase.id !== id)
    );
  }

  const monthLabel = new Date(
    `${selectedMonth}-01T12:00:00`
  ).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="budget-page">
      <header className="budget-header">
        <Link to="/dashboard" className="budget-back">
          <ArrowLeft size={18} />
          Back to Wardrobe
        </Link>

        <div className="budget-logo">
          StyleSync<span>.</span>
        </div>

        <Link to="/wishlist" className="budget-wishlist-link">
          <ShoppingBag size={17} />
          Wishlist
        </Link>
      </header>

      <main className="budget-main">
        <section className="budget-hero">
          <div className="budget-hero-content">
            <span className="budget-eyebrow">
              <Wallet size={15} />
              YOUR PERSONAL STYLE FINANCES
            </span>

            <h1>
              Style smart.
              <br />
              <span>Spend mindfully.</span>
            </h1>

            <p>
              Keep your clothing expenses organized, track your
              monthly budget and make every purchase count.
            </p>

            <button
              className="budget-primary-button"
              onClick={() => setShowForm(!showForm)}
            >
              <Plus size={18} />
              Record a Purchase
            </button>
          </div>

          <div className="budget-hero-art">
            <div className="budget-art-circle">
              <Wallet size={75} strokeWidth={1.2} />
            </div>
            <span>Thoughtful spending, beautiful style.</span>
          </div>
        </section>

        <section className="budget-month-toolbar">
          <div>
            <span>YOUR MONTHLY OVERVIEW</span>
            <h2>{monthLabel}</h2>
          </div>

          <label className="budget-month-picker">
            <CalendarDays size={17} />
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            />
          </label>
        </section>

        <section className="budget-stats-grid">
          <article className="budget-stat-card">
            <div className="budget-stat-icon">
              <Wallet size={20} />
            </div>
            <span>Monthly Budget</span>
            <strong>{formatCurrency(monthlyBudget)}</strong>
            <p>Your spending limit</p>
          </article>

          <article className="budget-stat-card">
            <div className="budget-stat-icon">
              <Receipt size={20} />
            </div>
            <span>Total Spent</span>
            <strong>{formatCurrency(totalSpent)}</strong>
            <p>{monthlyPurchases.length} recorded purchases</p>
          </article>

          <article className="budget-stat-card">
            <div className="budget-stat-icon">
              <PiggyBank size={20} />
            </div>
            <span>Remaining Budget</span>
            <strong className={remaining < 0 ? "budget-over" : ""}>
              {formatCurrency(remaining)}
            </strong>
            <p>{remaining < 0 ? "Above your budget" : "Available this month"}</p>
          </article>

          <article className="budget-stat-card">
            <div className="budget-stat-icon">
              <TrendingUp size={20} />
            </div>
            <span>Average Purchase</span>
            <strong>{formatCurrency(averagePurchase)}</strong>
            <p>Per recorded purchase</p>
          </article>
        </section>

        <section className="budget-progress-panel">
          <div className="budget-panel-heading">
            <div>
              <span>MONTHLY SPENDING</span>
              <h2>Your budget at a glance</h2>
            </div>
            <strong>{Math.round(spendingPercentage)}%</strong>
          </div>

          <div className="budget-progress-track">
            <div
              className={`budget-progress-fill ${
                totalSpent > monthlyBudget ? "over-budget" : ""
              }`}
              style={{ width: `${spendingPercentage}%` }}
            />
          </div>

          <div className="budget-progress-labels">
            <span>{formatCurrency(totalSpent)} spent</span>
            <span>{formatCurrency(monthlyBudget)} budget</span>
          </div>

          {totalSpent > monthlyBudget && (
            <p className="budget-warning">
              You've exceeded your monthly budget by{" "}
              {formatCurrency(totalSpent - monthlyBudget)}.
            </p>
          )}
        </section>

        <section className="budget-settings-panel">
          <div>
            <span>MAKE IT YOURS</span>
            <h2>Set your monthly budget</h2>
            <p>Choose the amount you'd like to allocate each month.</p>
          </div>

          <form onSubmit={saveBudget} className="budget-settings-form">
            <label>
              Monthly limit (₹)
              <input
                type="number"
                min="0"
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
                required
              />
            </label>
            <button type="submit">Update Budget</button>
          </form>
        </section>

        {showForm && (
          <form className="budget-purchase-form" onSubmit={addPurchase}>
            <div className="budget-form-heading">
              <div>
                <span>NEW EXPENSE</span>
                <h2>Record a clothing purchase</h2>
              </div>
              <button
                type="button"
                className="budget-close-button"
                onClick={() => setShowForm(false)}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <div className="budget-form-grid">
              <label>
                Item name
                <input
                  type="text"
                  placeholder="e.g. Linen shirt"
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  required
                />
              </label>

              <label>
                Category
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                >
                  {categories.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </label>

              <label>
                Amount paid (₹)
                <input
                  type="number"
                  min="1"
                  placeholder="e.g. 1200"
                  value={form.amount}
                  onChange={(e) =>
                    setForm({ ...form, amount: e.target.value })
                  }
                  required
                />
              </label>

              <label>
                Purchase date
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) =>
                    setForm({ ...form, date: e.target.value })
                  }
                  required
                />
              </label>

              <label className="budget-full-field">
                Link a Wishlist item (optional)
                <select
                  value={form.wishlistId}
                  onChange={(e) => selectWishlistItem(e.target.value)}
                >
                  <option value="">No linked wishlist item</option>
                  {wishlist
                    .filter((item) => !item.movedToWardrobe)
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                </select>
              </label>

              <label className="budget-full-field">
                Notes (optional)
                <textarea
                  rows="3"
                  placeholder="Add a note about this purchase..."
                  value={form.notes}
                  onChange={(e) =>
                    setForm({ ...form, notes: e.target.value })
                  }
                />
              </label>
            </div>

            <div className="budget-form-actions">
              <button type="submit" className="budget-primary-button">
                <Plus size={17} />
                Save Purchase
              </button>
              <button
                type="button"
                className="budget-cancel-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <section className="budget-insights-grid">
          <article className="budget-insight-panel">
            <div className="budget-panel-heading">
              <div>
                <span>WHERE IT GOES</span>
                <h2>Category breakdown</h2>
              </div>
              <ShoppingBag size={21} />
            </div>

            {categorySpending.length > 0 ? (
              <div className="budget-category-list">
                {categorySpending.map((item) => (
                  <div className="budget-category-row" key={item.name}>
                    <div className="budget-category-info">
                      <span>{item.name}</span>
                      <strong>{formatCurrency(item.amount)}</strong>
                    </div>
                    <div className="budget-category-track">
                      <div
                        className="budget-category-fill"
                        style={{
                          width: `${(item.amount / totalSpent) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="budget-empty-small">
                No spending recorded for this month yet.
              </div>
            )}
          </article>

          <article className="budget-insight-panel">
            <div className="budget-panel-heading">
              <div>
                <span>YOUR SPENDING PATTERN</span>
                <h2>Recent months</h2>
              </div>
              <TrendingUp size={21} />
            </div>

            <div className="budget-month-chart">
              {recentMonths.map((month) => (
                <div className="budget-month-bar" key={month.key}>
                  <div className="budget-bar-area">
                    <div
                      className="budget-bar"
                      style={{
                        height: `${Math.max(
                          (month.amount / highestMonth) * 100,
                          month.amount > 0 ? 5 : 0
                        )}%`,
                      }}
                      title={formatCurrency(month.amount)}
                    />
                  </div>
                  <span>{month.label}</span>
                </div>
              ))}
            </div>
            <p className="budget-chart-caption">
              Monthly recorded spending over the last six months.
            </p>
          </article>
        </section>

        <section className="budget-history-section">
          <div className="budget-panel-heading">
            <div>
              <span>YOUR PURCHASE RECORDS</span>
              <h2>Spending history</h2>
              <p>Purchases recorded for {monthLabel}.</p>
            </div>
            <span className="budget-record-count">
              {monthlyPurchases.length} records
            </span>
          </div>

          {monthlyPurchases.length > 0 ? (
            <div className="budget-table-wrap">
              <table className="budget-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyPurchases
                    .slice()
                    .sort((a, b) => b.date.localeCompare(a.date))
                    .map((purchase) => (
                      <tr key={purchase.id}>
                        <td>
                          <strong>{purchase.name}</strong>
                          {purchase.notes && (
                            <small>{purchase.notes}</small>
                          )}
                        </td>
                        <td>{purchase.category}</td>
                        <td>{purchase.date}</td>
                        <td className="budget-table-amount">
                          {formatCurrency(purchase.amount)}
                        </td>
                        <td>
                          <button
                            className="budget-delete-button"
                            onClick={() => deletePurchase(purchase.id)}
                            aria-label={`Delete ${purchase.name}`}
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="budget-empty-state">
              <div><Receipt size={32} /></div>
              <h3>No purchases yet</h3>
              <p>
                Your clothing purchases will appear here once you record them.
              </p>
              <button
                className="budget-primary-button"
                onClick={() => setShowForm(true)}
              >
                <Plus size={17} />
                Record your first purchase
              </button>
            </div>
          )}
        </section>

        <section className="budget-footer-note">
          <Sparkles size={22} />
          <p>
            <strong>Build a wardrobe you love, thoughtfully.</strong>
            A little planning can make your wardrobe spending easier to understand.
          </p>
        </section>
      </main>
    </div>
  );
}

export default BudgetTracker;
