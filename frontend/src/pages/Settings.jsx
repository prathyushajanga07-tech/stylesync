
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { readStorage, writeStorage, clearStyleSyncStorage } from "../utils/storage";
import {
  ArrowLeft,
  UserRound,
  Palette,
  Bell,
  SlidersHorizontal,
  Save,
  Check,
  Sun,
  Moon,
  Trash2,
  Camera,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import "./Settings.css";

const SETTINGS_KEY = "stylesync-user-settings";

const defaultSettings = {
  name: "StyleSync User",
  email: "",
  bio: "Creating my own style, one outfit at a time.",
  favoriteColor: "Beige",
  favoriteOccasions: ["Casual", "College"],
  styleInterests: ["Minimalist", "Casual"],
  theme: "light",
  outfitReminders: true,
  wishlistAlerts: true,
  budgetAlerts: true,
  wardrobeUpdates: true,
};

const readSettings = () => {
  const saved = readStorage(SETTINGS_KEY, {});
  const validSaved =
    saved && typeof saved === "object" && !Array.isArray(saved)
      ? saved
      : {};

  return {
    ...defaultSettings,
    ...validSaved,
    favoriteOccasions: Array.isArray(validSaved.favoriteOccasions)
      ? validSaved.favoriteOccasions
      : defaultSettings.favoriteOccasions,
    styleInterests: Array.isArray(validSaved.styleInterests)
      ? validSaved.styleInterests
      : defaultSettings.styleInterests,
  };
};

const occasions = [
  "Casual",
  "College",
  "Work",
  "Party",
  "Wedding",
  "Vacation",
];

const styles = [
  "Minimalist",
  "Casual",
  "Streetwear",
  "Classic",
  "Bohemian",
  "Elegant",
  "Sporty",
  "Vintage",
];

const colors = [
  "Beige",
  "Black",
  "White",
  "Blue",
  "Brown",
  "Green",
  "Pink",
  "Red",
  "Purple",
  "Grey",
];

function Settings() {
  const [settings, setSettings] = useState(readSettings);
  const [savedMessage, setSavedMessage] = useState(false);

  useEffect(() => {
    document.body.classList.toggle(
      "stylesync-dark-theme",
      settings.theme === "dark"
    );

    return () => {
      document.body.classList.remove("stylesync-dark-theme");
    };
  }, [settings.theme]);

  const updateSetting = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
    setSavedMessage(false);
  };

  const toggleArrayValue = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: previous[key].includes(value)
        ? previous[key].filter((item) => item !== value)
        : [...previous[key], value],
    }));
    setSavedMessage(false);
  };

  const saveSettings = () => {
    const saved = writeStorage(SETTINGS_KEY, settings);
    setSavedMessage(saved);

    if (saved) {
      window.setTimeout(() => {
        setSavedMessage(false);
      }, 2500);
    }
  };

  const resetSettings = () => {
    const confirmed = window.confirm(
      "Reset your profile and preferences to the default settings?"
    );

    if (!confirmed) return;

    const saved = writeStorage(SETTINGS_KEY, defaultSettings);

    if (saved) {
      setSettings(defaultSettings);
      setSavedMessage(true);
    } else {
      setSavedMessage(false);
    }
  };

  const clearAppData = () => {
    const confirmed = window.confirm(
      "This will permanently clear your StyleSync wardrobe, outfits, calendar, wishlist, purchases, and saved preferences from this browser. Continue?"
    );

    if (!confirmed) return;

    const cleared = clearStyleSyncStorage();

    if (!cleared) {
      window.alert("StyleSync data could not be cleared. Please try again.");
      return;
    }

    sessionStorage.removeItem("stylesync-color-match");

    window.location.href = "/dashboard";
  };

  return (
    <div className="settings-page">
      <header className="settings-header">
        <Link to="/dashboard" className="settings-back">
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <Link to="/" className="settings-brand">
          StyleSync<span>.</span>
        </Link>

        <span className="settings-header-label">
          <Sparkles size={15} />
          PERSONALIZE YOUR EXPERIENCE
        </span>
      </header>

      <main className="settings-main">
        <section className="settings-hero">
          <div>
            <span className="settings-eyebrow">
              YOUR SPACE, YOUR RULES
            </span>
            <h1>
              Settings & <span>preferences.</span>
            </h1>
            <p>
              Make StyleSync feel more like you. Manage your profile,
              style preferences, and app experience.
            </p>
          </div>

          <div className="settings-hero-icon">
            <SlidersHorizontal size={43} />
          </div>
        </section>

        <div className="settings-layout">
          <aside className="settings-sidebar">
            <div className="settings-sidebar-title">
              ACCOUNT SETTINGS
            </div>

            <a href="#profile" className="settings-side-link">
              <UserRound size={18} /> My Profile
            </a>
            <a href="#style" className="settings-side-link">
              <Palette size={18} /> Style Preferences
            </a>
            <a href="#appearance" className="settings-side-link">
              <Sun size={18} /> Appearance
            </a>
            <a href="#notifications" className="settings-side-link">
              <Bell size={18} /> Notifications
            </a>
            <a href="#data" className="settings-side-link">
              <ShieldCheck size={18} /> Data Management
            </a>
          </aside>

          <div className="settings-sections">
            <section className="settings-card" id="profile">
              <div className="settings-card-heading">
                <div className="settings-heading-icon">
                  <UserRound size={20} />
                </div>
                <div>
                  <h2>My Profile</h2>
                  <p>Tell us a little about yourself.</p>
                </div>
              </div>

              <div className="settings-profile-avatar">
                <div className="settings-avatar">
                  <UserRound size={32} />
                </div>
                <div>
                  <strong>{settings.name || "Your Name"}</strong>
                  <p>Your StyleSync profile</p>
                </div>
              </div>

              <div className="settings-form-grid">
                <label className="settings-field">
                  Full name
                  <input
                    type="text"
                    value={settings.name}
                    onChange={(e) =>
                      updateSetting("name", e.target.value)
                    }
                    placeholder="Enter your name"
                  />
                </label>

                <label className="settings-field">
                  Email address
                  <input
                    type="email"
                    value={settings.email}
                    onChange={(e) =>
                      updateSetting("email", e.target.value)
                    }
                    placeholder="Enter your email"
                  />
                </label>
              </div>

              <label className="settings-field">
                Short bio
                <textarea
                  rows="3"
                  value={settings.bio}
                  onChange={(e) =>
                    updateSetting("bio", e.target.value)
                  }
                  placeholder="Write something about your style..."
                />
              </label>
            </section>

            <section className="settings-card" id="style">
              <div className="settings-card-heading">
                <div className="settings-heading-icon">
                  <Palette size={20} />
                </div>
                <div>
                  <h2>Style Preferences</h2>
                  <p>Choose what inspires your personal style.</p>
                </div>
              </div>

              <div className="settings-preference-group">
                <h3>Favorite color</h3>
                <div className="settings-color-options">
                  {colors.map((color) => (
                    <button
                      key={color}
                      className={
                        settings.favoriteColor === color
                          ? "settings-color-option selected"
                          : "settings-color-option"
                      }
                      onClick={() =>
                        updateSetting("favoriteColor", color)
                      }
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>

              <div className="settings-preference-group">
                <h3>Favorite occasions</h3>
                <p className="settings-helper">
                  Select the occasions you usually dress for.
                </p>
                <div className="settings-chip-options">
                  {occasions.map((occasion) => (
                    <button
                      key={occasion}
                      className={
                        settings.favoriteOccasions.includes(occasion)
                          ? "settings-chip selected"
                          : "settings-chip"
                      }
                      onClick={() =>
                        toggleArrayValue("favoriteOccasions", occasion)
                      }
                    >
                      {settings.favoriteOccasions.includes(occasion) && (
                        <Check size={14} />
                      )}
                      {occasion}
                    </button>
                  ))}
                </div>
              </div>

              <div className="settings-preference-group">
                <h3>Style interests</h3>
                <p className="settings-helper">
                  Pick the styles you enjoy exploring.
                </p>
                <div className="settings-chip-options">
                  {styles.map((style) => (
                    <button
                      key={style}
                      className={
                        settings.styleInterests.includes(style)
                          ? "settings-chip selected"
                          : "settings-chip"
                      }
                      onClick={() =>
                        toggleArrayValue("styleInterests", style)
                      }
                    >
                      {settings.styleInterests.includes(style) && (
                        <Check size={14} />
                      )}
                      {style}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <section className="settings-card" id="appearance">
              <div className="settings-card-heading">
                <div className="settings-heading-icon">
                  <Sun size={20} />
                </div>
                <div>
                  <h2>Appearance</h2>
                  <p>Choose how StyleSync looks on your screen.</p>
                </div>
              </div>

              <div className="settings-theme-options">
                <button
                  className={
                    settings.theme === "light"
                      ? "settings-theme-option selected"
                      : "settings-theme-option"
                  }
                  onClick={() => updateSetting("theme", "light")}
                >
                  <Sun size={25} />
                  <strong>Light mode</strong>
                  <span>Clean and bright</span>
                  {settings.theme === "light" && (
                    <Check size={17} />
                  )}
                </button>

                <button
                  className={
                    settings.theme === "dark"
                      ? "settings-theme-option selected"
                      : "settings-theme-option"
                  }
                  onClick={() => updateSetting("theme", "dark")}
                >
                  <Moon size={25} />
                  <strong>Dark mode</strong>
                  <span>Easy on the eyes</span>
                  {settings.theme === "dark" && (
                    <Check size={17} />
                  )}
                </button>
              </div>
            </section>

            <section className="settings-card" id="notifications">
              <div className="settings-card-heading">
                <div className="settings-heading-icon">
                  <Bell size={20} />
                </div>
                <div>
                  <h2>Notification Preferences</h2>
                  <p>Choose which updates you want to see.</p>
                </div>
              </div>

              {[
                {
                  key: "outfitReminders",
                  title: "Outfit reminders",
                  description: "Reminders about your planned outfits.",
                },
                {
                  key: "wishlistAlerts",
                  title: "Wishlist alerts",
                  description: "Updates about your saved wishlist items.",
                },
                {
                  key: "budgetAlerts",
                  title: "Budget alerts",
                  description: "Warnings when spending approaches your budget.",
                },
                {
                  key: "wardrobeUpdates",
                  title: "Wardrobe updates",
                  description: "Updates when your wardrobe changes.",
                },
              ].map((item) => (
                <div className="settings-toggle-row" key={item.key}>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.description}</p>
                  </div>

                  <button
                    role="switch"
                    aria-checked={settings[item.key]}
                    className={
                      settings[item.key]
                        ? "settings-switch active"
                        : "settings-switch"
                    }
                    onClick={() =>
                      updateSetting(item.key, !settings[item.key])
                    }
                    aria-label={`Toggle ${item.title}`}
                  >
                    <span />
                  </button>
                </div>
              ))}
            </section>

            <section className="settings-card settings-data-card" id="data">
              <div className="settings-card-heading">
                <div className="settings-heading-icon">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h2>Data Management</h2>
                  <p>Manage your saved StyleSync information.</p>
                </div>
              </div>

              <div className="settings-data-row">
                <div>
                  <strong>Reset preferences</strong>
                  <p>Restore profile and app preferences to defaults.</p>
                </div>
                <button
                  className="settings-reset-button"
                  onClick={resetSettings}
                >
                  Reset settings
                </button>
              </div>

              <div className="settings-data-row danger">
                <div>
                  <strong>Clear all app data</strong>
                  <p>
                    Delete your saved wardrobe, outfits, plans,
                    wishlist, purchases, and preferences.
                  </p>
                </div>
                <button
                  className="settings-clear-button"
                  onClick={clearAppData}
                >
                  <Trash2 size={15} />
                  Clear data
                </button>
              </div>
            </section>

            <div className="settings-save-area">
              {savedMessage && (
                <span className="settings-saved-message">
                  <Check size={16} />
                  Settings saved successfully!
                </span>
              )}

              <button
                className="settings-save-button"
                onClick={saveSettings}
              >
                <Save size={17} />
                Save all changes
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Settings;
