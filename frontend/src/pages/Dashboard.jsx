import { useState, useEffect, useMemo } from "react";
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
  Trash2,
  Palette,
  Droplets,
  CalendarDays,
  WandSparkles,
  BarChart3,
  TrendingUp,
  History,
  Layers,
  CheckCircle2,
  ShoppingBag,
  Wallet,
  Bell,
  Activity,
  Award,
  PieChart,
  Shirt as ShirtIcon,
  Menu,
  X,
} from "lucide-react";
import { Database } from "lucide-react";
import { readStorage, writeStorage } from "../utils/storage";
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
  "All", "Tops", "Bottoms", "Dresses", "Shoes", "Accessories",
];

const occasions = [
  "Casual", "College", "Work", "Party", "Wedding", "Vacation", "Other",
];

const STORAGE_KEYS = {
  wardrobe: "stylesync-wardrobe",
  favorites: "stylesync-favorites",
  outfits: "stylesync-outfits",
  calendar: "stylesync-outfit-calendar",
};

const colorHex = {
  white: "#f4f0e9",
  black: "#302b25",
  blue: "#547da9",
  beige: "#d6c1a5",
  brown: "#8b6044",
  red: "#b84e4e",
  green: "#718d68",
  pink: "#dba6b5",
  yellow: "#e6c45e",
  purple: "#9176a9",
  orange: "#d88a4c",
  grey: "#999999",
  gray: "#999999",
  navy: "#263d60",
  cream: "#eee4cf",
  olive: "#858653",
  tan: "#c49a6c",
  burgundy: "#74394b",
  "pastel pink": "#edc5ce",
  "denim blue": "#547da9",
  floral: "#d9b6a2",
  terracotta: "#bc765b",
};

const chartColors = [
  "#a17c5d",
  "#718d68",
  "#547da9",
  "#dba6b5",
  "#9176a9",
  "#d88a4c",
  "#858653",
];

const getDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

function Dashboard() {
  const [items, setItems] = useState(() => {
    const savedItems = readStorage(STORAGE_KEYS.wardrobe, initialItems);
    return Array.isArray(savedItems) ? savedItems : initialItems;
  });

  const [favorites, setFavorites] = useState(() => {
    const savedFavorites = readStorage(STORAGE_KEYS.favorites, []);
    return Array.isArray(savedFavorites) ? savedFavorites : [];
  });

  const [outfits, setOutfits] = useState(() => {
    const savedOutfits = readStorage(STORAGE_KEYS.outfits, []);
    return Array.isArray(savedOutfits) ? savedOutfits : [];
  });

  const [plans, setPlans] = useState(() => {
    const savedPlans = readStorage(STORAGE_KEYS.calendar, {});
    return savedPlans && typeof savedPlans === "object" && !Array.isArray(savedPlans)
      ? savedPlans
      : {};
  });

  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [imagePreview, setImagePreview] = useState("");
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const [newItem, setNewItem] = useState({
    name: "",
    category: "Tops",
    color: "",
    image: "",
  });

  useEffect(() => {
    writeStorage(STORAGE_KEYS.wardrobe, items);
  }, [items]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.favorites, favorites);
  }, [favorites]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.outfits, outfits);
  }, [outfits]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.calendar, plans);
  }, [plans]);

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

  // WARDROBE ANALYTICS
  const categoryStats = categories
    .slice(1)
    .map((category) => ({
      name: category,
      count: items.filter((item) => item.category === category).length,
    }))
    .filter((category) => category.count > 0)
    .sort((a, b) => b.count - a.count);

  const colorCounts = items.reduce((result, item) => {
    const color = String(item.color || "Unspecified").trim();
    const key = color.toLowerCase();

    if (!result[key]) {
      result[key] = { name: color, count: 0 };
    }

    result[key].count += 1;
    return result;
  }, {});

  const colorStats = Object.values(colorCounts).sort(
    (a, b) => b.count - a.count
  );

  const favoriteCount = items.filter((item) =>
    favorites.includes(item.id)
  ).length;

  const todayKey = getDateKey(new Date());
  const currentMonth = todayKey.slice(0, 7);

  const plannedEntries = Object.entries(plans || {}).filter(
    ([date, outfitId]) => date && outfitId
  );

  const monthlyPlans = plannedEntries.filter(([date]) =>
    date.startsWith(currentMonth)
  );

  const upcomingPlans = plannedEntries.filter(([date]) =>
    date >= todayKey
  );

  // OUTFIT USAGE ANALYTICS
  const usageData = useMemo(() => {
    const usageMap = new Map();

    outfits.forEach((outfit) => {
      const outfitItems = Array.isArray(outfit.items) ? outfit.items : [];
      const countedInThisOutfit = new Set();

      outfitItems.forEach((outfitItem) => {
        if (!outfitItem || outfitItem.id == null) return;

        const id = String(outfitItem.id);

        if (countedInThisOutfit.has(id)) return;
        countedInThisOutfit.add(id);

        const currentWardrobeItem = items.find(
          (item) => String(item.id) === id
        );

        const existing = usageMap.get(id);

        if (existing) {
          existing.count += 1;
        } else {
          usageMap.set(id, {
            item: currentWardrobeItem || outfitItem,
            count: 1,
          });
        }
      });
    });

    return [...usageMap.values()].sort(
      (a, b) => b.count - a.count
    );
  }, [items, outfits]);

  const usedWardrobeIds = new Set(
    usageData
      .filter((entry) =>
        items.some(
          (item) => String(item.id) === String(entry.item.id)
        )
      )
      .map((entry) => String(entry.item.id))
  );

  const usedItemCount = usedWardrobeIds.size;

  const utilizationPercentage = items.length
    ? Math.round((usedItemCount / items.length) * 100)
    : 0;

  const topUsedItems = usageData.slice(0, 5);

  const occasionStats = occasions
    .map((occasion) => ({
      name: occasion,
      count: outfits.filter(
        (outfit) => (outfit.occasion || "Other") === occasion
      ).length,
    }))
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.count - a.count);

  const outfitCategoryCounts = {};

  outfits.forEach((outfit) => {
    const outfitItems = Array.isArray(outfit.items) ? outfit.items : [];

    outfitItems.forEach((item) => {
      const category = item?.category || "Other";
      outfitCategoryCounts[category] =
        (outfitCategoryCounts[category] || 0) + 1;
    });
  });

  const outfitCategoryStats = Object.entries(outfitCategoryCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const totalOutfitPieces = usageData.reduce(
    (total, entry) => total + entry.count,
    0
  );

  const mostUsedCategory = categoryStats[0]?.name || "Not available";
  const mostCommonColor = colorStats[0]?.name || "Not available";
  const mostUsedItem = topUsedItems[0]?.item?.name || "No data yet";
  const mostPopularOccasion = occasionStats[0]?.name || "No data yet";

  const getColorStyle = (color) => {
    const normalized = String(color || "").toLowerCase().trim();
    return colorHex[normalized] || "#c9bba9";
  };

  const colorChartBackground = colorStats.length
    ? `conic-gradient(${colorStats.map((color, index) => {
        const start = colorStats
          .slice(0, index)
          .reduce((total, entry) => total + entry.count, 0);
        const end = start + color.count;
        const startPercent = (start / items.length) * 100;
        const endPercent = (end / items.length) * 100;
        const chartColor = getColorStyle(color.name);

        return `${chartColor} ${startPercent}% ${endPercent}%`;
      }).join(", ")})`
    : "#eee9e1";

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <Link to="/" className="dashboard-logo">
         StyleSync.
        </Link>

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

        <Link className="side-link" to="/color-harmony">
          <Palette size={19} /> Color Harmony
        </Link>

        <Link className="side-link" to="/outfit-calendar">
          <CalendarDays size={19} /> Outfit Calendar
        </Link>

        <Link className="side-link" to="/style-assistant">
          <WandSparkles size={19} /> Style Assistant
        </Link>

        <Link className="side-link" to="/wishlist">
          <ShoppingBag size={19} /> Wishlist
        </Link>

        <Link className="side-link" to="/outfit-tracker">
         <History size={19} /> Outfit Wear Tracker
        </Link> 

        <Link className="side-link" to="/notifications">
          <Bell size={19} /> Notifications
        </Link>

        <Link className="side-link" to="/budget-tracker">
          <Wallet size={19} /> Budget Tracker
        </Link>
        
        <Link className="side-link" to="/backup-center">
         <Database size={19} /> Backup Center
        </Link>

        <Link className="side-link" to="/wardrobe-care">
         <Droplets size={19} /> Wardrobe Care
        </Link>

        <a className="side-link" href="#wardrobe">
          <Heart size={19} /> Favorites ({favorites.length})
        </a>

        <div className="sidebar-bottom">
          <Link className="side-link" to="/settings">
            <Settings size={19} /> Settings
          </Link>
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
            <h2>{new Set(items.map((item) => item.category)).size}</h2>
            <p>Different clothing types</p>
          </div>

          <div className="stat-card">
            <span>Colors</span>
            <h2>
              {new Set(
                items.map((item) =>
                  String(item.color || "").toLowerCase()
                )
              ).size}
            </h2>
            <p>Colors in your collection</p>
          </div>
        </section>

        {/* WARDROBE INSIGHTS */}
        <section className="insights-section">
          <div className="insights-heading">
            <div>
              <p className="welcome-label">YOUR STYLE AT A GLANCE</p>
              <h2>Wardrobe Insights</h2>
              <p>Discover what makes up your personal collection.</p>
            </div>

            <div className="insights-heading-icon">
              <BarChart3 size={23} />
            </div>
          </div>

          <div className="insight-summary-grid">
            <article className="insight-summary-card">
              <div className="insight-summary-icon">
                <Shirt size={19} />
              </div>
              <span>Saved outfits</span>
              <strong>{outfits.length}</strong>
              <p>Combinations in Outfit Studio</p>
            </article>

            <article className="insight-summary-card">
              <div className="insight-summary-icon">
                <Heart size={19} />
              </div>
              <span>Favorite pieces</span>
              <strong>{favoriteCount}</strong>
              <p>Items you've marked as favorites</p>
            </article>

            <article className="insight-summary-card">
              <div className="insight-summary-icon">
                <CalendarDays size={19} />
              </div>
              <span>Planned this month</span>
              <strong>{monthlyPlans.length}</strong>
              <p>Dates with an assigned outfit</p>
            </article>

            <article className="insight-summary-card">
              <div className="insight-summary-icon">
                <CheckCircle2 size={19} />
              </div>
              <span>Upcoming plans</span>
              <strong>{upcomingPlans.length}</strong>
              <p>Today and future scheduled outfits</p>
            </article>
          </div>

          <div className="insights-detail-grid">
            <article className="insight-panel">
              <div className="insight-panel-heading">
                <div>
                  <span>01 / COLLECTION</span>
                  <h3>Category Breakdown</h3>
                </div>
                <Layers size={20} />
              </div>

              {categoryStats.length > 0 ? (
                <div className="category-analytics">
                  {categoryStats.map((category) => {
                    const percentage = Math.round(
                      (category.count / items.length) * 100
                    );

                    return (
                      <div
                        className="category-analytics-row"
                        key={category.name}
                      >
                        <div className="category-analytics-label">
                          <span>{category.name}</span>
                          <strong>{category.count} items</strong>
                        </div>

                        <div className="analytics-track">
                          <div
                            className="analytics-fill"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>

                        <span className="analytics-percentage">
                          {percentage}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="analytics-empty">
                  Add clothing to see your category breakdown.
                </p>
              )}

              <div className="insight-highlight">
                <TrendingUp size={17} />
                <span>
                  Your largest category is <strong>{mostUsedCategory}</strong>.
                </span>
              </div>
            </article>

            <article className="insight-panel">
              <div className="insight-panel-heading">
                <div>
                  <span>02 / COLOR STORY</span>
                  <h3>Your Color Palette</h3>
                </div>
                <Palette size={20} />
              </div>

              {colorStats.length > 0 ? (
                <>
                  <div className="color-chart-layout">
                    <div
                      className="color-donut"
                      style={{ background: colorChartBackground }}
                    >
                      <div className="color-donut-center">
                        <strong>{items.length}</strong>
                        <span>items</span>
                      </div>
                    </div>

                    <div className="color-chart-legend">
                      {colorStats.map((color) => (
                        <div
                          className="color-legend-item"
                          key={color.name}
                        >
                          <span
                            className="analytics-color-swatch"
                            style={{
                              background: getColorStyle(color.name),
                            }}
                          />
                          <span>{color.name}</span>
                          <strong>{color.count}</strong>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="insight-highlight">
                    <Palette size={17} />
                    <span>
                      Your most common color is{" "}
                      <strong>{mostCommonColor}</strong>.
                    </span>
                  </div>
                </>
              ) : (
                <p className="analytics-empty">
                  Add clothing to discover your color palette.
                </p>
              )}
            </article>
          </div>

          {/* MISSION 26: SMART OUTFIT ANALYTICS */}
          <div className="mission26-heading">
            <div>
              <p className="welcome-label">BEYOND YOUR WARDROBE</p>
              <h2>Your Outfit Analytics</h2>
              <p>See how your clothing becomes part of your saved looks.</p>
            </div>
            <div className="mission26-heading-icon">
              <Activity size={22} />
            </div>
          </div>

          <div className="analytics-metric-grid">
            <article className="analytics-metric-card">
              <div className="analytics-metric-top">
                <span>Wardrobe utilization</span>
                <PieChart size={19} />
              </div>
              <strong>{utilizationPercentage}%</strong>
              <div className="utilization-track">
                <div
                  className="utilization-fill"
                  style={{ width: `${utilizationPercentage}%` }}
                />
              </div>
              <p>
                {usedItemCount} of {items.length} wardrobe items appear in
                saved outfits.
              </p>
            </article>

            <article className="analytics-metric-card">
              <div className="analytics-metric-top">
                <span>Outfit combinations</span>
                <Layers size={19} />
              </div>
              <strong>{outfits.length}</strong>
              <p>Saved combinations in your personal collection.</p>
            </article>

            <article className="analytics-metric-card">
              <div className="analytics-metric-top">
                <span>Clothing appearances</span>
                <ShirtIcon size={19} />
              </div>
              <strong>{totalOutfitPieces}</strong>
              <p>Total clothing-item appearances across saved outfits.</p>
            </article>

            <article className="analytics-metric-card">
              <div className="analytics-metric-top">
                <span>Most popular occasion</span>
                <Award size={19} />
              </div>
              <strong className="metric-text-value">
                {mostPopularOccasion}
              </strong>
              <p>
                {occasionStats[0]?.count || 0} saved{" "}
                {(occasionStats[0]?.count || 0) === 1 ? "outfit" : "outfits"}{" "}
                for this occasion.
              </p>
            </article>
          </div>

          <div className="insights-detail-grid mission26-chart-grid">
            <article className="insight-panel">
              <div className="insight-panel-heading">
                <div>
                  <span>03 / OUTFIT COLLECTION</span>
                  <h3>Occasion Breakdown</h3>
                </div>
                <CalendarDays size={20} />
              </div>

              {occasionStats.length > 0 ? (
                <div className="occasion-analytics">
                  {occasionStats.map((occasion, index) => {
                    const percentage = Math.round(
                      (occasion.count / outfits.length) * 100
                    );

                    return (
                      <div className="occasion-analytics-row" key={occasion.name}>
                        <div className="occasion-analytics-label">
                          <span>{occasion.name}</span>
                          <strong>{occasion.count}</strong>
                        </div>
                        <div className="analytics-track">
                          <div
                            className="occasion-analytics-fill"
                            style={{
                              width: `${percentage}%`,
                              background:
                                chartColors[index % chartColors.length],
                            }}
                          />
                        </div>
                        <span className="analytics-percentage">
                          {percentage}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="analytics-empty">
                  Save your first outfit to see your occasion breakdown.
                </p>
              )}

              <div className="insight-highlight">
                <CalendarDays size={17} />
                <span>
                  Your most-used occasion is{" "}
                  <strong>{mostPopularOccasion}</strong>.
                </span>
              </div>
            </article>

            <article className="insight-panel">
              <div className="insight-panel-heading">
                <div>
                  <span>04 / STYLE COMBINATIONS</span>
                  <h3>Most-used Categories</h3>
                </div>
                <Layers size={20} />
              </div>

              {outfitCategoryStats.length > 0 ? (
                <div className="occasion-analytics">
                  {outfitCategoryStats.map((category, index) => {
                    const percentage = Math.round(
                      (category.count / totalOutfitPieces) * 100
                    );

                    return (
                      <div
                        className="occasion-analytics-row"
                        key={category.name}
                      >
                        <div className="occasion-analytics-label">
                          <span>{category.name}</span>
                          <strong>{category.count}</strong>
                        </div>
                        <div className="analytics-track">
                          <div
                            className="occasion-analytics-fill"
                            style={{
                              width: `${percentage}%`,
                              background:
                                chartColors[index % chartColors.length],
                            }}
                          />
                        </div>
                        <span className="analytics-percentage">
                          {percentage}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="analytics-empty">
                  Save outfits to discover which categories you combine most.
                </p>
              )}

              <div className="insight-highlight">
                <TrendingUp size={17} />
                <span>
                  {outfitCategoryStats.length > 0
                    ? `Your most-used outfit category is ${outfitCategoryStats[0].name}.`
                    : "Your outfit category insights will appear here."}
                </span>
              </div>
            </article>
          </div>

          {/* MOST USED CLOTHING */}
          <article className="insight-panel most-used-panel">
            <div className="insight-panel-heading">
              <div>
                <span>05 / YOUR GO-TO PIECES</span>
                <h3>Most-used Clothing Items</h3>
              </div>
              <Award size={20} />
            </div>

            {topUsedItems.length > 0 ? (
              <div className="most-used-list">
                {topUsedItems.map((entry, index) => (
                  <div className="most-used-row" key={entry.item.id}>
                    <div className="most-used-rank">
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <div className="most-used-image">
                      {entry.item.image ? (
                        <img
                          src={entry.item.image}
                          alt={entry.item.name}
                        />
                      ) : (
                        <span>{entry.item.emoji || "👕"}</span>
                      )}
                    </div>

                    <div className="most-used-info">
                      <strong>{entry.item.name || "Unnamed item"}</strong>
                      <span>
                        {entry.item.category || "Other"} ·{" "}
                        {entry.item.color || "Color not specified"}
                      </span>
                    </div>

                    <div className="most-used-count">
                      <strong>{entry.count}</strong>
                      <span>
                        {entry.count === 1 ? "outfit" : "outfits"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="analytics-empty">
                Your most-used clothing items will appear here after you save
                outfits in Outfit Studio.
              </p>
            )}

            <div className="insight-highlight">
              <Award size={17} />
              <span>
                Your most-used piece is <strong>{mostUsedItem}</strong>.
              </span>
            </div>
          </article>

          <div className="insights-footer-grid">
            <article className="insight-mini-panel">
              <div className="insight-mini-icon">
                <Heart size={19} />
              </div>
              <div>
                <span>YOUR FAVORITES</span>
                <h3>
                  {favoriteCount === 0
                    ? "Your favorites are waiting."
                    : `${favoriteCount} favorite ${favoriteCount === 1 ? "piece" : "pieces"} in your collection.`}
                </h3>
                <p>
                  Mark clothing items with the heart icon to keep your
                  favorite pieces close.
                </p>
              </div>
            </article>

            <article className="insight-mini-panel">
              <div className="insight-mini-icon">
                <CalendarDays size={19} />
              </div>
              <div>
                <span>YOUR STYLE SCHEDULE</span>
                <h3>
                  {upcomingPlans.length === 0
                    ? "Ready to plan your outfits?"
                    : `${upcomingPlans.length} upcoming outfit ${upcomingPlans.length === 1 ? "plan" : "plans"}.`}
                </h3>
                <p>
                  Keep your week organized with outfits assigned to calendar
                  dates.
                </p>
                <Link to="/outfit-calendar" className="insight-text-link">
                  Open Outfit Calendar <ArrowRightIcon />
                </Link>
              </div>
            </article>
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
              {categories.slice(1).map((category) => (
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
            {categories.map((category) => (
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
            {filteredItems.map((item) => (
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
                        fill={favorites.includes(item.id) ? "#a17c5d" : "none"}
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

      {/* MOBILE NAVIGATION */}
      <nav className="mobile-nav" aria-label="Mobile navigation">
        <a
          className="mobile-nav-link"
          href="#overview"
          onClick={() => setShowMobileMenu(false)}
        >
          <LayoutDashboard size={20} />
          <span>Overview</span>
        </a>

        <a
          className="mobile-nav-link"
          href="#wardrobe"
          onClick={() => setShowMobileMenu(false)}
        >
          <Shirt size={20} />
          <span>Wardrobe</span>
        </a>

        <Link
          className="mobile-nav-link"
          to="/outfit-studio"
          onClick={() => setShowMobileMenu(false)}
        >
          <Sparkles size={20} />
          <span>Studio</span>
        </Link>

        <Link
          className="mobile-nav-link"
          to="/outfit-calendar"
          onClick={() => setShowMobileMenu(false)}
        >
          <CalendarDays size={20} />
          <span>Calendar</span>
        </Link>

        <button
          type="button"
          className={`mobile-nav-link mobile-more-button ${
            showMobileMenu ? "mobile-nav-active" : ""
          }`}
          onClick={() => setShowMobileMenu((prev) => !prev)}
          aria-expanded={showMobileMenu}
          aria-controls="mobile-more-menu"
        >
          {showMobileMenu ? <X size={20} /> : <Menu size={20} />}
          <span>{showMobileMenu ? "Close" : "More"}</span>
        </button>
      </nav>

      {showMobileMenu && (
        <div className="mobile-menu-panel" id="mobile-more-menu">
          <p className="mobile-menu-heading">MORE FROM STYLESYNC</p>

          <Link to="/color-harmony" onClick={() => setShowMobileMenu(false)}>
            <Palette size={18} /> Color Harmony
          </Link>
          <Link to="/style-assistant" onClick={() => setShowMobileMenu(false)}>
            <WandSparkles size={18} /> Style Assistant
          </Link>
          <Link to="/wishlist" onClick={() => setShowMobileMenu(false)}>
            <ShoppingBag size={18} /> Wishlist
          </Link>
          <Link to="/outfit-tracker" onClick={() => setShowMobileMenu(false)}>
            <History size={18} /> Outfit Wear Tracker
          </Link>
          <Link to="/notifications" onClick={() => setShowMobileMenu(false)}>
            <Bell size={18} /> Notifications
          </Link>
          <Link to="/budget-tracker" onClick={() => setShowMobileMenu(false)}>
            <Wallet size={18} /> Budget Tracker
          </Link>
          <Link to="/backup-center" onClick={() => setShowMobileMenu(false)}>
            <Database size={18} /> Backup Center
          </Link>
          <Link to="/wardrobe-care" onClick={() => setShowMobileMenu(false)}>
            <Droplets size={18} /> Wardrobe Care
          </Link>
          <a href="#wardrobe" onClick={() => setShowMobileMenu(false)}>
            <Heart size={18} /> Favorites ({favorites.length})
          </a>
          <Link to="/settings" onClick={() => setShowMobileMenu(false)}>
            <Settings size={18} /> Settings
          </Link>
        </div>
      )}
    </div>
  );
}

function ArrowRightIcon() {
  return <TrendingUp size={14} />;
}

export default Dashboard;






