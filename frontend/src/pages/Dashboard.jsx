
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  Shirt,
  Sparkles,
  Heart,
  Settings,
  Plus,
  Search,
  ImagePlus,
  Trash2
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
  "All", "Tops", "Bottoms", "Dresses", "Shoes", "Accessories"
];

function Dashboard() {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem("stylesync-wardrobe");
    return saved ? JSON.parse(saved) : initialItems;
  });

  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem("stylesync-favorites");
    return saved ? JSON.parse(saved) : [];
  });

  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [imagePreview, setImagePreview] = useState("");

  const [newItem, setNewItem] = useState({
    name: "",
    category: "Tops",
    color: "",
    image: "",
  });

  useEffect(() => {
    localStorage.setItem("stylesync-wardrobe", JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem("stylesync-favorites", JSON.stringify(favorites));
  }, [favorites]);

  function handleImageUpload(e) {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 700 * 1024) {
      alert("Please choose an image smaller than 700 KB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setImagePreview(reader.result);
      setNewItem((prev) => ({
        ...prev,
        image: reader.result,
      }));
    };

    reader.readAsDataURL(file);
  }

  function addItem(e) {
    e.preventDefault();

    const item = {
      ...newItem,
      id: Date.now(),
      emoji: "👕",
    };

    setItems((prev) => [...prev, item]);

    setNewItem({
      name: "",
      category: "Tops",
      color: "",
      image: "",
    });

    setImagePreview("");
    setShowForm(false);
  }

  function toggleFavorite(id) {
    setFavorites((prev) =>
      prev.includes(id)
        ? prev.filter((itemId) => itemId !== id)
        : [...prev, id]
    );
  }

  function deleteItem(id) {
    setItems((prev) => prev.filter((item) => item.id !== id));
    setFavorites((prev) => prev.filter((itemId) => itemId !== id));
  }

  const filteredItems = items.filter((item) => {
    const matchesCategory =
      activeCategory === "All" || item.category === activeCategory;

    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2 className="dashboard-logo">
          StyleSync<span>.</span>
        </h2>

        <p className="sidebar-label">MENU</p>

        <a className="side-link active" href="#overview">
          <LayoutDashboard size={19} /> Overview
        </a>

        <a className="side-link" href="#wardrobe">
          <Shirt size={19} /> My Wardrobe
        </a>

        <Link className="side-link" to="/outfit-studio">
          <Sparkles size={19} /> Outfit Studio
        </Link>

        <a className="side-link" href="#wardrobe">
          <Heart size={19} /> Favorites ({favorites.length})
        </a>

        <div className="sidebar-bottom">
          <a className="side-link" href="#overview">
            <Settings size={19} /> Settings
          </a>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="welcome-label">YOUR PERSONAL SPACE</p>
            <h1>My Wardrobe</h1>
            <p>Everything you own, beautifully organized.</p>
          </div>

          <button
            className="add-button"
            onClick={() => setShowForm(!showForm)}
          >
            <Plus size={18} /> Add Clothing
          </button>
        </header>

        <section className="stats-grid" id="overview">
          <div className="stat-card">
            <span>Total Items</span>
            <h2>{items.length}</h2>
            <p>Pieces in your wardrobe</p>
          </div>

          <div className="stat-card">
            <span>Categories</span>
            <h2>{new Set(items.map(item => item.category)).size}</h2>
            <p>Different clothing types</p>
          </div>

          <div className="stat-card">
            <span>Colors</span>
            <h2>{new Set(items.map(item => item.color.toLowerCase())).size}</h2>
            <p>Colors in your collection</p>
          </div>
        </section>

        {showForm && (
          <form className="add-form" onSubmit={addItem}>
            <h2>Add a new clothing item</h2>

            <input
              placeholder="Clothing name"
              value={newItem.name}
              onChange={(e) =>
                setNewItem({ ...newItem, name: e.target.value })
              }
              required
            />

            <select
              value={newItem.category}
              onChange={(e) =>
                setNewItem({ ...newItem, category: e.target.value })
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
                setNewItem({ ...newItem, color: e.target.value })
              }
              required
            />

            <label className="upload-label">
              <ImagePlus size={19} />
              Upload clothing image
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
              />
            </label>

            {imagePreview && (
              <div className="image-preview">
                <img src={imagePreview} alt="Clothing preview" />
                <button
                  type="button"
                  onClick={() => {
                    setImagePreview("");
                    setNewItem((prev) => ({ ...prev, image: "" }));
                  }}
                >
                  Remove image
                </button>
              </div>
            )}

            <div className="form-actions">
              <button type="submit" className="add-button">
                Save Item
              </button>

              <button
                type="button"
                className="cancel-button"
                onClick={() => {
                  setShowForm(false);
                  setImagePreview("");
                  setNewItem({
                    name: "",
                    category: "Tops",
                    color: "",
                    image: "",
                  });
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <section className="wardrobe-section" id="wardrobe">
          <div className="wardrobe-heading">
            <div>
              <h2>Your Collection</h2>
              <p>Explore and organize your clothing.</p>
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

          <div className="clothing-grid">
            {filteredItems.map(item => (
              <article className="clothing-card" key={item.id}>
                <div className="clothing-image">
                  {item.image ? (
                    <img src={item.image} alt={item.name} />
                  ) : (
                    <span>{item.emoji}</span>
                  )}
                </div>

                <div className="clothing-details">
                  <div>
                    <h3>{item.name}</h3>
                    <p>{item.category} · {item.color}</p>
                  </div>

                  <div className="card-actions">
                    <button
                      className="favorite-button"
                      onClick={() => toggleFavorite(item.id)}
                      aria-label="Toggle favorite"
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

                    <button
                      className="delete-button"
                      onClick={() => deleteItem(item.id)}
                      aria-label="Delete clothing item"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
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


