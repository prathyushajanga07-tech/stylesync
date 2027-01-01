import { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import OutfitStudio from "./pages/OutfitStudio";
import ColorHarmony from "./pages/ColorHarmony";
import OutfitCalendar from "./pages/OutfitCalendar";
import StyleAssistant from "./pages/StyleAssistant";
import OutfitJournal from "./pages/OutfitJournal";
import Lookbook from "./pages/LookbookPage";
import TravelStudio from "./pages/TravelStudio";
import Wishlist from "./pages/Wishlist";
import BudgetTracker from "./pages/BudgetTracker";
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";
import BackupCenter from "./pages/BackupCenter";
import WardrobeCare from "./pages/WardrobeCare";
import OutfitTracker from "./pages/OutfitTracker";

import {
  ArrowRight,
  Sparkles,
  Shirt,
  Palette,
  WandSparkles,
  Menu,
  X,
  CalendarDays,
  BookOpen,
  Images,
  Luggage,
  Bell,
  Settings as SettingsIcon,
  Database,
  Droplets,
} from "lucide-react";

import "./App.css";

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  const [unreadCount, setUnreadCount] = useState(() =>
    Number(localStorage.getItem("stylesync-unread-notification-count")) || 0
  );

  useEffect(() => {
    const updateCount = () => {
      setUnreadCount(
        Number(localStorage.getItem("stylesync-unread-notification-count")) || 0
      );
    };

    window.addEventListener(
      "stylesync-notification-count-change",
      updateCount
    );

    window.addEventListener("storage", updateCount);

    return () => {
      window.removeEventListener(
        "stylesync-notification-count-change",
        updateCount
      );
      window.removeEventListener("storage", updateCount);
    };
  }, []);

  const features = [
    {
      icon: Shirt,
      title: "Digital Wardrobe",
      description:
        "Organize your clothing collection in one beautiful space.",
    },
    {
      icon: Sparkles,
      title: "AI Outfit Suggestions",
      description:
        "Discover outfit combinations based on your wardrobe.",
    },
    {
      icon: Palette,
      title: "Color Harmony",
      description:
        "Explore colors and combinations that work beautifully together.",
    },
    {
      icon: CalendarDays,
      title: "Outfit Calendar",
      description:
        "Plan your outfits ahead and organize your weekly style schedule.",
    },
    {
      icon: WandSparkles,
      title: "AI Style Assistant",
      description:
        "Get personalized outfit recommendations for every occasion.",
    },
    {
      icon: BookOpen,
      title: "Style Journal",
      description:
        "Save your outfit memories, track your styling history, and keep personal style notes.",
    },
    {
      icon: Images,
      title: "Digital Lookbook",
      description:
        "Turn your favorite outfit combinations into beautiful shareable lookbook cards.",
    },
    {
      icon: Luggage,
      title: "Travel Studio",
      description:
        "Plan travel outfits, organize your packing list, and prepare for every trip.",
    },
    {
      icon: Bell,
      title: "Notification Center",
      description:
        "Stay updated with outfit reminders, wishlist updates, and budget alerts.",
    },
    {
      icon: SettingsIcon,
      title: "Profile & Settings",
      description:
        "Personalize your profile, style preferences, and StyleSync experience.",
    },
    {
      icon: Database,
      title: "Backup Center",
      description:
        "Keep your wardrobe, outfits, and personal StyleSync data safe with easy backups.",
    },
    {
      icon: Droplets,
      title: "Wardrobe Care Studio",
      description:
        "Track clothing care, washing routines, repairs, and maintenance history.",
    },
  ];

  return (
    <div className="app">
      <header className="navbar">
        <a href="#home" className="logo">
          StyleSync<span>.</span>
        </a>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>

          <a href="/style-assistant" onClick={() => setMenuOpen(false)}>
            Style Assistant
          </a>

          <a href="/style-journal" onClick={() => setMenuOpen(false)}>
            Style Journal
          </a>

          <a href="/lookbook" onClick={() => setMenuOpen(false)}>
            Lookbook
          </a>

          <a href="/travel-studio" onClick={() => setMenuOpen(false)}>
            Travel Studio
          </a>

          <a href="/settings" onClick={() => setMenuOpen(false)}>
            Settings
          </a>

          <a href="/backup-center" onClick={() => setMenuOpen(false)}>
            Backup Center
          </a>

          <a
            href="/notifications"
            className="nav-notification"
            aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
            title="Notifications"
            onClick={() => setMenuOpen(false)}
          >
            <Bell size={21} />

            {unreadCount > 0 && (
              <span className="notification-badge">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </a>
        </nav>

        <a href="/dashboard" className="primary-button">
          Explore your style <ArrowRight size={18} />
        </a>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <div className="eyebrow">
              <Sparkles size={15} />
              YOUR PERSONAL AI STYLIST
            </div>

            <h1>
              Your wardrobe.
              <br />
              <span>Reimagined.</span>
            </h1>

            <p className="hero-description">
              Discover your style, create beautiful outfits,
              and let your wardrobe work smarter.
              Fashion meets intelligence with StyleSync.
            </p>

            <div className="hero-actions">
              <a href="#features" className="primary-button">
                Explore your style <ArrowRight size={18} />
              </a>

              <a href="#about" className="secondary-button">
                Discover more
              </a>
            </div>

            <div className="hero-note">
              <span className="note-dot"></span>
              A smarter way to express yourself.
            </div>
          </div>

          <div className="hero-visual hero-collage">
            <div className="collage-card collage-left">
              <img
                src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=700"
                alt="Elegant outfit inspiration"
              />
            </div>

            <div className="collage-card collage-main">
              <img
                src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=900"
                alt="Fashion editorial inspiration"
              />
            </div>

            <div className="collage-card collage-right">
              <img
                src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=700"
                alt="Contemporary fashion inspiration"
              />
            </div>

            <div className="collage-decoration">
              <Sparkles size={20} />
              <span>Style · Plan · Repeat</span>
            </div>

            <span className="collage-star">✳</span>
          </div>
        </section>

        <section className="features-section" id="features">
          <div className="section-heading">
            <span>WHAT MAKES STYLESYNC DIFFERENT</span>
            <h2>Style meets intelligence.</h2>
            <p>
              Everything you need to make the most of your wardrobe.
            </p>
          </div>

          <div className="features-grid">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <article className="feature-card" key={index}>
                  <div className="feature-icon">
                    <Icon size={25} />
                  </div>

                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>

                  <ArrowRight size={19} className="feature-arrow" />
                </article>
              );
            })}
          </div>
        </section>

        <section className="about-section" id="about">
          <div>
            <span>MEET YOUR NEW STYLE COMPANION</span>
            <h2>Less guessing. More expressing.</h2>
          </div>

          <WandSparkles size={42} />
        </section>
      </main>

      <footer>
        <a href="#home" className="logo">
          StyleSync<span>.</span>
        </a>

        <p>Designed to make every outfit feel like you.</p>
        <span>© 2026 StyleSync</span>
      </footer>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/outfit-studio" element={<OutfitStudio />} />
      <Route path="/color-harmony" element={<ColorHarmony />} />
      <Route path="/outfit-calendar" element={<OutfitCalendar />} />
      <Route path="/style-assistant" element={<StyleAssistant />} />
      <Route path="/style-journal" element={<OutfitJournal />} />
      <Route path="/lookbook" element={<Lookbook />} />
      <Route path="/travel-studio" element={<TravelStudio />} />
      <Route path="/wishlist" element={<Wishlist />} />
      <Route path="/budget-tracker" element={<BudgetTracker />} />
      <Route path="/notifications" element={<Notifications />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/backup-center" element={<BackupCenter />} />
      <Route path="/wardrobe-care" element={<WardrobeCare />} />
      <Route path="/outfit-tracker" element={<OutfitTracker />} />
    </Routes>
  );
}

export default App;









