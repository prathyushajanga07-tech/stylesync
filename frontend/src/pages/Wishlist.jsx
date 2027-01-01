
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Search,
  Heart,
  Trash2,
  ShoppingBag,
  Shirt,
  CheckCircle2,
  Clock3,
  Sparkles,
  Tag,
  PackageCheck,
  Wallet,
  TrendingUp,
  ArrowUpDown,
  X,
  SlidersHorizontal,
  CircleDollarSign,
  Star,
  ArrowRight,
  CalendarDays,
  Pencil,
} from "lucide-react";
import { readStorage, writeStorage } from "../utils/storage";
import "./Wishlist.css";

const WISHLIST_KEY = "stylesync-wishlist";
const WARDROBE_KEY = "stylesync-wardrobe";
const BUDGET_KEY = "stylesync-monthly-budget";
const PURCHASES_KEY = "stylesync-purchases";

const categories = [
  "Tops",
  "Bottoms",
  "Dresses",
  "Shoes",
  "Accessories",
];

const emojiByCategory = {
  Tops: "👕",
  Bottoms: "👖",
  Dresses: "👗",
  Shoes: "👟",
  Accessories: "👜",
};

const priorityOrder = {
  High: 1,
  Medium: 2,
  Low: 3,
};

const emptyForm = {
  name: "",
  category: "Tops",
  color: "",
  price: "",
  priority: "Medium",
  status: "Planned",
  notes: "",
};

const formatPrice = (value) =>
  `₹${(Number(value) || 0).toLocaleString("en-IN")}`;

function Wishlist() {
  const [wishlist, setWishlist] = useState(() => {
    const savedWishlist = readStorage(WISHLIST_KEY, []);
    return Array.isArray(savedWishlist) ? savedWishlist : [];
  });

  const [wardrobe, setWardrobe] = useState(() => {
    const savedWardrobe = readStorage(WARDROBE_KEY, []);
    return Array.isArray(savedWardrobe) ? savedWardrobe : [];
  });

  const [purchases] = useState(() => {
    const savedPurchases = readStorage(PURCHASES_KEY, []);
    return Array.isArray(savedPurchases) ? savedPurchases : [];
  });

  const [monthlyBudget] = useState(() => {
    const savedBudget = Number(readStorage(BUDGET_KEY, 5000));
    return Number.isFinite(savedBudget) && savedBudget > 0
      ? savedBudget
      : 5000;
  });

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [sortBy, setSortBy] = useState("priority");
  const [newItem, setNewItem] = useState(emptyForm);

  useEffect(() => {
    writeStorage(WISHLIST_KEY, wishlist);
  }, [wishlist]);

  useEffect(() => {
    writeStorage(WARDROBE_KEY, wardrobe);
  }, [wardrobe]);

  const currentMonth = new Date().toISOString().slice(0, 7);

  const monthlySpent = purchases
    .filter((purchase) => purchase.date?.slice(0, 7) === currentMonth)
    .reduce(
      (total, purchase) => total + (Number(purchase.amount) || 0),
      0
    );

  const remainingBudget = monthlyBudget - monthlySpent;
  const budgetPercent =
    monthlyBudget > 0
      ? Math.min((monthlySpent / monthlyBudget) * 100, 100)
      : 0;

  const pendingItems = wishlist.filter(
    (item) => item.status !== "Acquired"
  );

  const estimatedTotal = pendingItems.reduce(
    (sum, item) => sum + (Number(item.price) || 0),
    0
  );

  const acquiredCount = wishlist.filter(
    (item) => item.status === "Acquired"
  ).length;

  const highPriorityCount = pendingItems.filter(
    (item) => item.priority === "High"
  ).length;

  const plannedCount = wishlist.filter(
    (item) => item.status === "Planned"
  ).length;

  const interestedCount = wishlist.filter(
    (item) => item.status === "Interested"
  ).length;

  const categoryCounts = categories
    .map((category) => ({
      name: category,
      count: pendingItems.filter(
        (item) => item.category === category
      ).length,
    }))
    .filter((category) => category.count > 0);

  function handleSubmit(e) {
    e.preventDefault();

    const itemData = {
      ...newItem,
      name: newItem.name.trim(),
      color: newItem.color.trim(),
      price: Number(newItem.price) || 0,
    };

    if (!itemData.name || !itemData.color) return;

    if (editingId) {
      setWishlist((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? { ...item, ...itemData }
            : item
        )
      );
    } else {
      setWishlist((prev) => [
        {
          ...itemData,
          id: Date.now(),
          movedToWardrobe: false,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    }

    setNewItem(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function startEdit(item) {
    setNewItem({
      name: item.name || "",
      category: item.category || "Tops",
      color: item.color || "",
      price: String(item.price || ""),
      priority: item.priority || "Medium",
      status: item.status || "Planned",
      notes: item.notes || "",
    });

    setEditingId(item.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setNewItem(emptyForm);
  }

  function updateStatus(id, status) {
    setWishlist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status } : item
      )
    );
  }

  function updatePriority(id, priority) {
    setWishlist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, priority } : item
      )
    );
  }

  function deleteItem(id) {
    setWishlist((prev) =>
      prev.filter((item) => item.id !== id)
    );
  }

  function moveToWardrobe(item) {
    if (item.movedToWardrobe) return;

    const wardrobeItem = {
      id: Date.now(),
      name: item.name,
      category: item.category,
      color: item.color,
      emoji: emojiByCategory[item.category] || "👕",
      image: "",
    };

    setWardrobe((prev) => [...prev, wardrobeItem]);

    setWishlist((prev) =>
      prev.map((wishlistItem) =>
        wishlistItem.id === item.id
          ? {
              ...wishlistItem,
              status: "Acquired",
              movedToWardrobe: true,
              wardrobeItemId: wardrobeItem.id,
            }
          : wishlistItem
      )
    );
  }

  const filteredItems = useMemo(() => {
    const query = search.toLowerCase().trim();

    const result = wishlist.filter((item) => {
      const matchesSearch = [
        item.name,
        item.category,
        item.color,
        item.notes,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query));

      const matchesFilter =
        activeFilter === "All" ||
        (activeFilter === "High Priority" &&
          item.priority === "High" &&
          item.status !== "Acquired") ||
        (activeFilter === "Planned" &&
          item.status === "Planned") ||
        (activeFilter === "Interested" &&
          item.status === "Interested") ||
        (activeFilter === "Acquired" &&
          item.status === "Acquired");

      return matchesSearch && matchesFilter;
    });

    return [...result].sort((a, b) => {
      if (sortBy === "priority") {
        return (
          (priorityOrder[a.priority] || 4) -
          (priorityOrder[b.priority] || 4)
        );
      }

      if (sortBy === "price-low") {
        return (Number(a.price) || 0) - (Number(b.price) || 0);
      }

      if (sortBy === "price-high") {
        return (Number(b.price) || 0) - (Number(a.price) || 0);
      }

      if (sortBy === "newest") {
        return new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0);
      }

      return a.name.localeCompare(b.name);
    });
  }, [wishlist, search, activeFilter, sortBy]);

  const topPriorityItems = [...pendingItems]
    .sort(
      (a, b) =>
        (priorityOrder[a.priority] || 4) -
        (priorityOrder[b.priority] || 4)
    )
    .slice(0, 3);

  const priorityClass = (priority) =>
    `shopping-priority priority-${(priority || "Medium").toLowerCase()}`;

  return (
    <div className="wishlist-page">
      <header className="wishlist-header">
        <Link to="/dashboard" className="wishlist-back">
          <ArrowLeft size={18} />
          Back to Wardrobe
        </Link>

        <Link to="/" className="wishlist-brand">
          StyleSync<span>.</span>
        </Link>

        <Link to="/outfit-studio" className="wishlist-studio-link">
          Outfit Studio <ArrowRight size={15} />
        </Link>
      </header>

      <main className="shopping-main">
        <section className="shopping-hero">
          <div className="shopping-hero-copy">
            <span className="shopping-eyebrow">
              <Sparkles size={15} />
              YOUR PERSONAL SHOPPING SPACE
            </span>

            <h1>
              Shop with a plan.
              <br />
              <span>Find your next favorite.</span>
            </h1>

            <p>
              Keep your style goals organized, prioritize the pieces
              you love, and make thoughtful additions to your wardrobe.
            </p>

            <button
              className="shopping-primary-button"
              onClick={() => {
                closeForm();
                setShowForm(true);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              <Plus size={19} />
              Add to Wishlist
            </button>

            <div className="shopping-hero-caption">
              <Heart size={15} />
              A wardrobe you build with intention.
            </div>
          </div>

          <div className="shopping-hero-art">
            <div className="shopping-art-orbit orbit-one" />
            <div className="shopping-art-orbit orbit-two" />
            <div className="shopping-art-circle">
              <span>🛍️</span>
            </div>
            <div className="shopping-floating-card floating-top">
              <Star size={16} />
              Your next favorite
            </div>
            <div className="shopping-floating-card floating-bottom">
              <Heart size={16} />
              Saved with love
            </div>
          </div>
        </section>

        <section className="shopping-stats">
          <article className="shopping-stat-card">
            <div className="shopping-stat-top">
              <span className="shopping-stat-icon">
                <Heart size={19} />
              </span>
              <span className="shopping-stat-label">COLLECTION</span>
            </div>
            <strong>{wishlist.length}</strong>
            <p>Total wishlist items</p>
          </article>

          <article className="shopping-stat-card">
            <div className="shopping-stat-top">
              <span className="shopping-stat-icon">
                <CircleDollarSign size={19} />
              </span>
              <span className="shopping-stat-label">ESTIMATE</span>
            </div>
            <strong>{formatPrice(estimatedTotal)}</strong>
            <p>Pending wishlist value</p>
          </article>

          <article className="shopping-stat-card">
            <div className="shopping-stat-top">
              <span className="shopping-stat-icon">
                <Sparkles size={19} />
              </span>
              <span className="shopping-stat-label">PRIORITY</span>
            </div>
            <strong>{highPriorityCount}</strong>
            <p>High priority pieces</p>
          </article>

          <article className="shopping-stat-card">
            <div className="shopping-stat-top">
              <span className="shopping-stat-icon">
                <PackageCheck size={19} />
              </span>
              <span className="shopping-stat-label">WARDROBE</span>
            </div>
            <strong>{acquiredCount}</strong>
            <p>Items acquired</p>
          </article>
        </section>

        <section className="shopping-overview-grid">
          <article className="shopping-budget-card">
            <div className="shopping-card-heading">
              <div>
                <span className="shopping-section-label">
                  YOUR FINANCES
                </span>
                <h2>Monthly budget</h2>
              </div>
              <span className="shopping-heading-icon">
                <Wallet size={21} />
              </span>
            </div>

            <div className="shopping-budget-numbers">
              <div>
                <span>Spent this month</span>
                <strong>{formatPrice(monthlySpent)}</strong>
              </div>
              <div className="budget-remaining">
                <span>Remaining</span>
                <strong>{formatPrice(remainingBudget)}</strong>
              </div>
            </div>

            <div className="shopping-progress-track">
              <div
                className={`shopping-progress-fill ${
                  monthlySpent > monthlyBudget ? "over-budget" : ""
                }`}
                style={{ width: `${budgetPercent}%` }}
              />
            </div>

            <div className="shopping-budget-footer">
              <span>
                {Math.round(budgetPercent)}% of monthly budget used
              </span>
              <span>Budget: {formatPrice(monthlyBudget)}</span>
            </div>

            <Link to="/budget-tracker" className="shopping-text-link">
              Open Budget Tracker <ArrowRight size={15} />
            </Link>
          </article>

          <article className="shopping-insight-card">
            <div className="shopping-card-heading">
              <div>
                <span className="shopping-section-label">
                  YOUR SHOPPING INSIGHT
                </span>
                <h2>Smart priorities</h2>
              </div>
              <span className="shopping-heading-icon">
                <TrendingUp size={21} />
              </span>
            </div>

            {topPriorityItems.length > 0 ? (
              <div className="shopping-priority-list">
                {topPriorityItems.map((item) => (
                  <div className="shopping-priority-row" key={item.id}>
                    <span className="shopping-priority-emoji">
                      {emojiByCategory[item.category] || "👕"}
                    </span>
                    <div className="shopping-priority-info">
                      <strong>{item.name}</strong>
                      <span>{item.category}</span>
                    </div>
                    <span className={priorityClass(item.priority)}>
                      {item.priority}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="shopping-insight-empty">
                <Sparkles size={22} />
                <p>Add wishlist items to see your shopping priorities.</p>
              </div>
            )}
          </article>
        </section>

        <section className="shopping-category-strip">
          <div className="shopping-category-heading">
            <div>
              <span className="shopping-section-label">
                YOUR STYLE INTERESTS
              </span>
              <h2>Shopping by category</h2>
            </div>
            <span className="shopping-category-total">
              {pendingItems.length} active items
            </span>
          </div>

          <div className="shopping-category-grid">
            {categories.map((category) => {
              const count = pendingItems.filter(
                (item) => item.category === category
              ).length;

              return (
                <button
                  key={category}
                  className="shopping-category-card"
                  onClick={() => {
                    setSearch("");
                    setActiveFilter("All");
                    document
                      .getElementById("shopping-collection")
                      ?.scrollIntoView({ behavior: "smooth" });
                    setSearch(category);
                  }}
                >
                  <span>{emojiByCategory[category]}</span>
                  <strong>{category}</strong>
                  <small>
                    {count} {count === 1 ? "piece" : "pieces"}
                  </small>
                </button>
              );
            })}
          </div>
        </section>

        {showForm && (
          <section className="shopping-form-section">
            <div className="shopping-form-heading">
              <div>
                <span className="shopping-section-label">
                  {editingId ? "UPDATE YOUR COLLECTION" : "A NEW FIND"}
                </span>
                <h2>
                  {editingId ? "Edit wishlist item" : "Add something you love"}
                </h2>
                <p>Keep the details handy for your next shopping trip.</p>
              </div>
              <button
                className="shopping-close-button"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="shopping-form-grid">
                <label>
                  Item name
                  <input
                    type="text"
                    placeholder="e.g. Linen blazer"
                    value={newItem.name}
                    onChange={(e) =>
                      setNewItem({ ...newItem, name: e.target.value })
                    }
                    required
                  />
                </label>

                <label>
                  Category
                  <select
                    value={newItem.category}
                    onChange={(e) =>
                      setNewItem({ ...newItem, category: e.target.value })
                    }
                  >
                    {categories.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Color
                  <input
                    type="text"
                    placeholder="e.g. Sage green"
                    value={newItem.color}
                    onChange={(e) =>
                      setNewItem({ ...newItem, color: e.target.value })
                    }
                    required
                  />
                </label>

                <label>
                  Estimated price (₹)
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 1500"
                    value={newItem.price}
                    onChange={(e) =>
                      setNewItem({ ...newItem, price: e.target.value })
                    }
                  />
                </label>

                <label>
                  Priority
                  <select
                    value={newItem.priority}
                    onChange={(e) =>
                      setNewItem({ ...newItem, priority: e.target.value })
                    }
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </label>

                <label>
                  Status
                  <select
                    value={newItem.status}
                    onChange={(e) =>
                      setNewItem({ ...newItem, status: e.target.value })
                    }
                  >
                    <option>Planned</option>
                    <option>Interested</option>
                    <option>Acquired</option>
                  </select>
                </label>
              </div>

              <label className="shopping-notes-label">
                Notes
                <textarea
                  rows="3"
                  placeholder="Why do you want this piece? Add any details..."
                  value={newItem.notes}
                  onChange={(e) =>
                    setNewItem({ ...newItem, notes: e.target.value })
                  }
                />
              </label>

              <div className="shopping-form-actions">
                <button type="submit" className="shopping-primary-button">
                  {editingId ? <Pencil size={17} /> : <Plus size={18} />}
                  {editingId ? "Save Changes" : "Save to Wishlist"}
                </button>
                <button
                  type="button"
                  className="shopping-cancel-button"
                  onClick={closeForm}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="shopping-collection" id="shopping-collection">
          <div className="shopping-collection-heading">
            <div>
              <span className="shopping-section-label">
                THE PIECES YOU LOVE
              </span>
              <h2>Your shopping list.</h2>
              <p>
                {plannedCount} planned · {interestedCount} interested ·{" "}
                {acquiredCount} acquired
              </p>
            </div>

            <button
              className="shopping-add-small"
              onClick={() => {
                closeForm();
                setShowForm(true);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              <Plus size={17} />
              Add item
            </button>
          </div>

          <div className="shopping-toolbar">
            <div className="shopping-search">
              <Search size={18} />
              <input
                placeholder="Search by name, color or category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button onClick={() => setSearch("")} aria-label="Clear search">
                  <X size={16} />
                </button>
              )}
            </div>

            <label className="shopping-sort">
              <ArrowUpDown size={16} />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="priority">Priority</option>
                <option value="newest">Recently added</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="name">Name</option>
              </select>
            </label>
          </div>

          <div className="shopping-filters">
            <SlidersHorizontal size={16} />
            {[
              "All",
              "High Priority",
              "Planned",
              "Interested",
              "Acquired",
            ].map((filter) => (
              <button
                key={filter}
                className={
                  activeFilter === filter
                    ? "shopping-filter active"
                    : "shopping-filter"
                }
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          {filteredItems.length > 0 ? (
            <div className="shopping-item-grid">
              {filteredItems.map((item) => (
                <article className="shopping-item-card" key={item.id}>
                  <div className="shopping-item-visual">
                    <span className="shopping-item-emoji">
                      {emojiByCategory[item.category] || "👕"}
                    </span>

                    <span className={priorityClass(item.priority)}>
                      {item.priority} priority
                    </span>

                    <div className="shopping-item-actions">
                      <button
                        onClick={() => startEdit(item)}
                        aria-label={`Edit ${item.name}`}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => deleteItem(item.id)}
                        aria-label={`Delete ${item.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="shopping-item-content">
                    <div className="shopping-item-title">
                      <span>{item.category}</span>
                      <h3>{item.name}</h3>
                    </div>

                    <p className="shopping-item-color">
                      <span className="shopping-color-dot" />
                      {item.color || "Color not specified"}
                    </p>

                    <div className="shopping-item-price">
                      <span>Estimated price</span>
                      <strong>
                        {item.price
                          ? formatPrice(item.price)
                          : "Not specified"}
                      </strong>
                    </div>

                    {item.notes && (
                      <p className="shopping-item-notes">{item.notes}</p>
                    )}

                    <div className="shopping-item-controls">
                      <label>
                        Status
                        <select
                          value={item.status}
                          onChange={(e) =>
                            updateStatus(item.id, e.target.value)
                          }
                          disabled={item.movedToWardrobe}
                        >
                          <option>Planned</option>
                          <option>Interested</option>
                          <option>Acquired</option>
                        </select>
                      </label>

                      <label>
                        Priority
                        <select
                          value={item.priority}
                          onChange={(e) =>
                            updatePriority(item.id, e.target.value)
                          }
                        >
                          <option>Low</option>
                          <option>Medium</option>
                          <option>High</option>
                        </select>
                      </label>
                    </div>

                    {item.movedToWardrobe ? (
                      <div className="shopping-item-complete">
                        <CheckCircle2 size={17} />
                        Added to your wardrobe
                      </div>
                    ) : item.status === "Acquired" ? (
                      <button
                        className="shopping-move-button"
                        onClick={() => moveToWardrobe(item)}
                      >
                        <Shirt size={17} />
                        Add to My Wardrobe
                      </button>
                    ) : (
                      <div className="shopping-item-waiting">
                        {item.status === "Interested" ? (
                          <Heart size={16} />
                        ) : (
                          <Clock3 size={16} />
                        )}
                        {item.status === "Interested"
                          ? "One of your favorites"
                          : "Saved for later"}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="shopping-empty">
              <div className="shopping-empty-icon">
                <ShoppingBag size={34} />
              </div>
              <h3>
                {wishlist.length === 0
                  ? "Your next favorite starts here."
                  : "No matching pieces found."}
              </h3>
              <p>
                {wishlist.length === 0
                  ? "Add something to your wishlist and start planning your collection."
                  : "Try another search or change your filters."}
              </p>
              {wishlist.length === 0 && (
                <button
                  className="shopping-primary-button"
                  onClick={() => setShowForm(true)}
                >
                  <Plus size={18} />
                  Add your first item
                </button>
              )}
            </div>
          )}
        </section>

        <section className="shopping-bottom-note">
          <span>
            <Sparkles size={22} />
          </span>
          <div>
            <strong>Thoughtful choices. Personal style.</strong>
            <p>
              Build a wardrobe that feels like you, one considered piece at a time.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Wishlist;

