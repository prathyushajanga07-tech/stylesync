import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  Sparkles,
  Trash2,
  Shirt,
} from "lucide-react";
import { Link } from "react-router-dom";
import { readStorage, writeStorage } from "../utils/storage";
import "./OutfitCalendar.css";

const STORAGE_KEY = "stylesync-outfit-calendar";
const OUTFITS_KEY = "stylesync-outfits";

const isValidPlans = (value) =>
  value !== null &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  Object.entries(value).every(
    ([dateKey, outfitId]) =>
      /^\d{4}-\d{2}-\d{2}$/.test(dateKey) &&
      (typeof outfitId === "string" || typeof outfitId === "number")
  );

const getDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getMonday = (date) => {
  const result = new Date(date);
  const day = result.getDay();
  result.setDate(result.getDate() - (day === 0 ? 6 : day - 1));
  result.setHours(0, 0, 0, 0);
  return result;
};

const formatDate = (date) =>
  date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

const formatShortDate = (date) =>
  date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

function OutfitCalendar() {
  const today = new Date();
  const [calendarLoaded, setCalendarLoaded] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState(getDateKey(today));
  const [outfits, setOutfits] = useState([]);
  const [plans, setPlans] = useState({});
  const [selectedOutfitId, setSelectedOutfitId] = useState("");

  useEffect(() => {
    const savedOutfits = readStorage(OUTFITS_KEY, []);
    const savedPlans = readStorage(STORAGE_KEY, {});

    setOutfits(Array.isArray(savedOutfits) ? savedOutfits : []);
    setPlans(isValidPlans(savedPlans) ? savedPlans : {});
    setCalendarLoaded(true);
  }, []);

  useEffect(() => {
    if (!calendarLoaded) return;

    writeStorage(STORAGE_KEY, plans);
  }, [plans, calendarLoaded]);

  const monthName = currentMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const startingDay = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];

    for (let i = 0; i < startingDay; i++) {
      cells.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(new Date(year, month, day));
    }

    while (cells.length % 7 !== 0) {
      cells.push(null);
    }

    return cells;
  }, [currentMonth]);

  const getOutfit = (outfitId) =>
    outfits.find((outfit) => String(outfit.id) === String(outfitId));

  const selectedOutfit = getOutfit(plans[selectedDate]);

  const selectedDateObject = new Date(`${selectedDate}T12:00:00`);

  const selectedWeek = useMemo(() => {
    const monday = getMonday(selectedDateObject);

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);

      return {
        date,
        key: getDateKey(date),
      };
    });
  }, [selectedDate]);

  const monthPlans = Object.entries(plans).filter(([dateKey]) => {
    const [year, month] = dateKey.split("-").map(Number);

    return (
      year === currentMonth.getFullYear() &&
      month === currentMonth.getMonth() + 1
    );
  });

  const upcomingCount = Object.keys(plans).filter(
    (dateKey) => dateKey >= getDateKey(today)
  ).length;

  const plannedCount = monthPlans.length;

  const changeMonth = (amount) => {
    setCurrentMonth(
      new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth() + amount,
        1
      )
    );
  };

  const goToToday = () => {
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDate(getDateKey(today));
  };

  const scheduleOutfit = () => {
    if (!selectedOutfitId || !getOutfit(selectedOutfitId)) return;

    setPlans((previous) => ({
      ...previous,
      [selectedDate]: selectedOutfitId,
    }));

    setSelectedOutfitId("");
  };

  const removePlan = (dateKey) => {
    setPlans((previous) => {
      const updated = { ...previous };
      delete updated[dateKey];
      return updated;
    });
  };

  const getDayOutfit = (dateKey) => getOutfit(plans[dateKey]);

  const getItemVisual = (item) => {
    if (item?.image) {
      return (
        <img
          src={item.image}
          alt={item.name || "Clothing item"}
          className="calendar-item-image"
        />
      );
    }

    return <span>{item?.emoji || "👕"}</span>;
  };

  return (
    <div className="calendar-page">
      <header className="calendar-header">
        <Link to="/outfit-studio" className="calendar-back">
          <ArrowLeft size={18} />
          Back to Outfit Studio
        </Link>

        <div className="calendar-brand">
          <CalendarDays size={23} />
          <span>StyleSync<span className="brand-dot">.</span></span>
        </div>

        <div className="calendar-header-label">
          <Sparkles size={15} />
          PLAN YOUR STYLE
        </div>
      </header>

      <main className="calendar-main">
        <section className="calendar-intro">
          <div>
            <span className="calendar-eyebrow">YOUR PERSONAL STYLE PLANNER</span>
            <h1>Outfit <span>Calendar.</span></h1>
            <p>
              Plan ahead, organize your looks, and make every day a little
              easier to get ready for.
            </p>
          </div>

          <div className="calendar-intro-icon">
            <CalendarDays size={42} />
          </div>
        </section>

        <section className="calendar-stats">
          <article className="calendar-stat-card">
            <div className="stat-icon"><CalendarDays size={20} /></div>
            <div>
              <span>PLANNED THIS MONTH</span>
              <strong>{plannedCount}</strong>
              <small>Days with an outfit</small>
            </div>
          </article>

          <article className="calendar-stat-card">
            <div className="stat-icon"><Clock size={20} /></div>
            <div>
              <span>UPCOMING PLANS</span>
              <strong>{upcomingCount}</strong>
              <small>Scheduled from today</small>
            </div>
          </article>

          <article className="calendar-stat-card">
            <div className="stat-icon"><Shirt size={20} /></div>
            <div>
              <span>SAVED OUTFITS</span>
              <strong>{outfits.length}</strong>
              <small>Ready to be scheduled</small>
            </div>
          </article>
        </section>

        <section className="calendar-workspace">
          <div className="calendar-panel">
            <div className="calendar-panel-heading">
              <div>
                <span className="calendar-eyebrow">YOUR SCHEDULE</span>
                <h2>{monthName}</h2>
              </div>

              <div className="month-controls">
                <button onClick={goToToday} className="today-button">
                  Today
                </button>
                <button
                  onClick={() => changeMonth(-1)}
                  aria-label="Previous month"
                  className="month-arrow"
                >
                  <ChevronLeft size={19} />
                </button>
                <button
                  onClick={() => changeMonth(1)}
                  aria-label="Next month"
                  className="month-arrow"
                >
                  <ChevronRight size={19} />
                </button>
              </div>
            </div>

            <div className="calendar-grid">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                (day) => (
                  <div className="calendar-weekday" key={day}>
                    {day}
                  </div>
                )
              )}

              {calendarDays.map((date, index) => {
                if (!date) {
                  return (
                    <div className="calendar-day empty" key={`empty-${index}`} />
                  );
                }

                const dateKey = getDateKey(date);
                const isToday = dateKey === getDateKey(today);
                const isSelected = dateKey === selectedDate;
                const outfit = getDayOutfit(dateKey);

                return (
                  <button
                    key={dateKey}
                    className={[
                      "calendar-day",
                      isToday ? "is-today" : "",
                      isSelected ? "is-selected" : "",
                      outfit ? "has-outfit" : "",
                    ].join(" ")}
                    onClick={() => setSelectedDate(dateKey)}
                  >
                    <span className="calendar-day-number">{date.getDate()}</span>

                    {outfit && (
                      <span className="calendar-day-outfit">
                        <span className="day-outfit-dot" />
                        <span className="day-outfit-name">{outfit.name}</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="calendar-legend">
              <span><i className="legend-today" /> Today</span>
              <span><i className="legend-planned" /> Outfit planned</span>
            </div>
          </div>

          <aside className="selected-day-panel">
            <span className="calendar-eyebrow">SELECTED DAY</span>
            <h2>{formatDate(selectedDateObject)}</h2>

            {selectedOutfit ? (
              <div className="scheduled-outfit-card">
                <div className="scheduled-card-top">
                  <span className="scheduled-label">
                    <Check size={14} /> OUTFIT SCHEDULED
                  </span>
                  <button
                    className="remove-plan-button"
                    onClick={() => removePlan(selectedDate)}
                    title="Remove scheduled outfit"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <h3>{selectedOutfit.name}</h3>

                <span className="scheduled-occasion">
                  {selectedOutfit.occasion || "No occasion selected"}
                </span>

                <div className="scheduled-items">
                  {(selectedOutfit.items || []).map((item, index) => (
                    <div className="scheduled-item" key={item.id || index}>
                      <div className="scheduled-item-visual">
                        {getItemVisual(item)}
                      </div>
                      <div>
                        <strong>{item.name || "Wardrobe item"}</strong>
                        <span>{item.category || "Clothing"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="empty-day-card">
                <div className="empty-day-icon">
                  <CalendarDays size={27} />
                </div>
                <h3>No outfit planned yet</h3>
                <p>Choose one of your saved outfits to fill this day.</p>
              </div>
            )}

            <div className="schedule-form">
              <label htmlFor="outfit-select">
                {selectedOutfit ? "CHANGE THIS OUTFIT" : "SCHEDULE AN OUTFIT"}
              </label>

              {outfits.length > 0 ? (
                <>
                  <select
                    id="outfit-select"
                    value={selectedOutfitId}
                    onChange={(event) => setSelectedOutfitId(event.target.value)}
                  >
                    <option value="">Choose a saved outfit</option>
                    {outfits.map((outfit) => (
                      <option key={outfit.id} value={String(outfit.id)}>
                        {outfit.name}
                      </option>
                    ))}
                  </select>

                  <button
                    className="schedule-button"
                    onClick={scheduleOutfit}
                    disabled={!selectedOutfitId}
                  >
                    <Plus size={17} />
                    {selectedOutfit ? "Update Schedule" : "Add to Calendar"}
                  </button>
                </>
              ) : (
                <div className="no-outfits-message">
                  <p>You haven't saved any outfits yet.</p>
                  <Link to="/outfit-studio">
                    Create an outfit <ArrowRight size={15} />
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </section>

        <section className="weekly-section">
          <div className="weekly-heading">
            <div>
              <span className="calendar-eyebrow">YOUR WEEK AT A GLANCE</span>
              <h2>Weekly planner</h2>
              <p>
                {formatShortDate(selectedWeek[0].date)} –{" "}
                {formatShortDate(selectedWeek[6].date)}
              </p>
            </div>
            <div className="weekly-heading-icon">
              <Sparkles size={23} />
            </div>
          </div>

          <div className="weekly-grid">
            {selectedWeek.map(({ date, key }) => {
              const outfit = getDayOutfit(key);
              const isSelected = key === selectedDate;
              const isToday = key === getDateKey(today);

              return (
                <button
                  className={[
                    "weekly-day-card",
                    isSelected ? "weekly-selected" : "",
                    isToday ? "weekly-today" : "",
                  ].join(" ")}
                  key={key}
                  onClick={() => {
                    setSelectedDate(key);
                    setCurrentMonth(
                      new Date(date.getFullYear(), date.getMonth(), 1)
                    );
                  }}
                >
                  <span className="weekly-day-name">
                    {date.toLocaleDateString("en-US", { weekday: "short" })}
                  </span>
                  <strong className="weekly-day-number">{date.getDate()}</strong>

                  {outfit ? (
                    <div className="weekly-outfit">
                      <Check size={13} />
                      <span>{outfit.name}</span>
                    </div>
                  ) : (
                    <span className="weekly-empty">No plans</span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <section className="calendar-bottom-note">
          <div className="bottom-note-icon"><Sparkles size={20} /></div>
          <div>
            <strong>A little planning goes a long way.</strong>
            <p>Your calendar is saved automatically on this device.</p>
          </div>
          <Link to="/outfit-studio">
            Explore outfits <ArrowRight size={16} />
          </Link>
        </section>
      </main>
    </div>
  );
}

export default OutfitCalendar;