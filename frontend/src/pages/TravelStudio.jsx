
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Luggage,
  Plus,
  MapPin,
  CalendarDays,
  CloudSun,
  Cloud,
  CloudRain,
  Snowflake,
  Trash2,
  Pencil,
  Check,
  X,
  Shirt,
  PackageCheck,
  Plane,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./TravelStudio.css";
import { readStorage, writeStorage } from "../utils/storage";

const TRIPS_KEY = "stylesync-trips";

const weatherOptions = [
  { value: "Sunny", icon: CloudSun },
  { value: "Cloudy", icon: Cloud },
  { value: "Rainy", icon: CloudRain },
  { value: "Cold", icon: Snowflake },
];

const formatDate = (date) => {
  if (!date) return "";
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getOutfitItems = (outfit, wardrobe) => {
  const rawItems =
    outfit.items ||
    outfit.selectedItems ||
    outfit.clothingItems ||
    [];

  return rawItems.map((item) => {
    if (typeof item === "object" && item !== null) {
      return item;
    }

    return wardrobe.find(
      (piece) => String(piece.id) === String(item)
    );
  }).filter(Boolean);
};

function TravelStudio() {
  const [trips, setTrips] = useState(() => {
    const savedTrips = readStorage(TRIPS_KEY, []);
    return Array.isArray(savedTrips) ? savedTrips : [];
  });

  const [wardrobe] = useState(() => {
    const savedWardrobe = readStorage("stylesync-wardrobe", []);
    return Array.isArray(savedWardrobe) ? savedWardrobe : [];
  });

  const [outfits] = useState(() => {
    const savedOutfits = readStorage("stylesync-outfits", []);
    return Array.isArray(savedOutfits) ? savedOutfits : [];
  });

  const [selectedTripId, setSelectedTripId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingTripId, setEditingTripId] = useState(null);
  const [packingSelection, setPackingSelection] = useState("");

  const emptyForm = {
    name: "",
    destination: "",
    startDate: "",
    endDate: "",
    weather: "Sunny",
    notes: "",
  };

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    writeStorage(TRIPS_KEY, trips);
  }, [trips]);

  const selectedTrip = trips.find(
    (trip) => trip.id === selectedTripId
  );

  const tripDays = useMemo(() => {
    if (!selectedTrip?.startDate || !selectedTrip?.endDate) {
      return [];
    }

    const dates = [];
    const current = new Date(`${selectedTrip.startDate}T00:00:00`);
    const end = new Date(`${selectedTrip.endDate}T00:00:00`);

    while (current <= end && dates.length < 60) {
      dates.push(
       `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, "0")}-${String(current.getDate()).padStart(2, "0")}`
      );
      current.setDate(current.getDate() + 1);
    }

    return dates;
  }, [selectedTrip]);

  const openCreateForm = () => {
    setEditingTripId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (trip) => {
    setEditingTripId(trip.id);
    setForm({
      name: trip.name,
      destination: trip.destination,
      startDate: trip.startDate,
      endDate: trip.endDate,
      weather: trip.weather,
      notes: trip.notes || "",
    });
    setShowForm(true);
  };

  const saveTrip = (event) => {
    event.preventDefault();

    if (
      !form.name.trim() ||
      !form.destination.trim() ||
      !form.startDate ||
      !form.endDate
    ) {
      return;
    }

    if (form.endDate < form.startDate) {
      alert("The return date must be on or after the departure date.");
      return;
    }

    if (editingTripId) {
      setTrips((previous) =>
        previous.map((trip) =>
          trip.id === editingTripId
            ? { ...trip, ...form }
            : trip
        )
      );
    } else {
      const newTrip = {
        id: `trip-${Date.now()}`,
        ...form,
        packing: [],
        dailyPlans: {},
        createdAt: new Date().toISOString(),
      };

      setTrips((previous) => [newTrip, ...previous]);
      setSelectedTripId(newTrip.id);
    }

    setShowForm(false);
    setEditingTripId(null);
    setForm(emptyForm);
  };

  const deleteTrip = (tripId) => {
    if (!window.confirm("Delete this trip and its packing list?")) {
      return;
    }

    setTrips((previous) =>
      previous.filter((trip) => trip.id !== tripId)
    );

    if (selectedTripId === tripId) {
      setSelectedTripId(null);
    }
  };

  const updateTrip = (tripId, changes) => {
    setTrips((previous) =>
      previous.map((trip) =>
        trip.id === tripId ? { ...trip, ...changes } : trip
      )
    );
  };

  const assignOutfit = (date, outfitId) => {
    if (!selectedTrip) return;

    updateTrip(selectedTrip.id, {
      dailyPlans: {
        ...(selectedTrip.dailyPlans || {}),
        [date]: outfitId,
      },
    });
  };

  const addPackingItem = () => {
    if (!selectedTrip || !packingSelection) return;

    const alreadyAdded = (selectedTrip.packing || []).some(
      (entry) => String(entry.itemId) === String(packingSelection)
    );

    if (alreadyAdded) {
      setPackingSelection("");
      return;
    }

    updateTrip(selectedTrip.id, {
      packing: [
        ...(selectedTrip.packing || []),
        {
          itemId: packingSelection,
          packed: false,
        },
      ],
    });

    setPackingSelection("");
  };

  const togglePacked = (itemId) => {
    if (!selectedTrip) return;

    updateTrip(selectedTrip.id, {
      packing: (selectedTrip.packing || []).map((entry) =>
        String(entry.itemId) === String(itemId)
          ? { ...entry, packed: !entry.packed }
          : entry
      ),
    });
  };

  const removePackingItem = (itemId) => {
    if (!selectedTrip) return;

    updateTrip(selectedTrip.id, {
      packing: (selectedTrip.packing || []).filter(
        (entry) => String(entry.itemId) !== String(itemId)
      ),
    });
  };

  const packingItems = (selectedTrip?.packing || []).map((entry) => ({
    ...entry,
    item: wardrobe.find(
      (piece) => String(piece.id) === String(entry.itemId)
    ),
  })).filter((entry) => entry.item);

  const packedCount = packingItems.filter(
    (entry) => entry.packed
  ).length;

  const packingProgress = packingItems.length
    ? Math.round((packedCount / packingItems.length) * 100)
    : 0;

  const getTripDuration = (trip) => {
    if (!trip.startDate || !trip.endDate) return 0;

    const start = new Date(`${trip.startDate}T00:00:00`);
    const end = new Date(`${trip.endDate}T00:00:00`);

    return Math.round((end - start) / 86400000) + 1;
  };

  const WeatherIcon =
    weatherOptions.find(
      (option) => option.value === selectedTrip?.weather
    )?.icon || CloudSun;

  return (
    <div className="travel-page">
      <header className="travel-header">
        <Link to="/dashboard" className="travel-back">
          <ArrowLeft size={18} />
          Back to Wardrobe
        </Link>

        <div className="travel-brand">
          <Luggage size={23} />
          <span>StyleSync<span>.</span></span>
        </div>

        <Link to="/outfit-studio" className="travel-studio-link">
          <Shirt size={17} />
          Outfit Studio
        </Link>
      </header>

      <main className="travel-main">
        <section className="travel-hero">
          <div className="travel-hero-copy">
            <span className="travel-eyebrow">
              <Plane size={15} />
              YOUR NEXT ADVENTURE STARTS HERE
            </span>

            <h1>
              Pack smart.
              <br />
              <span>Travel in style.</span>
            </h1>

            <p>
              Plan your travel outfits, organize your wardrobe
              essentials and keep your packing list in one place.
            </p>

            <button
              className="travel-primary-button"
              onClick={openCreateForm}
            >
              <Plus size={18} />
              Plan a new trip
            </button>
          </div>

          <div className="travel-hero-art">
            <div className="travel-art-circle">
              <Luggage size={75} strokeWidth={1.2} />
            </div>
            <span className="travel-art-label">READY WHEN YOU ARE</span>
          </div>
        </section>

        <section className="travel-overview">
          <div className="travel-overview-card">
            <span>Total trips</span>
            <strong>{trips.length}</strong>
          </div>
          <div className="travel-overview-card">
            <span>Wardrobe items</span>
            <strong>{wardrobe.length}</strong>
          </div>
          <div className="travel-overview-card">
            <span>Saved outfits</span>
            <strong>{outfits.length}</strong>
          </div>
        </section>

        {showForm && (
          <section className="travel-form-panel">
            <div className="travel-panel-heading">
              <div>
                <span className="travel-eyebrow">TRIP DETAILS</span>
                <h2>{editingTripId ? "Edit your trip" : "Create a new trip"}</h2>
              </div>
              <button
                className="travel-icon-button"
                onClick={() => setShowForm(false)}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveTrip}>
              <div className="travel-form-grid">
                <label>
                  Trip name
                  <input
                    value={form.name}
                    onChange={(event) =>
                      setForm({ ...form, name: event.target.value })
                    }
                    placeholder="e.g. Summer getaway"
                    required
                  />
                </label>

                <label>
                  Destination
                  <input
                    value={form.destination}
                    onChange={(event) =>
                      setForm({ ...form, destination: event.target.value })
                    }
                    placeholder="e.g. Goa"
                    required
                  />
                </label>

                <label>
                  Departure date
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(event) =>
                      setForm({ ...form, startDate: event.target.value })
                    }
                    required
                  />
                </label>

                <label>
                  Return date
                  <input
                    type="date"
                    min={form.startDate || undefined}
                    value={form.endDate}
                    onChange={(event) =>
                      setForm({ ...form, endDate: event.target.value })
                    }
                    required
                  />
                </label>

                <label className="travel-weather-field">
                  Expected weather
                  <select
                    value={form.weather}
                    onChange={(event) =>
                      setForm({ ...form, weather: event.target.value })
                    }
                  >
                    {weatherOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.value}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="travel-notes-field">
                  Trip notes
                  <textarea
                    rows="3"
                    value={form.notes}
                    onChange={(event) =>
                      setForm({ ...form, notes: event.target.value })
                    }
                    placeholder="Anything you want to remember for this trip..."
                  />
                </label>
              </div>

              <div className="travel-form-actions">
                <button
                  type="button"
                  className="travel-cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="travel-primary-button">
                  <Check size={17} />
                  {editingTripId ? "Save changes" : "Create trip"}
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="travel-trips-section">
          <div className="travel-section-heading">
            <div>
              <span className="travel-eyebrow">YOUR ADVENTURES</span>
              <h2>My trips</h2>
              <p>Your travel plans, all in one place.</p>
            </div>
            <button
              className="travel-outline-button"
              onClick={openCreateForm}
            >
              <Plus size={17} />
              New trip
            </button>
          </div>

          {trips.length === 0 ? (
            <div className="travel-empty">
              <div><Luggage size={38} /></div>
              <h3>No trips planned yet</h3>
              <p>
                Create your first trip to start planning outfits
                and organizing your packing list.
              </p>
              <button
                className="travel-primary-button"
                onClick={openCreateForm}
              >
                <Plus size={17} />
                Create my first trip
              </button>
            </div>
          ) : (
            <div className="travel-trip-grid">
              {trips.map((trip) => {
                const packed = (trip.packing || []).filter(
                  (entry) => entry.packed
                ).length;
                const total = (trip.packing || []).length;
                const progress = total
                  ? Math.round((packed / total) * 100)
                  : 0;

                return (
                  <article
                    className={
                      selectedTripId === trip.id
                        ? "travel-trip-card selected"
                        : "travel-trip-card"
                    }
                    key={trip.id}
                  >
                    <div className="travel-trip-card-top">
                      <span className="travel-trip-icon">
                        <Luggage size={22} />
                      </span>
                      <div className="travel-trip-actions">
                        <button
                          onClick={() => openEditForm(trip)}
                          title="Edit trip"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => deleteTrip(trip.id)}
                          title="Delete trip"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    <h3>{trip.name}</h3>
                    <p className="travel-trip-destination">
                      <MapPin size={14} />
                      {trip.destination}
                    </p>

                    <div className="travel-trip-date">
                      <CalendarDays size={15} />
                      {formatDate(trip.startDate)} – {formatDate(trip.endDate)}
                    </div>

                    <div className="travel-trip-meta">
                      <span>{getTripDuration(trip)} days</span>
                      <span>{trip.weather}</span>
                    </div>

                    <div className="travel-trip-progress">
                      <div>
                        <span>Packing progress</span>
                        <strong>{progress}%</strong>
                      </div>
                      <div className="travel-progress-track">
                        <span style={{ width: `${progress}%` }} />
                      </div>
                    </div>

                    <button
                      className="travel-view-button"
                      onClick={() => {
                        setSelectedTripId(trip.id);
                        setShowForm(false);
                      }}
                    >
                      {selectedTripId === trip.id
                        ? "Viewing trip"
                        : "Open trip"}
                      <ArrowLeft size={16} />
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {selectedTrip && (
          <section className="travel-trip-detail">
            <div className="travel-detail-heading">
              <div>
                <span className="travel-eyebrow">TRIP WORKSPACE</span>
                <h2>{selectedTrip.name}</h2>
                <p>
                  <MapPin size={14} />
                  {selectedTrip.destination}
                </p>
              </div>
              <button
                className="travel-icon-button"
                onClick={() => setSelectedTripId(null)}
                aria-label="Close trip details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="travel-detail-summary">
              <div>
                <WeatherIcon size={22} />
                <span>{selectedTrip.weather} preference</span>
              </div>
              <div>
                <CalendarDays size={22} />
                <span>{tripDays.length} travel days</span>
              </div>
              <div>
                <PackageCheck size={22} />
                <span>{packedCount} of {packingItems.length} packed</span>
              </div>
            </div>

            {selectedTrip.notes && (
              <div className="travel-trip-notes">
                <strong>Trip notes</strong>
                <p>{selectedTrip.notes}</p>
              </div>
            )}

            <div className="travel-detail-grid">
              <section className="travel-detail-panel">
                <div className="travel-panel-heading">
                  <div>
                    <span className="travel-eyebrow">DAILY OUTFITS</span>
                    <h3>Plan your looks</h3>
                  </div>
                  <Shirt size={22} />
                </div>

                {tripDays.length === 0 ? (
                  <p className="travel-muted">
                    Add valid trip dates to plan daily outfits.
                  </p>
                ) : (
                  <div className="travel-day-list">
                    {tripDays.map((date, index) => {
                      const assignedId =
                        selectedTrip.dailyPlans?.[date] || "";

                      const assignedOutfit = outfits.find(
                        (outfit, outfitIndex) =>
                          String(outfit.id ?? `outfit-${outfitIndex}`) ===
                          String(assignedId)
                      );

                      return (
                        <div className="travel-day-row" key={date}>
                          <div className="travel-day-date">
                            <span>DAY {index + 1}</span>
                            <strong>{formatDate(date)}</strong>
                          </div>

                          <select
                            value={assignedId}
                            onChange={(event) =>
                              assignOutfit(date, event.target.value)
                            }
                          >
                            <option value="">Choose a saved outfit</option>
                            {outfits.map((outfit, outfitIndex) => (
                              <option
                                key={outfit.id ?? outfitIndex}
                                value={String(outfit.id ?? `outfit-${outfitIndex}`)}
                              >
                                {outfit.name || `Outfit ${outfitIndex + 1}`}
                              </option>
                            ))}
                          </select>

                          {assignedOutfit && (
                            <span className="travel-assigned-label">
                              <Check size={14} />
                              Assigned
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {outfits.length === 0 && (
                  <p className="travel-muted">
                    Save outfits in Outfit Studio to assign them to your trip.
                  </p>
                )}
              </section>

              <section className="travel-detail-panel">
                <div className="travel-panel-heading">
                  <div>
                    <span className="travel-eyebrow">PACKING CHECKLIST</span>
                    <h3>What to pack</h3>
                  </div>
                  <PackageCheck size={22} />
                </div>

                <div className="travel-packing-progress">
                  <div>
                    <strong>{packingProgress}%</strong>
                    <span>{packedCount} / {packingItems.length} items packed</span>
                  </div>
                  <div className="travel-progress-track">
                    <span style={{ width: `${packingProgress}%` }} />
                  </div>
                </div>

                <div className="travel-add-packing">
                  <select
                    value={packingSelection}
                    onChange={(event) =>
                      setPackingSelection(event.target.value)
                    }
                  >
                    <option value="">Select wardrobe item</option>
                    {wardrobe.map((item, index) => (
                      <option
                        key={item.id ?? index}
                        value={String(item.id ?? index)}
                        disabled={packingItems.some(
                          (entry) =>
                            String(entry.itemId) === String(item.id ?? index)
                        )}
                      >
                        {item.name || `Item ${index + 1}`}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={addPackingItem}
                    disabled={!packingSelection}
                    aria-label="Add packing item"
                  >
                    <Plus size={18} />
                  </button>
                </div>

                {packingItems.length === 0 ? (
                  <div className="travel-packing-empty">
                    <Shirt size={27} />
                    <p>Add items from your digital wardrobe.</p>
                  </div>
                ) : (
                  <div className="travel-packing-list">
                    {packingItems.map((entry) => (
                      <div
                        className={
                          entry.packed
                            ? "travel-packing-item packed"
                            : "travel-packing-item"
                        }
                        key={entry.itemId}
                      >
                        <label>
                          <input
                            type="checkbox"
                            checked={entry.packed}
                            onChange={() => togglePacked(entry.itemId)}
                          />
                          <span className="travel-packing-emoji">
                            {entry.item.emoji || "👕"}
                          </span>
                          <span>{entry.item.name}</span>
                        </label>

                        <button
                          onClick={() => removePackingItem(entry.itemId)}
                          aria-label={`Remove ${entry.item.name}`}
                        >
                          <X size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {wardrobe.length === 0 && (
                  <p className="travel-muted">
                    Add clothing to your Digital Wardrobe first.
                  </p>
                )}
              </section>
            </div>
          </section>
        )}
      </main>

      <footer className="travel-footer">
        <strong>StyleSync<span>.</span></strong>
        <p>Every journey deserves a little style.</p>
      </footer>
    </div>
  );
}

export default TravelStudio;
