import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Shirt,
  Sparkles,
  Droplets,
  Sun,
  Wrench,
  Clock,
  Plus,
  X,
  Search,
  CheckCircle2,
  CalendarDays,
  Save,
  WashingMachine,
} from "lucide-react";
import { readStorage, writeStorage } from "../utils/storage";
import "./WardrobeCare.css";

const WARDROBE_KEY = "stylesync-wardrobe";
const CARE_KEY = "stylesync-care";

const statuses = [
  "Clean",
  "Needs Washing",
  "Drying",
  "Needs Repair",
];

const statusIcons = {
  Clean: CheckCircle2,
  "Needs Washing": WashingMachine,
  Drying: Sun,
  "Needs Repair": Wrench,
};

const emptyForm = {
  itemId: "",
  status: "Clean",
  instructions: "",
  notes: "",
};

function WardrobeCare() {
  const [wardrobe, setWardrobe] = useState([]);
  const [careRecords, setCareRecords] = useState({});
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    const items = readStorage(WARDROBE_KEY, []);
    const records = readStorage(CARE_KEY, {});

    setWardrobe(Array.isArray(items) ? items : []);
    setCareRecords(
      records && typeof records === "object" && !Array.isArray(records)
        ? records
        : {}
    );
  }, []);

  const saveRecords = (updated) => {
    const saved = writeStorage(CARE_KEY, updated);

    if (saved) {
      setCareRecords(updated);
    }

    return saved;
  };

  const getCare = (itemId) =>
    careRecords[String(itemId)] || {
      status: "Clean",
      instructions: "",
      notes: "",
      history: [],
    };

  const stats = useMemo(() => {
    const counts = {
      Clean: 0,
      "Needs Washing": 0,
      Drying: 0,
      "Needs Repair": 0,
    };

    wardrobe.forEach((item) => {
      const status = getCare(item.id).status;
      counts[status] = (counts[status] || 0) + 1;
    });

    return counts;
  }, [wardrobe, careRecords]);

  const filteredItems = wardrobe.filter((item) => {
    const care = getCare(item.id);
    const matchesSearch = `${item.name} ${item.category || ""} ${item.color || ""}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter = filter === "All" || care.status === filter;

    return matchesSearch && matchesFilter;
  });

  const openForm = (item) => {
    const care = getCare(item.id);

    setForm({
      itemId: String(item.id),
      status: care.status,
      instructions: care.instructions || "",
      notes: care.notes || "",
    });

    setShowForm(true);
  };

  const handleSave = (event) => {
    event.preventDefault();

    const item = wardrobe.find(
      (entry) => String(entry.id) === form.itemId
    );

    if (!item) return;

    const previous = getCare(item.id);
    const statusChanged = previous.status !== form.status;
    const historyEntry = {
      id: Date.now(),
      action: statusChanged
        ? `Status changed to ${form.status}`
        : "Care details updated",
      date: new Date().toISOString(),
    };

    const updated = {
      ...careRecords,
      [String(item.id)]: {
        status: form.status,
        instructions: form.instructions.trim(),
        notes: form.notes.trim(),
        history: [historyEntry, ...(previous.history || [])].slice(0, 20),
      },
    };

    if (saveRecords(updated)) {
      setShowForm(false);
      setForm(emptyForm);
    }
  };

  const markClean = (item) => {
    const previous = getCare(item.id);

    const updated = {
      ...careRecords,
      [String(item.id)]: {
        ...previous,
        status: "Clean",
        history: [
          {
            id: Date.now(),
            action: "Marked as clean",
            date: new Date().toISOString(),
          },
          ...(previous.history || []),
        ].slice(0, 20),
      },
    };

    saveRecords(updated);
  };

  const recentHistory = wardrobe
    .flatMap((item) =>
      (getCare(item.id).history || []).map((entry) => ({
        ...entry,
        itemName: item.name,
      }))
    )
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  return (
    <div className="care-page">
      <header className="care-header">
        <Link to="/dashboard" className="care-back">
          <ArrowLeft size={18} />
          Dashboard
        </Link>

        <div className="care-brand">
          <div className="care-brand-icon">
            <Sparkles size={20} />
          </div>
          <span>StyleSync</span>
        </div>

        <span className="care-header-label">WARDROBE CARE</span>
      </header>

      <main className="care-main">
        <section className="care-hero">
          <div className="care-hero-content">
            <span className="care-eyebrow">
              <Sparkles size={14} />
              YOUR WARDROBE, WELL CARED FOR
            </span>

            <h1>
              Give your clothes
              <br />
              a little <em>extra care.</em>
            </h1>

            <p>
              Keep track of washing, drying, repairs and care instructions
              for every piece in your wardrobe.
            </p>

            <button
              className="care-primary-btn"
              onClick={() => {
                if (wardrobe.length > 0) openForm(wardrobe[0]);
              }}
              disabled={wardrobe.length === 0}
            >
              <Plus size={17} />
              Update care status
            </button>
          </div>

          <div className="care-hero-art">
            <div className="care-art-circle">
              <Shirt size={92} strokeWidth={1} />
            </div>
            <div className="care-art-tag">
              <Droplets size={17} />
              <span>Carefully maintained</span>
            </div>
          </div>
        </section>

        <section className="care-stats">
          <div className="care-stat-card">
            <span className="care-stat-icon">
              <Shirt size={19} />
            </span>
            <div>
              <strong>{wardrobe.length}</strong>
              <span>Total items</span>
            </div>
          </div>

          <div className="care-stat-card">
            <span className="care-stat-icon clean">
              <CheckCircle2 size={19} />
            </span>
            <div>
              <strong>{stats.Clean}</strong>
              <span>Clean</span>
            </div>
          </div>

          <div className="care-stat-card">
            <span className="care-stat-icon washing">
              <WashingMachine size={19} />
            </span>
            <div>
              <strong>{stats["Needs Washing"]}</strong>
              <span>Needs washing</span>
            </div>
          </div>

          <div className="care-stat-card">
            <span className="care-stat-icon repair">
              <Wrench size={19} />
            </span>
            <div>
              <strong>{stats["Needs Repair"]}</strong>
              <span>Needs repair</span>
            </div>
          </div>
        </section>

        <section className="care-section">
          <div className="care-section-heading">
            <div>
              <span className="care-eyebrow">TAKE CARE OF YOUR COLLECTION</span>
              <h2>Your wardrobe care</h2>
              <p>Manage the care status of each clothing item.</p>
            </div>
          </div>

          <div className="care-toolbar">
            <div className="care-search">
              <Search size={17} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search your wardrobe..."
              />
            </div>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="All">All items</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {wardrobe.length === 0 ? (
            <div className="care-empty">
              <Shirt size={42} />
              <h3>Your wardrobe is waiting</h3>
              <p>Add clothing items to your Digital Wardrobe first.</p>
              <Link to="/dashboard" className="care-primary-btn">
                Go to wardrobe
              </Link>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="care-empty">
              <Search size={36} />
              <h3>No matching items</h3>
              <p>Try changing your search or status filter.</p>
            </div>
          ) : (
            <div className="care-item-grid">
              {filteredItems.map((item) => {
                const care = getCare(item.id);
                const StatusIcon = statusIcons[care.status] || Shirt;

                return (
                  <article className="care-item-card" key={item.id}>
                    <div className="care-item-visual">
                      {item.image ? (
                        <img src={item.image} alt={item.name} />
                      ) : (
                        <span>{item.emoji || "👕"}</span>
                      )}
                      <span className={`care-status status-${care.status.toLowerCase().replaceAll(" ", "-")}`}>
                        <StatusIcon size={13} />
                        {care.status}
                      </span>
                    </div>

                    <div className="care-item-info">
                      <div className="care-item-title">
                        <div>
                          <h3>{item.name}</h3>
                          <p>
                            {item.category || "Clothing"}
                            {item.color ? ` · ${item.color}` : ""}
                          </p>
                        </div>
                      </div>

                      {care.instructions ? (
                        <p className="care-instructions">
                          <Droplets size={14} />
                          {care.instructions}
                        </p>
                      ) : (
                        <p className="care-no-instructions">
                          No care instructions added yet.
                        </p>
                      )}

                      <div className="care-item-actions">
                        <button onClick={() => openForm(item)}>
                          <Save size={15} />
                          Manage care
                        </button>

                        {care.status !== "Clean" && (
                          <button
                            className="care-clean-btn"
                            onClick={() => markClean(item)}
                            title="Mark as clean"
                          >
                            <CheckCircle2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="care-history-section">
          <div className="care-section-heading">
            <div>
              <span className="care-eyebrow">YOUR RECENT ACTIVITY</span>
              <h2>Care history</h2>
              <p>A little record of how you maintain your wardrobe.</p>
            </div>
          </div>

          {recentHistory.length === 0 ? (
            <div className="care-history-empty">
              <Clock size={25} />
              <p>Your care activity will appear here.</p>
            </div>
          ) : (
            <div className="care-history-list">
              {recentHistory.map((entry) => (
                <div className="care-history-entry" key={entry.id}>
                  <div className="care-history-icon">
                    <CalendarDays size={17} />
                  </div>
                  <div>
                    <strong>{entry.action}</strong>
                    <span>{entry.itemName}</span>
                  </div>
                  <time>
                    {new Date(entry.date).toLocaleDateString()}
                  </time>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="care-tip">
          <div className="care-tip-icon">
            <Sparkles size={22} />
          </div>
          <div>
            <span>STYLECARE NOTE</span>
            <h3>Every fabric deserves its own routine.</h3>
            <p>
              Always check the garment's care label before washing or
              ironing. Different fabrics may need different care.
            </p>
          </div>
        </section>
      </main>

      {showForm && (
        <div
          className="care-modal-overlay"
          onClick={() => setShowForm(false)}
        >
          <div
            className="care-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="care-modal-header">
              <div>
                <span className="care-eyebrow">WARDROBE MAINTENANCE</span>
                <h2>Update care details</h2>
              </div>
              <button
                className="care-close-btn"
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <label>
                Clothing item
                <select
                  value={form.itemId}
                  onChange={(event) =>
                    setForm({ ...form, itemId: event.target.value })
                  }
                  required
                >
                  {wardrobe.map((item) => (
                    <option key={item.id} value={String(item.id)}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Current care status
                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm({ ...form, status: event.target.value })
                  }
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Care instructions
                <textarea
                  value={form.instructions}
                  onChange={(event) =>
                    setForm({ ...form, instructions: event.target.value })
                  }
                  placeholder="Example: Hand wash gently, air dry..."
                  rows={3}
                />
              </label>

              <label>
                Personal notes
                <textarea
                  value={form.notes}
                  onChange={(event) =>
                    setForm({ ...form, notes: event.target.value })
                  }
                  placeholder="Add any maintenance notes..."
                  rows={3}
                />
              </label>

              <div className="care-modal-actions">
                <button
                  type="button"
                  className="care-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="care-primary-btn">
                  <Save size={16} />
                  Save care details
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default WardrobeCare;
