import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Palette,
  Shirt,
  Sparkles,
  Check,
} from "lucide-react";
import { readStorage } from "../utils/storage";
import "./ColorHarmony.css";

const colorHarmony = {
  white: {
    colors: ["Black", "Navy", "Beige", "Blue", "Pastel Pink", "Olive"],
    description: "A versatile neutral that pairs beautifully with both bold and soft shades.",
  },
  black: {
    colors: ["White", "Beige", "Grey", "Burgundy", "Olive", "Pastel Pink"],
    description: "A classic base that works with neutrals and rich accent colors.",
  },
  blue: {
    colors: ["White", "Beige", "Grey", "Tan", "Cream", "Brown"],
    description: "Blue pairs naturally with warm neutrals and crisp lighter shades.",
  },
  beige: {
    colors: ["White", "Brown", "Navy", "Olive", "Black", "Terracotta"],
    description: "A warm neutral that looks great with earthy and deeper shades.",
  },
  brown: {
    colors: ["Cream", "Beige", "White", "Blue", "Olive", "Tan"],
    description: "Earthy tones and soft contrasts complement brown beautifully.",
  },
  red: {
    colors: ["Black", "White", "Navy", "Beige", "Denim Blue", "Grey"],
    description: "Balance red with understated neutrals or classic blue.",
  },
  green: {
    colors: ["Cream", "Beige", "Brown", "White", "Navy", "Tan"],
    description: "Green works especially well with natural, earthy colors.",
  },
  pink: {
    colors: ["White", "Grey", "Navy", "Beige", "Brown", "Burgundy"],
    description: "Soft pinks pair well with gentle neutrals and deeper shades.",
  },
  yellow: {
    colors: ["White", "Navy", "Blue", "Brown", "Beige", "Grey"],
    description: "Try grounding yellow with navy, denim, or soft neutrals.",
  },
  purple: {
    colors: ["White", "Grey", "Black", "Beige", "Navy", "Pink"],
    description: "Purple can be balanced with neutrals or paired with soft pink.",
  },
  orange: {
    colors: ["White", "Beige", "Brown", "Navy", "Olive", "Denim Blue"],
    description: "Warm earthy shades and navy create balanced combinations.",
  },
  grey: {
    colors: ["White", "Black", "Navy", "Burgundy", "Pink", "Blue"],
    description: "Grey is a flexible neutral that works with both muted and bold colors.",
  },
  navy: {
    colors: ["White", "Beige", "Grey", "Brown", "Pastel Pink", "Olive"],
    description: "Navy is a timeless base for crisp neutrals and softer accents.",
  },
  floral: {
    colors: ["White", "Cream", "Beige", "Navy", "Olive", "Black"],
    description: "Pick one of the colors in the print, or use a neutral to keep the look balanced.",
  },
};

const colorHex = {
  white: "#f5f3ed",
  black: "#282828",
  blue: "#4b78ad",
  beige: "#d6c1a2",
  brown: "#80563d",
  red: "#bd4545",
  green: "#668568",
  pink: "#e8a9bd",
  yellow: "#e8c65d",
  purple: "#9475b5",
  orange: "#d98745",
  grey: "#929292",
  navy: "#263b60",
  cream: "#eee4cf",
  olive: "#777b43",
  tan: "#bd956c",
  burgundy: "#762f45",
  "pastel pink": "#edc4cf",
  "denim blue": "#52789d",
  terracotta: "#c46d50",
};

function normalizeColor(color) {
  return (color || "").trim().toLowerCase();
}

function getColorInfo(color) {
  return colorHarmony[normalizeColor(color)] || {
    colors: ["White", "Black", "Beige", "Grey", "Navy", "Cream"],
    description: "Try pairing this shade with versatile neutrals for a balanced combination.",
  };
}

function ColorHarmony() {
  const navigate = useNavigate();

  const [wardrobe] = useState(() => {
    const storedWardrobe = readStorage("stylesync-wardrobe", []);

    return Array.isArray(storedWardrobe)
      ? storedWardrobe.filter(
          (item) => item && typeof item === "object"
        )
      : [];
  });

  const [selectedItemId, setSelectedItemId] = useState(
    wardrobe.length > 0 ? wardrobe[0].id : null
  );

  const [selectedMatches, setSelectedMatches] = useState([]);

  const selectedItem = wardrobe.find(
    (item) => item.id === selectedItemId
  );

  const harmony = selectedItem
    ? getColorInfo(selectedItem.color)
    : null;

  const matchingItems = selectedItem && harmony
    ? wardrobe.filter((item) => {
        if (item.id === selectedItem.id) return false;

        return harmony.colors.some(
          (color) =>
            normalizeColor(color) === normalizeColor(item.color)
        );
      })
    : [];

  function toggleMatch(itemId) {
    setSelectedMatches((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
  }

  function selectItem(itemId) {
    setSelectedItemId(itemId);
    setSelectedMatches([]);
  }

  function createOutfit() {
    if (!selectedItem) return;

    const outfitItems = [
      selectedItem,
      ...matchingItems.filter((item) =>
        selectedMatches.includes(item.id)
      ),
    ];

    sessionStorage.setItem(
      "stylesync-color-match",
      JSON.stringify(outfitItems.map((item) => item.id))
    );

    navigate("/outfit-studio");
  }

  const selectedColorHex = selectedItem
    ? colorHex[normalizeColor(selectedItem.color)] || "#b7aa98"
    : "#b7aa98";

  return (
    <div className="harmony-page">
      <header className="harmony-header">
        <Link to="/dashboard" className="harmony-back">
          <ArrowLeft size={18} />
          Back to Wardrobe
        </Link>

        <div className="harmony-brand">
          StyleSync<span>.</span>
        </div>
      </header>

      <main className="harmony-main">
        <section className="harmony-hero">
          <div className="harmony-hero-icon">
            <Palette size={25} />
          </div>

          <p className="harmony-eyebrow">
            YOUR PERSONAL COLOR GUIDE
          </p>

          <h1>Discover Your Color Harmony</h1>

          <p>
            Pick a piece from your wardrobe and discover colors
            that complement it, along with clothes you already own.
          </p>
        </section>

        <section className="harmony-selection">
          <div className="harmony-section-heading">
            <div>
              <span className="harmony-step">STEP 01</span>
              <h2>Choose your starting piece</h2>
              <p>Select an item to explore its color combinations.</p>
            </div>

            <Shirt size={25} />
          </div>

          {wardrobe.length === 0 ? (
            <div className="harmony-empty">
              <Shirt size={35} />
              <h3>Your wardrobe is empty</h3>
              <p>
                Add clothing items to your wardrobe to start matching colors.
              </p>

              <Link
                to="/dashboard"
                className="harmony-primary-button"
              >
                Go to My Wardrobe
              </Link>
            </div>
          ) : (
            <div className="harmony-item-grid">
              {wardrobe.map((item) => (
                <button
                  key={item.id}
                  className={`harmony-item-card ${
                    selectedItemId === item.id ? "selected" : ""
                  }`}
                  onClick={() => selectItem(item.id)}
                >
                  <div className="harmony-item-image">
                    {item.image ? (
                      <img src={item.image} alt={item.name} />
                    ) : (
                      <span>{item.emoji || "👕"}</span>
                    )}

                    {selectedItemId === item.id && (
                      <span className="harmony-selected-check">
                        <Check size={15} />
                      </span>
                    )}
                  </div>

                  <div className="harmony-item-info">
                    <h3>{item.name}</h3>
                    <p>{item.category} · {item.color}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {selectedItem && harmony && (
          <>
            <section className="harmony-palette-section">
              <div className="harmony-section-heading">
                <div>
                  <span className="harmony-step">STEP 02</span>
                  <h2>Your color palette</h2>
                  <p>{harmony.description}</p>
                </div>

                <Sparkles size={25} />
              </div>

              <div className="harmony-base-color">
                <div
                  className="harmony-color-circle"
                  style={{ backgroundColor: selectedColorHex }}
                />

                <div>
                  <span>YOUR SELECTED COLOR</span>
                  <h3>{selectedItem.color}</h3>
                </div>
              </div>

              <h3 className="harmony-subheading">
                Colors that complement it
              </h3>

              <div className="harmony-color-grid">
                {harmony.colors.map((color) => (
                  <div className="harmony-color-card" key={color}>
                    <div
                      className="harmony-color-swatch"
                      style={{
                        backgroundColor:
                          colorHex[normalizeColor(color)] || "#b7aa98",
                      }}
                    />

                    <span>{color}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="harmony-matches-section">
              <div className="harmony-section-heading">
                <div>
                  <span className="harmony-step">STEP 03</span>
                  <h2>Find matches in your wardrobe</h2>
                  <p>
                    These pieces have colors from your recommended palette.
                  </p>
                </div>

                <Shirt size={25} />
              </div>

              {matchingItems.length === 0 ? (
                <div className="harmony-empty">
                  <Palette size={32} />
                  <h3>No matching pieces yet</h3>
                  <p>
                    Your wardrobe doesn't contain these suggested colors
                    just yet. Try selecting another clothing item.
                  </p>
                </div>
              ) : (
                <>
                  <div className="harmony-match-grid">
                    {matchingItems.map((item) => {
                      const isSelected = selectedMatches.includes(item.id);

                      return (
                        <button
                          key={item.id}
                          className={`harmony-match-card ${
                            isSelected ? "selected" : ""
                          }`}
                          onClick={() => toggleMatch(item.id)}
                        >
                          <div className="harmony-match-image">
                            {item.image ? (
                              <img src={item.image} alt={item.name} />
                            ) : (
                              <span>{item.emoji || "👕"}</span>
                            )}

                            {isSelected && (
                              <span className="harmony-selected-check">
                                <Check size={15} />
                              </span>
                            )}
                          </div>

                          <div className="harmony-match-info">
                            <h3>{item.name}</h3>
                            <p>{item.category} · {item.color}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <p className="harmony-selection-count">
                    {selectedMatches.length} matching piece(s) selected
                  </p>
                </>
              )}

              <button
                className="harmony-primary-button"
                onClick={createOutfit}
              >
                Create Outfit
                <Sparkles size={16} />
              </button>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default ColorHarmony;

