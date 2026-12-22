import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import OutfitStudio from "./pages/OutfitStudio";
import {
  ArrowRight,
  Sparkles,
  Shirt,
  Palette,
  WandSparkles,
  Menu,
  X,
} from "lucide-react";
import "./App.css";

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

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

          <div className="hero-visual">
            <img
              src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1000"
              alt="Fashion editorial outfit inspiration"
            />
            <div className="floating-card">
              <Sparkles size={19} />
              <div>
                <strong>Your style, your way</strong>
                <span>Discover new combinations</span>
              </div>
            </div>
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
        <a href="#home" className="logo">StyleSync<span>.</span></a>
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
    </Routes>
  );
}

export default App;

