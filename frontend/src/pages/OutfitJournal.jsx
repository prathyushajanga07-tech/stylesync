
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Clock,
  Plus,
  Trash2,
  Shirt,
  Sparkles,
  Heart,
  X,
  Bookmark,
  PenLine,
} from "lucide-react";
import { Link } from "react-router-dom";
import { readStorage, writeStorage } from "../utils/storage";
import "./OutfitJournal.css";

const HISTORY_KEY = "stylesync-outfit-history";

const getToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDate = (dateString) => {
  if (!dateString) return "Date not available";

  const [year, month, day] = dateString.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

function OutfitJournal() {
  const [wardrobe] = useState(() => {
    const saved = readStorage("stylesync-wardrobe", []);
    return Array.isArray(saved) ? saved : [];
  });

  const [savedOutfits] = useState(() => {
    const saved = readStorage("stylesync-outfits", []);
    return Array.isArray(saved) ? saved : [];
  });

  const [entries, setEntries] = useState(() => {
    const saved = readStorage(HISTORY_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });

  const [showForm, setShowForm] = useState(false);
  const [selectedOutfit, setSelectedOutfit] = useState("");
  const [wornDate, setWornDate] = useState(getToday());
  const [occasion, setOccasion] = useState("Casual");
  const [notes, setNotes] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    writeStorage(HISTORY_KEY, entries);
  }, [entries]);

  const getOutfitItems = (outfit) => {
    const outfitItems =
      outfit.items ||
      outfit.selectedItems ||
      outfit.clothingItems ||
      [];

    return outfitItems.map((item) => {
      if (typeof item === "object" && item !== null) {
        return {
          id: item.id,
          name: item.name || "Wardrobe item",
          category: item.category || "Other",
          color: item.color || "",
          emoji: item.emoji || "👕",
          image: item.image || item.imageUrl || item.imagePreview || "",
        };
      }

      const wardrobeItem = wardrobe.find(
        (wardrobeItem) => String(wardrobeItem.id) === String(item)
      );

      return wardrobeItem
        ? {
            id: wardrobeItem.id,
            name: wardrobeItem.name,
            category: wardrobeItem.category || "Other",
            color: wardrobeItem.color || "",
            emoji: wardrobeItem.emoji || "👕",
            image:
              wardrobeItem.image ||
              wardrobeItem.imageUrl ||
              wardrobeItem.imagePreview ||
              "",
          }
        : null;
    }).filter(Boolean);
  };

  const handleAddEntry = (event) => {
    event.preventDefault();

    const outfit = savedOutfits.find(
      (item) => String(item.id) === String(selectedOutfit)
    );

    if (!outfit || !wornDate) return;

    const newEntry = {
      id: Date.now(),
      outfitName: outfit.name || "My Outfit",
      occasion,
      date: wornDate,
      notes: notes.trim(),
      items: getOutfitItems(outfit),
    };

    setEntries((previous) => [newEntry, ...previous]);

    setSelectedOutfit("");
    setWornDate(getToday());
    setOccasion("Casual");
    setNotes("");
    setShowForm(false);
  };

  const deleteEntry = (id) => {
    setEntries((previous) =>
      previous.filter((entry) => entry.id !== id)
    );
  };

  const sortedEntries = useMemo(() => {
    return [...entries]
      .filter((entry) => {
        const query = search.toLowerCase();

        return (
          (entry.outfitName || "").toLowerCase().includes(query) ||
          (entry.occasion || "").toLowerCase().includes(query) ||
          (entry.notes || "").toLowerCase().includes(query)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [entries, search]);

  const uniqueOutfits = new Set(
    entries.map((entry) => entry.outfitName)
  ).size;

  const latestEntry = [...entries].sort((a, b) =>
    b.date.localeCompare(a.date)
  )[0];

  return (
    <div className="journal-page">
      <header className="journal-header">
        <Link to="/dashboard" className="journal-back">
          <ArrowLeft size={18} />
          Back to Wardrobe
        </Link>

        <div className="journal-brand">
          <BookOpen size={24} />
          <span>StyleSync<span className="journal-brand-dot">.</span></span>
        </div>

        <button
          className="journal-add-button"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? <X size={18} /> : <Plus size={18} />}
          {showForm ? "Close" : "Add an entry"}
        </button>
      </header>

      <main className="journal-main">
        <section className="journal-hero">
          <div className="journal-hero-text">
            <span className="journal-eyebrow">
              <Sparkles size={15} />
              YOUR PERSONAL STYLE DIARY
            </span>

            <h1>
              Every outfit tells
              <br />
              <span>a story.</span>
            </h1>

            <p>
              Keep track of the looks you love, remember special
              occasions, and build your own style story.
            </p>

            <button
              className="journal-hero-button"
              onClick={() => setShowForm(true)}
            >
              <PenLine size={17} />
              Record an outfit
            </button>
          </div>

          <div className="journal-hero-art">
            <div className="journal-art-circle">
              <Shirt size={76} strokeWidth={1.1} />
            </div>
            <div className="journal-art-note">
              <Heart size={16} />
              Your style, your memories.
            </div>
          </div>
        </section>

        <section className="journal-stats">
          <article className="journal-stat-card">
            <div className="journal-stat-icon">
              <BookOpen size={21} />
            </div>
            <div>
              <span>Total entries</span>
              <strong>{entries.length}</strong>
            </div>
          </article>

          <article className="journal-stat-card">
            <div className="journal-stat-icon">
              <Sparkles size={21} />
            </div>
            <div>
              <span>Unique outfits</span>
              <strong>{uniqueOutfits}</strong>
            </div>
          </article>

          <article className="journal-stat-card">
            <div className="journal-stat-icon">
              <Clock size={21} />
            </div>
            <div>
              <span>Latest entry</span>
              <strong className="journal-latest-stat">
                {latestEntry ? formatDate(latestEntry.date) : "Not yet"}
              </strong>
            </div>
          </article>
        </section>

        {showForm && (
          <section className="journal-form-section">
            <div className="journal-form-heading">
              <div>
                <span className="journal-eyebrow">NEW MEMORY</span>
                <h2>Record your outfit</h2>
                <p>Save a look from your collection to your journal.</p>
              </div>

              <button
                className="journal-close-button"
                onClick={() => setShowForm(false)}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            {savedOutfits.length === 0 ? (
              <div className="journal-no-outfits">
                <Shirt size={30} />
                <h3>No saved outfits yet</h3>
                <p>
                  Create and save an outfit in Outfit Studio first.
                  Then you can add it to your journal.
                </p>
                <Link to="/outfit-studio" className="journal-form-submit">
                  Go to Outfit Studio
                </Link>
              </div>
            ) : (
              <form onSubmit={handleAddEntry} className="journal-form">
                <div className="journal-form-field">
                  <label htmlFor="journal-outfit">Choose an outfit</label>
                  <select
                    id="journal-outfit"
                    value={selectedOutfit}
                    onChange={(event) => setSelectedOutfit(event.target.value)}
                    required
                  >
                    <option value="">Select a saved outfit</option>
                    {savedOutfits.map((outfit, index) => (
                      <option key={outfit.id ?? index} value={outfit.id}>
                        {outfit.name || `Outfit ${index + 1}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="journal-form-row">
                  <div className="journal-form-field">
                    <label htmlFor="journal-date">Date worn</label>
                    <input
                      id="journal-date"
                      type="date"
                      value={wornDate}
                      max={getToday()}
                      onChange={(event) => setWornDate(event.target.value)}
                      required
                    />
                  </div>

                  <div className="journal-form-field">
                    <label htmlFor="journal-occasion">Occasion</label>
                    <select
                      id="journal-occasion"
                      value={occasion}
                      onChange={(event) => setOccasion(event.target.value)}
                    >
                      {[
                        "Casual",
                        "College",
                        "Work",
                        "Party",
                        "Wedding",
                        "Vacation",
                        "Other",
                      ].map((item) => (
                        <option key={item} value={item}>{item}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="journal-form-field">
                  <label htmlFor="journal-notes">Personal notes</label>
                  <textarea
                    id="journal-notes"
                    rows="4"
                    placeholder="Add a memory, styling idea, or anything you want to remember..."
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                  />
                </div>

                <button type="submit" className="journal-form-submit">
                  <Bookmark size={17} />
                  Save to my journal
                </button>
              </form>
            )}
          </section>
        )}

        <section className="journal-history-section">
          <div className="journal-history-heading">
            <div>
              <span className="journal-eyebrow">YOUR STYLE STORY</span>
              <h2>Outfit history</h2>
              <p>All your recorded looks, in one place.</p>
            </div>

            <div className="journal-search">
              <input
                type="search"
                placeholder="Search your journal..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>

          {sortedEntries.length === 0 ? (
            <div className="journal-empty">
              <div className="journal-empty-icon">
                <CalendarDays size={36} />
              </div>
              <h3>
                {entries.length === 0
                  ? "Your style story starts here"
                  : "No matching entries"}
              </h3>
              <p>
                {entries.length === 0
                  ? "Record your first outfit and start collecting your style memories."
                  : "Try another search term to find your outfit memories."}
              </p>
              {entries.length === 0 && (
                <button
                  className="journal-form-submit"
                  onClick={() => setShowForm(true)}
                >
                  <Plus size={17} />
                  Add your first entry
                </button>
              )}
            </div>
          ) : (
            <div className="journal-entry-list">
              {sortedEntries.map((entry) => (
                <article className="journal-entry-card" key={entry.id}>
                  <div className="journal-entry-date">
                    <CalendarDays size={17} />
                    <span>{formatDate(entry.date)}</span>
                  </div>

                  <div className="journal-entry-content">
                    <div className="journal-entry-top">
                      <div>
                        <span className="journal-occasion">
                          {entry.occasion || "Personal"}
                        </span>
                        <h3>{entry.outfitName}</h3>
                      </div>

                      <button
                        className="journal-delete-button"
                        onClick={() => deleteEntry(entry.id)}
                        aria-label={`Delete ${entry.outfitName}`}
                        title="Delete entry"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>

                    <div className="journal-item-list">
                      {(entry.items || []).map((item, index) => (
                        <div
                          className="journal-item-chip"
                          key={`${item.id ?? item.name}-${index}`}
                        >
                          {item.image ? (
                            <img src={item.image} alt={item.name} />
                          ) : (
                            <span className="journal-item-emoji">
                              {item.emoji || "👕"}
                            </span>
                          )}
                          <span>{item.name}</span>
                        </div>
                      ))}
                    </div>

                    {entry.notes && (
                      <div className="journal-entry-notes">
                        <PenLine size={15} />
                        <p>{entry.notes}</p>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="journal-footer">
        <span>StyleSync<span className="journal-brand-dot">.</span></span>
        <p>Your wardrobe, your memories, your story.</p>
      </footer>
    </div>
  );
}

export default OutfitJournal;
