
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Heart,
  History,
  Plus,
  Search,
  Shirt,
  Star,
  TrendingUp,
  Trash2,
  X,
  Sparkles,
} from "lucide-react";
import { readStorage, writeStorage } from "../utils/storage";
import "./OutfitTracker.css";

const OUTFITS_KEY = "stylesync-outfits";
const HISTORY_KEY = "stylesync-wear-history";

const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

function OutfitTracker() {
  const [outfits, setOutfits] = useState(() => {
    const data = readStorage(OUTFITS_KEY, []);
    return Array.isArray(data) ? data : [];
  });

  const [history, setHistory] = useState(() => {
    const data = readStorage(HISTORY_KEY, []);
    return Array.isArray(data) ? data : [];
  });

  const [showForm, setShowForm] = useState(false);
  const [selectedOutfit, setSelectedOutfit] = useState("");
  const [wearDate, setWearDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [rating, setRating] = useState(5);
  const [notes, setNotes] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  // Save wear history using centralized storage utility
  useEffect(() => {
    writeStorage(HISTORY_KEY, history);
  }, [history]);

  const outfitMap = useMemo(
    () =>
      new Map(
        outfits.map((outfit) => [String(outfit.id), outfit])
      ),
    [outfits]
  );

  // Search and rating filters
  const filteredHistory = useMemo(() => {
    return [...history]
      .filter((entry) => {
        const outfit = outfitMap.get(String(entry.outfitId));

        const name =
          entry.outfitName || outfit?.name || "Deleted outfit";

        const matchesSearch = name
          .toLowerCase()
          .includes(search.toLowerCase());

        const matchesFilter =
          filter === "All" || String(entry.rating) === filter;

        return matchesSearch && matchesFilter;
      })
      .sort((a, b) =>
        String(b.date || "").localeCompare(String(a.date || ""))
      );
  }, [history, outfitMap, search, filter]);

  // Find the most frequently worn outfit
  const mostWorn = useMemo(() => {
    const counts = {};

    history.forEach((entry) => {
      counts[entry.outfitId] =
        (counts[entry.outfitId] || 0) + 1;
    });

    const top = Object.entries(counts).sort(
      (a, b) => b[1] - a[1]
    )[0];

    if (!top) return null;

    const outfit = outfitMap.get(String(top[0]));

    return {
      name:
        outfit?.name ||
        history.find(
          (entry) => String(entry.outfitId) === String(top[0])
        )?.outfitName ||
        "Deleted outfit",
      count: top[1],
    };
  }, [history, outfitMap]);

  const currentMonth = new Date().toISOString().slice(0, 7);

  const monthCount = history.filter((entry) =>
    String(entry.date || "").startsWith(currentMonth)
  ).length;

  const averageRating = history.length
    ? (
        history.reduce(
          (sum, entry) => sum + Number(entry.rating || 0),
          0
        ) / history.length
      ).toFixed(1)
    : "0.0";

  // Add a new wear history entry
  const handleLogWear = (event) => {
    event.preventDefault();

    const outfit = outfitMap.get(String(selectedOutfit));

    if (!outfit || !wearDate) return;

    const entry = {
      id: `${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}`,
      outfitId: outfit.id,
      outfitName: outfit.name,
      date: wearDate,
      rating,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };

    setHistory((previous) => [entry, ...previous]);

    setSelectedOutfit("");
    setWearDate(new Date().toISOString().split("T")[0]);
    setRating(5);
    setNotes("");
    setShowForm(false);
  };

  // Delete a wear history entry
  const deleteEntry = (id) => {
    setHistory((previous) =>
      previous.filter((entry) => entry.id !== id)
    );
  };

  const getOutfitItems = (outfit) => {
    if (!outfit?.items?.length) {
      return "Outfit details unavailable";
    }

    return outfit.items
      .map(
        (item) =>
          item.name || item.category || "Clothing item"
      )
      .join(" · ");
  };

  return (
    <div className="wear-page">
      <div className="wear-container">
        <Link to="/dashboard" className="wear-back">
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <header className="wear-hero">
          <div>
            <span className="wear-eyebrow">
              <Sparkles size={14} /> YOUR STYLE JOURNEY
            </span>

            <h1>Outfit Wear Tracker</h1>

            <p>
              Every outfit tells a story. Keep track of the looks
              you love and the memories you make wearing them.
            </p>
          </div>

          <div className="wear-hero-icon">
            <Shirt size={55} strokeWidth={1.2} />
          </div>
        </header>

        {/* Statistics */}
        <section className="wear-stats">
          <div className="wear-stat-card">
            <div className="wear-stat-icon">
              <History size={21} />
            </div>

            <span>Total Wears</span>
            <strong>{history.length}</strong>
            <small>Outfit entries logged</small>
          </div>

          <div className="wear-stat-card">
            <div className="wear-stat-icon">
              <CalendarDays size={21} />
            </div>

            <span>This Month</span>
            <strong>{monthCount}</strong>
            <small>Wears recorded this month</small>
          </div>

          <div className="wear-stat-card">
            <div className="wear-stat-icon">
              <TrendingUp size={21} />
            </div>

            <span>Most Worn</span>

            <strong className="wear-stat-name">
              {mostWorn?.name || "—"}
            </strong>

            <small>
              {mostWorn
                ? `${mostWorn.count} times worn`
                : "No data yet"}
            </small>
          </div>

          <div className="wear-stat-card">
            <div className="wear-stat-icon">
              <Star size={21} />
            </div>

            <span>Average Rating</span>
            <strong>{averageRating} / 5</strong>
            <small>Your outfit ratings</small>
          </div>
        </section>

        {/* Wear History */}
        <section className="wear-main-card">
          <div className="wear-section-heading">
            <div>
              <span className="wear-eyebrow">
                YOUR OUTFIT DIARY
              </span>

              <h2>Wear History</h2>
              <p>Look back at the outfits you've worn.</p>
            </div>

            <button
              className="wear-primary-btn"
              onClick={() => setShowForm(true)}
            >
              <Plus size={18} />
              Log an Outfit
            </button>
          </div>

          {/* Search and filters */}
          <div className="wear-toolbar">
            <div className="wear-search">
              <Search size={17} />

              <input
                type="text"
                placeholder="Search outfits..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />
            </div>

            <select
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value)
              }
            >
              <option value="All">All Ratings</option>

              {[5, 4, 3, 2, 1].map((value) => (
                <option key={value} value={String(value)}>
                  {value} Stars
                </option>
              ))}
            </select>
          </div>

          {/* Empty state or history list */}
          {filteredHistory.length === 0 ? (
            <div className="wear-empty">
              <div className="wear-empty-icon">
                <Shirt size={34} />
              </div>

              <h3>
                {history.length === 0
                  ? "Your outfit diary starts here"
                  : "No matching entries"}
              </h3>

              <p>
                {history.length === 0
                  ? "Log your first outfit and start building your personal style history."
                  : "Try changing your search or rating filter."}
              </p>

              {history.length === 0 && (
                <button
                  className="wear-primary-btn"
                  onClick={() => setShowForm(true)}
                >
                  <Plus size={17} />
                  Log Your First Outfit
                </button>
              )}
            </div>
          ) : (
            <div className="wear-history-list">
              {filteredHistory.map((entry) => {
                const outfit = outfitMap.get(
                  String(entry.outfitId)
                );

                return (
                  <article
                    className="wear-history-item"
                    key={entry.id}
                  >
                    <div className="wear-history-icon">
                      <Shirt size={25} />
                    </div>

                    <div className="wear-history-details">
                      <h3>
                        {entry.outfitName ||
                          outfit?.name ||
                          "Deleted outfit"}
                      </h3>

                      <p>{getOutfitItems(outfit)}</p>

                      <div className="wear-history-meta">
                        <span>
                          <CalendarDays size={14} />
                          {formatDate(entry.date)}
                        </span>

                        <span className="wear-rating">
                          {Array.from(
                            { length: 5 },
                            (_, index) => (
                              <Star
                                key={index}
                                size={13}
                                fill={
                                  index < Number(entry.rating)
                                    ? "currentColor"
                                    : "none"
                                }
                              />
                            )
                          )}
                        </span>
                      </div>

                      {entry.notes && (
                        <p className="wear-note">
                          {entry.notes}
                        </p>
                      )}
                    </div>

                    <button
                      className="wear-delete-btn"
                      onClick={() => deleteEntry(entry.id)}
                      aria-label="Delete wear entry"
                      title="Delete entry"
                    >
                      <Trash2 size={17} />
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Most worn highlight */}
        {mostWorn && (
          <section className="wear-highlight">
            <div className="wear-highlight-icon">
              <Heart size={24} />
            </div>

            <div>
              <span>YOUR GO-TO LOOK</span>
              <h3>{mostWorn.name}</h3>

              <p>
                You've worn this outfit {mostWorn.count}{" "}
                {mostWorn.count === 1 ? "time" : "times"}.
                A favourite!
              </p>
            </div>
          </section>
        )}
      </div>

      {/* Log outfit modal */}
      {showForm && (
        <div
          className="wear-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowForm(false);
            }
          }}
        >
          <form
            className="wear-modal"
            onSubmit={handleLogWear}
          >
            <div className="wear-modal-heading">
              <div>
                <span className="wear-eyebrow">
                  ADD TO YOUR DIARY
                </span>

                <h2>Log an Outfit</h2>
              </div>

              <button
                type="button"
                className="wear-close-btn"
                onClick={() => setShowForm(false)}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <label>
              Choose an outfit

              <select
                value={selectedOutfit}
                onChange={(event) =>
                  setSelectedOutfit(event.target.value)
                }
                required
              >
                <option value="">
                  Select a saved outfit
                </option>

                {outfits.map((outfit) => (
                  <option
                    key={outfit.id}
                    value={String(outfit.id)}
                  >
                    {outfit.name}
                  </option>
                ))}
              </select>
            </label>

            {outfits.length === 0 && (
              <p className="wear-form-hint">
                You haven't saved any outfits yet. Create one
                in Outfit Studio first.
              </p>
            )}

            <label>
              Date worn

              <input
                type="date"
                value={wearDate}
                max={new Date().toISOString().split("T")[0]}
                onChange={(event) =>
                  setWearDate(event.target.value)
                }
                required
              />
            </label>

            <div className="wear-rating-field">
              <span>How did you like this outfit?</span>

              <div className="wear-rating-picker">
                {Array.from({ length: 5 }, (_, index) => (
                  <button
                    type="button"
                    key={index}
                    onClick={() => setRating(index + 1)}
                    aria-label={`Rate ${index + 1} stars`}
                    className={index < rating ? "active" : ""}
                  >
                    <Star
                      size={27}
                      fill="currentColor"
                    />
                  </button>
                ))}
              </div>

              <small>{rating} out of 5 stars</small>
            </div>

            <label>
              Personal notes (optional)

              <textarea
                rows="3"
                placeholder="Where did you wear it? How did it feel?"
                value={notes}
                onChange={(event) =>
                  setNotes(event.target.value)
                }
              />
            </label>

            <div className="wear-modal-actions">
              <button
                type="button"
                className="wear-secondary-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="wear-primary-btn"
                disabled={outfits.length === 0}
              >
                <Check size={17} />
                Save Entry
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default OutfitTracker;

