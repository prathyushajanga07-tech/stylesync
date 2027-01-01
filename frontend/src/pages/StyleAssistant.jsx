import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Shirt,
  CloudSun,
  Cloud,
  CloudRain,
  Snowflake,
  WandSparkles,
  RefreshCw,
  Heart,
  Save,
  Check,
  Palette,
  Lightbulb,
} from "lucide-react";
import { Link } from "react-router-dom";
import { readStorage, writeStorage } from "../utils/storage";
import "./StyleAssistant.css";

const occasions = [
  "Casual",
  "College",
  "Work",
  "Party",
  "Wedding",
  "Vacation",
  "Date",
];

const weatherOptions = [
  { name: "Sunny", icon: CloudSun },
  { name: "Cloudy", icon: Cloud },
  { name: "Rainy", icon: CloudRain },
  { name: "Cold", icon: Snowflake },
];

const colorPairs = {
  white: ["black", "navy", "beige", "blue", "olive", "pink"],
  black: ["white", "beige", "grey", "burgundy", "olive"],
  blue: ["white", "beige", "grey", "tan", "cream", "brown"],
  beige: ["white", "brown", "navy", "olive", "black"],
  brown: ["cream", "beige", "white", "blue", "olive", "tan"],
  red: ["black", "white", "navy", "beige", "grey"],
  green: ["cream", "beige", "brown", "white", "navy"],
  pink: ["white", "grey", "navy", "beige", "brown"],
  yellow: ["white", "navy", "blue", "brown", "beige"],
  purple: ["white", "grey", "black", "beige", "navy"],
  orange: ["white", "beige", "brown", "navy", "olive"],
  grey: ["white", "black", "navy", "burgundy", "pink", "blue"],
  navy: ["white", "beige", "grey", "brown", "pink", "olive"],
};

const normalize = (value) => String(value || "").toLowerCase().trim();

const getCategory = (item) => normalize(item.category);

const isCategory = (item, category) =>
  getCategory(item).includes(category);

const getItemColor = (item) => normalize(item.color);

function getColorScore(items) {
  let score = 0;

  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const first = getItemColor(items[i]);
      const second = getItemColor(items[j]);

      if (!first || !second || first === second) {
        score += 1;
        continue;
      }

      const compatible = colorPairs[first] || [];

      if (compatible.includes(second)) {
        score += 5;
      } else if (
        ["white", "black", "beige", "grey", "cream", "navy"].includes(first) ||
        ["white", "black", "beige", "grey", "cream", "navy"].includes(second)
      ) {
        score += 3;
      } else {
        score += 1;
      }
    }
  }

  return score;
}

function getWeatherScore(item, weather) {
  const name = normalize(item.name);
  const category = getCategory(item);
  let score = 0;

  if (weather === "Sunny") {
    if (/cotton|linen|light|summer|sleeveless|short/.test(name)) score += 4;
    if (/dress|shorts|t-shirt|tee/.test(name)) score += 2;
    if (/coat|jacket|sweater|hoodie|wool/.test(name)) score -= 3;
  }

  if (weather === "Cloudy") {
    if (/shirt|jeans|trouser|cardigan|sneaker/.test(name)) score += 2;
    if (/jacket|sweater|hoodie/.test(name)) score += 2;
  }

  if (weather === "Rainy") {
    if (/sneaker|boot|jacket|hoodie/.test(name)) score += 3;
    if (/sandals|slippers/.test(name)) score -= 3;
    if (category.includes("shoes")) score += 1;
  }

  if (weather === "Cold") {
    if (/sweater|hoodie|jacket|coat|wool|knit|layer/.test(name)) score += 5;
    if (/jeans|trouser|boot/.test(name)) score += 2;
    if (/shorts|sleeveless|linen/.test(name)) score -= 3;
  }

  return score;
}

function getOccasionScore(item, occasion) {
  const name = normalize(item.name);
  const category = getCategory(item);
  let score = 0;

  const keywords = {
    Casual: ["casual", "basic", "everyday", "t-shirt", "jeans", "sneaker"],
    College: ["casual", "shirt", "jeans", "sneaker", "backpack"],
    Work: ["formal", "shirt", "trouser", "blazer", "loafer", "black"],
    Party: ["party", "dress", "heels", "stylish", "sequin"],
    Wedding: ["wedding", "formal", "dress", "heels", "ethnic", "saree"],
    Vacation: ["summer", "floral", "dress", "shorts", "sandal"],
    Date: ["dress", "shirt", "elegant", "heels", "stylish"],
  };

  if ((keywords[occasion] || []).some((word) => name.includes(word))) {
    score += 3;
  }

  if (
    ["Work", "Wedding", "Party", "Date"].includes(occasion) &&
    /formal|blazer|dress|heels|trouser/.test(name)
  ) {
    score += 2;
  }

  if (
    ["Casual", "College", "Vacation"].includes(occasion) &&
    /casual|jeans|sneaker|t-shirt|shorts/.test(name)
  ) {
    score += 2;
  }

  if (category.includes("accessor")) score += 1;

  return score;
}

function getExplanation(items, weather, occasion) {
  const colors = [...new Set(items.map((item) => item.color).filter(Boolean))];

  const reasons = [
    `This combination is selected for your ${occasion.toLowerCase()} plans.`,
    `The ${weather.toLowerCase()} weather preference is included in the styling score.`,
  ];

  if (colors.length >= 2) {
    reasons.push(
      `The ${colors.join(" and ")} color combination adds visual coordination.`
    );
  } else {
    reasons.push("The selected pieces create a simple, coordinated look.");
  }

  return reasons;
}

function StyleAssistant() {
  const [wardrobe, setWardrobe] = useState([]);
  const [occasion, setOccasion] = useState("Casual");
  const [weather, setWeather] = useState("Sunny");
  const [preference, setPreference] = useState("");
  const [recommendations, setRecommendations] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [savedMessage, setSavedMessage] = useState("");

  useEffect(() => {
    const savedWardrobe = readStorage("stylesync-wardrobe", []);
    setWardrobe(Array.isArray(savedWardrobe) ? savedWardrobe : []);
  }, []);

  const generateRecommendations = () => {
    const tops = wardrobe.filter((item) => isCategory(item, "top"));
    const bottoms = wardrobe.filter((item) => isCategory(item, "bottom"));
    const dresses = wardrobe.filter((item) => isCategory(item, "dress"));
    const shoes = wardrobe.filter((item) => isCategory(item, "shoe"));
    const accessories = wardrobe.filter((item) =>
      isCategory(item, "accessor")
    );

    const candidates = [];

    const addCandidate = (items) => {
      if (!items.length) return;

      const allItems = [...items];
      const preferenceText = normalize(preference);
      let preferenceScore = 0;

      if (preferenceText.includes("minimal")) {
        preferenceScore += allItems.filter((item) =>
          /white|black|beige|grey|navy|cream/.test(getItemColor(item))
        ).length;
      }

      if (preferenceText.includes("colorful")) {
        preferenceScore += allItems.filter((item) =>
          /red|pink|yellow|purple|orange|green|blue/.test(getItemColor(item))
        ).length;
      }

      if (preferenceText.includes("formal")) {
        preferenceScore += allItems.filter((item) =>
          /formal|blazer|trouser|shirt|heels/.test(normalize(item.name))
        ).length * 2;
      }

      if (preferenceText.includes("comfortable")) {
        preferenceScore += allItems.filter((item) =>
          /casual|sneaker|cotton|knit|hoodie/.test(normalize(item.name))
        ).length * 2;
      }

      const score =
        allItems.reduce(
          (total, item) =>
            total +
            getWeatherScore(item, weather) +
            getOccasionScore(item, occasion),
          0
        ) +
        getColorScore(allItems) +
        preferenceScore;

      candidates.push({
        items: allItems,
        score,
        explanation: getExplanation(allItems, weather, occasion),
      });
    };

    if (tops.length && bottoms.length) {
      tops.forEach((top) => {
        bottoms.forEach((bottom) => {
          if (shoes.length) {
            shoes.forEach((shoe) => {
              addCandidate([top, bottom, shoe]);

              accessories.slice(0, 4).forEach((accessory) => {
                addCandidate([top, bottom, shoe, accessory]);
              });
            });
          } else {
            addCandidate([top, bottom]);
          }
        });
      });
    }

    dresses.forEach((dress) => {
      if (shoes.length) {
        shoes.forEach((shoe) => {
          addCandidate([dress, shoe]);

          accessories.slice(0, 4).forEach((accessory) => {
            addCandidate([dress, shoe, accessory]);
          });
        });
      } else {
        addCandidate([dress]);
      }
    });

    const uniqueCandidates = [];
    const seen = new Set();

    candidates
      .sort((a, b) => b.score - a.score)
      .forEach((candidate) => {
        const key = candidate.items
          .map((item) => item.id)
          .sort()
          .join("-");

        if (!seen.has(key)) {
          seen.add(key);
          uniqueCandidates.push(candidate);
        }
      });

    setRecommendations(uniqueCandidates.slice(0, 6));
    setActiveIndex(0);
    setSavedMessage("");
  };

  const activeRecommendation = recommendations[activeIndex];

  const saveOutfit = () => {
    if (!activeRecommendation) return;

    const existing = readStorage("stylesync-outfits", []);
    const savedOutfits = Array.isArray(existing) ? existing : [];

    const newOutfit = {
      id: Date.now(),
      name: `${occasion} Style Assistant Look ${savedOutfits.length + 1}`,
      items: activeRecommendation.items,
      occasion,
    };

    const didSave = writeStorage("stylesync-outfits", [
      ...savedOutfits,
      newOutfit,
    ]);

    if (didSave) {
      setSavedMessage("Your outfit has been saved to Outfit Studio!");
    } else {
      setSavedMessage("Something went wrong while saving. Please try again.");
    }
  };

  const getItemVisual = (item) => {
    if (item.image) {
      return <img src={item.image} alt={item.name} />;
    }

    return <span>{item.emoji || "👕"}</span>;
  };

  return (
    <div className="assistant-page">
      <header className="assistant-header">
        <Link to="/dashboard" className="assistant-back">
          <ArrowLeft size={18} />
          Back to Wardrobe
        </Link>

        <Link to="/" className="assistant-logo">
          StyleSync<span>.</span>
        </Link>

        <div className="assistant-header-label">
          <Sparkles size={15} />
          STYLE INTELLIGENCE
        </div>
      </header>

      <main className="assistant-main">
        <section className="assistant-hero">
          <div className="assistant-hero-content">
            <div className="assistant-eyebrow">
              <WandSparkles size={15} />
              YOUR PERSONAL STYLE ASSISTANT
            </div>

            <h1>
              A little inspiration.
              <br />
              <span>A lot of style.</span>
            </h1>

            <p>
              Tell us where you're going and what the weather looks like.
              We'll find outfit combinations from your own wardrobe.
            </p>
          </div>

          <div className="assistant-hero-art">
            <div className="assistant-art-circle">
              <Shirt size={62} />
            </div>
            <Sparkles className="assistant-art-sparkle sparkle-one" size={24} />
            <Sparkles className="assistant-art-sparkle sparkle-two" size={17} />
          </div>
        </section>

        <section className="assistant-layout">
          <div className="assistant-settings">
            <div className="assistant-section-title">
              <div>
                <span className="assistant-eyebrow">LET'S GET STARTED</span>
                <h2>What's the plan?</h2>
              </div>
              <div className="assistant-title-icon">
                <Sparkles size={21} />
              </div>
            </div>

            <label className="assistant-label">CHOOSE AN OCCASION</label>
            <div className="occasion-options">
              {occasions.map((item) => (
                <button
                  key={item}
                  className={occasion === item ? "occasion-chip active" : "occasion-chip"}
                  onClick={() => setOccasion(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="assistant-form-divider" />

            <label className="assistant-label">WHAT'S THE WEATHER LIKE?</label>
            <div className="weather-options">
              {weatherOptions.map(({ name, icon: Icon }) => (
                <button
                  key={name}
                  className={
                    weather === name ? "weather-option active" : "weather-option"
                  }
                  onClick={() => setWeather(name)}
                >
                  <Icon size={22} />
                  <span>{name}</span>
                </button>
              ))}
            </div>

            <div className="assistant-form-divider" />

            <label className="assistant-label" htmlFor="style-preference">
              ANY STYLE PREFERENCE? <span>OPTIONAL</span>
            </label>
            <input
              id="style-preference"
              className="preference-input"
              value={preference}
              onChange={(event) => setPreference(event.target.value)}
              placeholder="e.g. minimal, colorful, formal, comfortable..."
            />

            <button
              className="generate-style-button"
              onClick={generateRecommendations}
            >
              <WandSparkles size={18} />
              Generate my outfits
              <ArrowRight size={18} />
            </button>

            <div className="assistant-privacy-note">
              <Heart size={15} />
              <span>Recommendations are created from your own wardrobe.</span>
            </div>
          </div>

          <div className="assistant-results">
            <div className="assistant-results-heading">
              <div>
                <span className="assistant-eyebrow">MADE FOR YOUR WARDROBE</span>
                <h2>Your outfit ideas</h2>
              </div>
              <div className="results-count">
                {recommendations.length} looks
              </div>
            </div>

            {recommendations.length === 0 ? (
              <div className="assistant-empty">
                <div className="assistant-empty-icon">
                  <WandSparkles size={35} />
                </div>
                <h3>Your next favorite outfit is waiting.</h3>
                <p>
                  Choose your occasion and weather, then generate outfit ideas
                  using the clothes in your digital wardrobe.
                </p>
                <span>
                  <Lightbulb size={15} />
                  Tip: Add more clothing pieces for more combinations.
                </span>
              </div>
            ) : (
              <>
                <div className="recommendation-navigation">
                  <span>
                    LOOK {activeIndex + 1} OF {recommendations.length}
                  </span>
                  <div>
                    <button
                      disabled={activeIndex === 0}
                      onClick={() => setActiveIndex((value) => value - 1)}
                      aria-label="Previous outfit"
                    >
                      <ArrowLeft size={17} />
                    </button>
                    <button
                      disabled={activeIndex === recommendations.length - 1}
                      onClick={() => setActiveIndex((value) => value + 1)}
                      aria-label="Next outfit"
                    >
                      <ArrowRight size={17} />
                    </button>
                  </div>
                </div>

                {activeRecommendation && (
                  <article className="recommendation-card">
                    <div className="recommendation-card-top">
                      <div>
                        <span className="recommendation-tag">
                          <Sparkles size={13} /> STYLE ASSISTANT PICK
                        </span>
                        <h3>{occasion} look #{activeIndex + 1}</h3>
                        <p>
                          {weather} weather · {occasion}
                        </p>
                      </div>
                      <div className="recommendation-sparkle">
                        <WandSparkles size={24} />
                      </div>
                    </div>

                    <div className="recommendation-items">
                      {activeRecommendation.items.map((item, index) => (
                        <div className="recommendation-item" key={item.id || index}>
                          <div className="recommendation-item-image">
                            {getItemVisual(item)}
                          </div>
                          <div className="recommendation-item-info">
                            <strong>{item.name || "Wardrobe item"}</strong>
                            <span>
                              {item.category || "Clothing"}
                              {item.color ? ` · ${item.color}` : ""}
                            </span>
                          </div>
                          <Check size={17} className="recommendation-check" />
                        </div>
                      ))}
                    </div>

                    <div className="recommendation-explanation">
                      <div>
                        <Lightbulb size={17} />
                        <strong>Why this works</strong>
                      </div>
                      {activeRecommendation.explanation.map((reason, index) => (
                        <p key={index}>{reason}</p>
                      ))}
                    </div>

                    <div className="recommendation-actions">
                      <button
                        className="save-recommendation-button"
                        onClick={saveOutfit}
                      >
                        <Save size={17} />
                        Save to My Outfits
                      </button>
                      <button
                        className="refresh-recommendation-button"
                        onClick={generateRecommendations}
                      >
                        <RefreshCw size={17} />
                        Regenerate
                      </button>
                    </div>

                    {savedMessage && (
                      <div className="assistant-saved-message">
                        <Check size={16} />
                        {savedMessage}
                      </div>
                    )}
                  </article>
                )}
              </>
            )}

            {wardrobe.length === 0 && (
              <div className="assistant-wardrobe-warning">
                <Shirt size={18} />
                Your wardrobe is empty. Add some clothing items in your
                Dashboard first.
                <Link to="/dashboard">Open wardrobe <ArrowRight size={15} /></Link>
              </div>
            )}
          </div>
        </section>

        <section className="assistant-bottom-note">
          <div className="assistant-bottom-icon">
            <Palette size={22} />
          </div>
          <div>
            <strong>Your wardrobe, a little more inspired.</strong>
            <p>
              Save your favorite combinations and find them later in Outfit
              Studio.
            </p>
          </div>
          <Link to="/outfit-studio">
            Open Outfit Studio <ArrowRight size={16} />
          </Link>
        </section>
      </main>
    </div>
  );
}

export default StyleAssistant;
