
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Shirt,
  Sparkles,
  Heart,
  Settings,
  Plus,
  Search,
} from "lucide-react";
import "./Dashboard.css";

const initialItems = [
  { id: 1, name: "Classic White Shirt", category: "Tops", color: "White", emoji: "👔" },
  { id: 2, name: "Blue Denim Jeans", category: "Bottoms", color: "Blue", emoji: "👖" },
  { id: 3, name: "Floral Summer Dress", category: "Dresses", color: "Floral", emoji: "👗" },
  { id: 4, name: "Casual Sneakers", category: "Shoes", color: "White", emoji: "👟" },
  { id: 5, name: "Beige Knit Sweater", category: "Tops", color: "Beige", emoji: "🧥" },
  { id: 6, name: "Black Handbag", category: "Accessories", color: "Black", emoji: "👜" },
];

const categories = [
  "All",
  "Tops",
  "Bottoms",
  "Dresses",
  "Shoes",
  "Accessories",
];

function Dashboard() {
  // Load wardrobe from localStorage
  const [items, setItems] = useState(() => {
    const savedItems = localStorage.getItem("stylesync-wardrobe");
    return savedItems ? JSON.parse(savedItems) : initialItems;
  });

  // Category and search states
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  // New clothing item state
  const [newItem, setNewItem] = useState({
    name: "",
    category: "Tops",
    color: "",
  });

  // Load saved favorites
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem("stylesync-favorites");
    return saved ? JSON.parse(saved) : [];
  });

  // Save wardrobe whenever items change
  useEffect(() => {
    localStorage.setItem(
      "stylesync-wardrobe",
      JSON.stringify(items)
    );
  }, [items]);

  // Save favorites whenever favorites change
  useEffect(() => {
    localStorage.setItem(
      "stylesync-favorites",
      JSON.stringify(favorites)
    );
  }, [favorites]);

  // Filter clothing by category and search
  const filteredItems = items.filter((item) => {
    const matchesCategory =
      activeCategory === "All" ||
      item.category === activeCategory;

    const matchesSearch = item.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  // Add new clothing
  function addItem(e) {
    e.preventDefault();

    const item = {
      ...newItem,
      id: Date.now(),
      emoji: "👕",
    };

    setItems([...items, item]);

    setNewItem({
      name: "",
      category: "Tops",
      color: "",
    });

    setShowForm(false);
  }

  // Add or remove favorites
  function toggleFavorite(id) {
    setFavorites((prev) =>
      prev.includes(id)
        ? prev.filter((itemId) => itemId !== id)
        : [...prev, id]
    );
  }

  return (
    <div className="dashboard">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <h2 className="dashboard-logo">
          StyleSync<span>.</span>
        </h2>

        <p className="sidebar-label">MENU</p>

        <a className="side-link active" href="#overview">
          <LayoutDashboard size={19} />
          Overview
        </a>

        <a className="side-link" href="#wardrobe">
          <Shirt size={19} />
          My Wardrobe
        </a>

        <a className="side-link" href="#studio">
          <Sparkles size={19} />
          Outfit Studio
        </a>

        <a className="side-link" href="#favorites">
          <Heart size={19} />
          Favorites ({favorites.length})
        </a>

        <div className="sidebar-bottom">
          <a className="side-link" href="#settings">
            <Settings size={19} />
            Settings
          </a>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        {/* HEADER */}
        <header className="dashboard-header">
          <div>
            <p className="welcome-label">
              YOUR PERSONAL SPACE
            </p>

            <h1>My Wardrobe</h1>

            <p>
              Everything you own, beautifully organized.
            </p>
          </div>

          <button
            className="add-button"
            onClick={() => setShowForm(!showForm)}
          >
            <Plus size={18} />
            Add Clothing
          </button>
        </header>

        {/* STATISTICS */}
        <section className="stats-grid" id="overview">

          <div className="stat-card">
            <span>Total Items</span>
            <h2>{items.length}</h2>
            <p>Pieces in your wardrobe</p>
          </div>

          <div className="stat-card">
            <span>Categories</span>
            <h2>
              {new Set(items.map(item => item.category)).size}
            </h2>
            <p>Different clothing types</p>
          </div>

          <div className="stat-card">
            <span>Colors</span>
            <h2>
              {new Set(
                items.map(item => item.color.toLowerCase())
              ).size}
            </h2>
            <p>Colors in your collection</p>
          </div>

        </section>

        {/* ADD CLOTHING FORM */}
        {showForm && (
          <form className="add-form" onSubmit={addItem}>

            <h2>Add a new clothing item</h2>

            <input
              placeholder="Clothing name"
              value={newItem.name}
              onChange={(e) =>
                setNewItem({
                  ...newItem,
                  name: e.target.value,
                })
              }
              required
            />

            <select
              value={newItem.category}
              onChange={(e) =>
                setNewItem({
                  ...newItem,
                  category: e.target.value,
                })
              }
            >
              {categories.slice(1).map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <input
              placeholder="Color"
              value={newItem.color}
              onChange={(e) =>
                setNewItem({
                  ...newItem,
                  color: e.target.value,
                })
              }
              required
            />

            <div className="form-actions">

              <button
                type="submit"
                className="add-button"
              >
                Save Item
              </button>

              <button
                type="button"
                className="cancel-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

            </div>
          </form>
        )}

        {/* WARDROBE */}
        <section className="wardrobe-section" id="wardrobe">

          <div className="wardrobe-heading">

            <div>
              <h2>Your Collection</h2>
              <p>
                Explore and organize your clothing.
              </p>
            </div>

            <div className="search-box">
              <Search size={17} />

              <input
                placeholder="Search clothing..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

          </div>

          {/* CATEGORY FILTERS */}
          <div className="category-filters">

            {categories.map(category => (
              <button
                key={category}
                className={
                  activeCategory === category
                    ? "filter active-filter"
                    : "filter"
                }
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}

          </div>

          {/* CLOTHING CARDS */}
          <div className="clothing-grid">

            {filteredItems.map(item => (
              <article
                className="clothing-card"
                key={item.id}
              >

                <div className="clothing-image">
                  <span>{item.emoji}</span>
                </div>

                <div className="clothing-details">

                  <div>
                    <h3>{item.name}</h3>
                    <p>
                      {item.category} · {item.color}
                    </p>
                  </div>

                  <button
                    className="favorite-button"
                    onClick={() => toggleFavorite(item.id)}
                    aria-label={
                      favorites.includes(item.id)
                        ? "Remove from favorites"
                        : "Add to favorites"
                    }
                  >
                    <Heart
                      size={20}
                      fill={
                        favorites.includes(item.id)
                          ? "#a17c5d"
                          : "none"
                      }
                      color="#a17c5d"
                    />
                  </button>

                </div>

              </article>
            ))}

          </div>

          {filteredItems.length === 0 && (
            <p className="empty-message">
              No clothing items found. Try another search!
            </p>
          )}

        </section>

      </main>
    </div>
  );
}

export default Dashboard;

