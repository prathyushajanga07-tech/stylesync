
import { useState, useEffect } from "react";
import {
  ArrowLeft, Shirt, Sparkles, Plus, X, Save, Trash2, Check,
  Pencil, Ban, Eye, CalendarDays, Tag, WandSparkles, RefreshCw,
  ArrowRight, CloudSun, Cloud, CloudRain, Snowflake,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./OutfitStudio.css";

const occasions = [
  "Casual", "College", "Work", "Party", "Wedding", "Vacation", "Other",
];

function OutfitStudio() {
  const [wardrobe, setWardrobe] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [outfitName, setOutfitName] = useState("");
  const [selectedOccasion, setSelectedOccasion] = useState("Casual");
  const [filterOccasion, setFilterOccasion] = useState("All");
  const [recommendation, setRecommendation] = useState(null);
  const [selectedWeather, setSelectedWeather] = useState("Sunny");
  const [weatherRecommendation, setWeatherRecommendation] = useState(null);

  const [savedOutfits, setSavedOutfits] = useState(() => {
    try {
      const saved = localStorage.getItem("stylesync-outfits");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [editingOutfitId, setEditingOutfitId] = useState(null);
  const [viewingOutfitId, setViewingOutfitId] = useState(null);

  const viewingOutfit = savedOutfits.find(
    (outfit) => outfit.id === viewingOutfitId
  );

  const filteredOutfits =
    filterOccasion === "All"
      ? savedOutfits
      : savedOutfits.filter(
          (outfit) => (outfit.occasion || "Other") === filterOccasion
        );

  const weatherOptions = [
    {
      name: "Sunny",
      icon: CloudSun,
      description: "Light and breathable outfits",
    },
    {
      name: "Cloudy",
      icon: Cloud,
      description: "Comfortable everyday layers",
    },
    {
      name: "Rainy",
      icon: CloudRain,
      description: "Practical rainy-day outfits",
    },
    {
      name: "Cold",
      icon: Snowflake,
      description: "Cozy and warm combinations",
    },
  ];

  useEffect(() => {
    try {
      const savedWardrobe = JSON.parse(
        localStorage.getItem("stylesync-wardrobe") || "[]"
      );
      setWardrobe(savedWardrobe);
    } catch {
      setWardrobe([]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("stylesync-outfits", JSON.stringify(savedOutfits));
  }, [savedOutfits]);

  function toggleItem(item) {
    const alreadySelected = selectedItems.some(
      (selected) => selected.id === item.id
    );

    if (alreadySelected) {
      setSelectedItems((prev) =>
        prev.filter((selected) => selected.id !== item.id)
      );
    } else {
      setSelectedItems((prev) => [...prev, item]);
    }
  }

  // Build valid outfit combinations from the wardrobe.
  function getOutfitCombinations() {
    const tops = wardrobe.filter((item) => item.category === "Tops");
    const bottoms = wardrobe.filter((item) => item.category === "Bottoms");
    const dresses = wardrobe.filter((item) => item.category === "Dresses");
    const shoes = wardrobe.filter((item) => item.category === "Shoes");
    const accessories = wardrobe.filter(
      (item) => item.category === "Accessories"
    );

    const combinations = [];

    if (tops.length && bottoms.length && shoes.length) {
      tops.forEach((top) => {
        bottoms.forEach((bottom) => {
          shoes.forEach((shoe) => {
            const base = [top, bottom, shoe];
            combinations.push(base);

            accessories.forEach((accessory) => {
              combinations.push([...base, accessory]);
            });
          });
        });
      });
    }

    if (dresses.length && shoes.length) {
      dresses.forEach((dress) => {
        shoes.forEach((shoe) => {
          const base = [dress, shoe];
          combinations.push(base);

          accessories.forEach((accessory) => {
            combinations.push([...base, accessory]);
          });
        });
      });
    }

    return combinations;
  }

  function chooseDifferentCombination(combinations, previousItems) {
    if (!combinations.length) return null;

    const signature = (items) =>
      items.map((item) => item.id).sort().join("-");

    const previousSignature = previousItems
      ? signature(previousItems)
      : null;

    const alternatives = combinations.filter(
      (items) => signature(items) !== previousSignature
    );

    const available = alternatives.length ? alternatives : combinations;

    return available[Math.floor(Math.random() * available.length)];
  }

  // Smart Outfit Generator.
  function generateRecommendation() {
    const combinations = getOutfitCombinations();

    if (!combinations.length) {
      alert(
        "Your wardrobe needs either a Top, Bottom and Shoes combination or a Dress and Shoes combination."
      );
      return;
    }

    const chosenItems = chooseDifferentCombination(
      combinations,
      recommendation?.items
    );

    const hasDress = chosenItems.some(
      (item) => item.category === "Dresses"
    );

    setRecommendation({
      items: chosenItems,
      name: hasDress ? "The Dress Edit" : "Everyday Combination",
      occasion: "Casual",
    });
  }

  function useRecommendation() {
    if (!recommendation) return;

    setSelectedItems([...recommendation.items]);
    setOutfitName(recommendation.name);
    setSelectedOccasion(recommendation.occasion || "Casual");
    setEditingOutfitId(null);
    setViewingOutfitId(null);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Weather-inspired outfit generator.
  function generateWeatherOutfit() {
    const combinations = getOutfitCombinations();

    if (!combinations.length) {
      alert(
        "Add a Top, Bottom and Shoes or a Dress and Shoes to your wardrobe first."
      );
      return;
    }

    const chosenItems = chooseDifferentCombination(
      combinations,
      weatherRecommendation?.items
    );

    setWeatherRecommendation({
      weather: selectedWeather,
      items: chosenItems,
      name: `${selectedWeather} Day Outfit`,
    });
  }

  function useWeatherRecommendation() {
    if (!weatherRecommendation) return;

    setSelectedItems([...weatherRecommendation.items]);
    setOutfitName(weatherRecommendation.name);
    setSelectedOccasion("Casual");
    setEditingOutfitId(null);
    setViewingOutfitId(null);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function saveOutfit() {
    if (!outfitName.trim()) {
      alert("Please enter an outfit name.");
      return;
    }

    if (!selectedItems.length) {
      alert("Please select at least one clothing item.");
      return;
    }

    if (editingOutfitId !== null) {
      setSavedOutfits((prev) =>
        prev.map((outfit) =>
          outfit.id === editingOutfitId
            ? {
                ...outfit,
                name: outfitName.trim(),
                items: selectedItems,
                occasion: selectedOccasion,
              }
            : outfit
        )
      );

      alert("Your outfit has been updated!");
    } else {
      const newOutfit = {
        id: Date.now(),
        name: outfitName.trim(),
        items: selectedItems,
        occasion: selectedOccasion,
      };

      setSavedOutfits((prev) => [...prev, newOutfit]);
      alert("Your outfit has been saved!");
    }

    cancelEditing();
  }

  function startEditing(outfit) {
    setEditingOutfitId(outfit.id);
    setOutfitName(outfit.name);
    setSelectedItems([...outfit.items]);
    setSelectedOccasion(outfit.occasion || "Other");
    setViewingOutfitId(null);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEditing() {
    setEditingOutfitId(null);
    setOutfitName("");
    setSelectedItems([]);
    setSelectedOccasion("Casual");
  }

  function openOutfitDetails(outfit) {
    setViewingOutfitId(outfit.id);
    cancelEditing();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function backToSavedOutfits() {
    setViewingOutfitId(null);
  }

  function deleteOutfit(id) {
    setSavedOutfits((prev) =>
      prev.filter((outfit) => outfit.id !== id)
    );

    if (editingOutfitId === id) cancelEditing();
    if (viewingOutfitId === id) setViewingOutfitId(null);
  }

  return (
    <div className="outfit-studio">
      <header className="studio-header">
        <Link to="/dashboard" className="back-link">
          <ArrowLeft size={18} />
          Back to Wardrobe
        </Link>

        <div className="studio-brand">
          StyleSync<span>.</span>
        </div>
      </header>

      <main className="studio-content">
        {viewingOutfit ? (
          <>
            <button
              className="details-back-button"
              onClick={backToSavedOutfits}
            >
              <ArrowLeft size={17} />
              Back to Saved Outfits
            </button>

            <section className="outfit-details-page">
              <div className="details-heading">
                <span className="studio-eyebrow">
                  <Sparkles size={14} />
                  YOUR PERSONAL COLLECTION
                </span>

                <h1>{viewingOutfit.name}</h1>
                <p>A closer look at your saved outfit combination.</p>

                <div className="details-count">
                  <Shirt size={17} />
                  {viewingOutfit.items.length} clothing pieces
                </div>

                <div className="occasion-badge details-occasion">
                  <CalendarDays size={15} />
                  {viewingOutfit.occasion || "Other"}
                </div>
              </div>

              <div className="details-items-grid">
                {viewingOutfit.items.map((item) => (
                  <article className="details-item-card" key={item.id}>
                    <div className="details-item-image">
                      {item.image ? (
                        <img src={item.image} alt={item.name} />
                      ) : (
                        <span>{item.emoji || "👕"}</span>
                      )}
                    </div>

                    <div className="details-item-info">
                      <h3>{item.name}</h3>
                      <p>{item.category || "Uncategorized"}</p>
                    </div>
                  </article>
                ))}
              </div>

              <div className="details-actions">
                <button
                  className="details-edit-button"
                  onClick={() => startEditing(viewingOutfit)}
                >
                  <Pencil size={17} />
                  Edit Outfit
                </button>

                <button
                  className="details-delete-button"
                  onClick={() => deleteOutfit(viewingOutfit.id)}
                >
                  <Trash2 size={17} />
                  Delete Outfit
                </button>
              </div>
            </section>
          </>
        ) : (
          <>
            <div className="studio-heading">
              <span className="studio-eyebrow">
                <Sparkles size={15} />
                YOUR PERSONAL STYLING SPACE
              </span>

              <h1>Outfit Studio</h1>
              <p>Mix, match, and create outfits from your wardrobe.</p>
            </div>

            {/* WEATHER STUDIO */}
            <section className="weather-section">
              <div className="weather-heading">
                <span className="studio-eyebrow">
                  <CloudSun size={15} />
                  WEATHER-BASED STYLING
                </span>

                <h2>Dress for the day</h2>
                <p>Choose the weather for your outfit inspiration.</p>
              </div>

              <div className="weather-options">
                {weatherOptions.map((option) => {
                  const WeatherIcon = option.icon;

                  return (
                    <button
                      key={option.name}
                      className={`weather-option ${
                        selectedWeather === option.name ? "active" : ""
                      }`}
                      onClick={() => setSelectedWeather(option.name)}
                    >
                      <WeatherIcon size={25} />
                      <strong>{option.name}</strong>
                      <span>{option.description}</span>
                    </button>
                  );
                })}
              </div>

              <button
                className="weather-generate-button"
                onClick={generateWeatherOutfit}
                disabled={wardrobe.length === 0}
              >
                <Sparkles size={17} />
                Generate {selectedWeather} Outfit
              </button>

              {weatherRecommendation && (
                <div className="weather-result">
                  <div className="weather-result-heading">
                    <div>
                      <span className="studio-eyebrow">
                        <Sparkles size={14} />
                        YOUR WEATHER MATCH
                      </span>

                      <h3>{weatherRecommendation.name}</h3>
                    </div>

                    <button
                      className="surprise-button"
                      onClick={generateWeatherOutfit}
                    >
                      <RefreshCw size={16} />
                      Try Another
                    </button>
                  </div>

                  <div className="recommendation-items">
                    {weatherRecommendation.items.map((item) => (
                      <div className="recommendation-item" key={item.id}>
                        <div className="recommendation-item-image">
                          {item.image ? (
                            <img src={item.image} alt={item.name} />
                          ) : (
                            <span>{item.emoji || "👕"}</span>
                          )}
                        </div>

                        <div className="recommendation-item-info">
                          <h4>{item.name}</h4>
                          <p>{item.category}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="recommendation-footer">
                    <p>
                      {weatherRecommendation.items.length} pieces from
                      your wardrobe
                    </p>

                    <button
                      className="use-recommendation-button"
                      onClick={useWeatherRecommendation}
                    >
                      Use This Outfit
                      <ArrowRight size={17} />
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* SMART OUTFIT RECOMMENDATIONS */}
            <section className="recommendation-section">
              <div className="recommendation-heading">
                <span className="studio-eyebrow">
                  <WandSparkles size={15} />
                  YOUR PERSONAL STYLE ASSISTANT
                </span>

                <h2>Need some outfit inspiration?</h2>
                <p>
                  Let StyleSync create a combination using clothes
                  already in your wardrobe.
                </p>
              </div>

              <div className="recommendation-content">
                <div className="recommendation-intro">
                  <div className="recommendation-icon">
                    <WandSparkles size={30} />
                  </div>

                  <div>
                    <h3>Smart Outfit Generator</h3>
                    <p>
                      Discover new combinations without buying anything new.
                    </p>
                  </div>
                </div>

                <button
                  className="generate-outfit-button"
                  onClick={generateRecommendation}
                  disabled={wardrobe.length === 0}
                >
                  <Sparkles size={17} />
                  {recommendation
                    ? "Generate Another Outfit"
                    : "Generate My Outfit"}
                </button>
              </div>

              {recommendation && (
                <div className="recommendation-result">
                  <div className="recommendation-result-heading">
                    <div>
                      <span className="studio-eyebrow">
                        <Sparkles size={14} />
                        STYLE SYNC SUGGESTS
                      </span>
                      <h3>{recommendation.name}</h3>
                    </div>

                    <button
                      className="surprise-button"
                      onClick={generateRecommendation}
                    >
                      <RefreshCw size={16} />
                      Surprise Me
                    </button>
                  </div>

                  <div className="recommendation-items">
                    {recommendation.items.map((item) => (
                      <div className="recommendation-item" key={item.id}>
                        <div className="recommendation-item-image">
                          {item.image ? (
                            <img src={item.image} alt={item.name} />
                          ) : (
                            <span>{item.emoji || "👕"}</span>
                          )}
                        </div>

                        <div className="recommendation-item-info">
                          <h4>{item.name}</h4>
                          <p>{item.category}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="recommendation-footer">
                    <p>
                      {recommendation.items.length} pieces from your wardrobe
                    </p>

                    <button
                      className="use-recommendation-button"
                      onClick={useRecommendation}
                    >
                      Use This Outfit
                      <ArrowRight size={17} />
                    </button>
                  </div>
                </div>
              )}

              {wardrobe.length === 0 && (
                <p className="recommendation-empty">
                  Add clothing to your wardrobe first to receive
                  outfit recommendations.
                </p>
              )}
            </section>

            {/* OUTFIT EDITOR */}
            <section className="outfit-workspace">
              <div className="outfit-preview">
                <div className="workspace-title">
                  {editingOutfitId !== null ? (
                    <Pencil size={20} />
                  ) : (
                    <Shirt size={20} />
                  )}

                  <h2>
                    {editingOutfitId !== null
                      ? "Edit Your Outfit"
                      : "Your Outfit"}
                  </h2>
                </div>

                {editingOutfitId !== null && (
                  <div className="editing-notice">
                    <Pencil size={15} />
                    You are editing a saved outfit.
                  </div>
                )}

                <div className="selected-items">
                  {selectedItems.length === 0 ? (
                    <div className="empty-outfit">
                      <Shirt size={45} />
                      <h3>Your canvas is waiting</h3>
                      <p>Select clothing pieces to start creating.</p>
                    </div>
                  ) : (
                    selectedItems.map((item) => (
                      <div key={item.id} className="selected-item-card">
                        {item.image ? (
                          <img src={item.image} alt={item.name} />
                        ) : (
                          <span className="selected-emoji">
                            {item.emoji || "👕"}
                          </span>
                        )}

                        <span>{item.name}</span>

                        <button
                          onClick={() => toggleItem(item)}
                          aria-label={`Remove ${item.name}`}
                        >
                          <X size={15} />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <p className="item-count">
                  {selectedItems.length} pieces selected
                </p>

                <div className="save-outfit-form">
                  <input
                    type="text"
                    placeholder="Name your outfit..."
                    value={outfitName}
                    onChange={(e) => setOutfitName(e.target.value)}
                  />

                  <div className="occasion-selector">
                    <label htmlFor="outfit-occasion">
                      <CalendarDays size={16} />
                      Choose an occasion
                    </label>

                    <select
                      id="outfit-occasion"
                      value={selectedOccasion}
                      onChange={(e) => setSelectedOccasion(e.target.value)}
                    >
                      {occasions.map((occasion) => (
                        <option key={occasion} value={occasion}>
                          {occasion}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    className="save-outfit-button"
                    onClick={saveOutfit}
                    disabled={selectedItems.length === 0}
                  >
                    <Save size={17} />
                    {editingOutfitId !== null
                      ? "Update Outfit"
                      : "Save Outfit"}
                  </button>
                </div>

                {editingOutfitId !== null && (
                  <button
                    className="cancel-edit-button"
                    onClick={cancelEditing}
                  >
                    <Ban size={16} />
                    Cancel Editing
                  </button>
                )}
              </div>

              <div className="wardrobe-selection">
                <div className="workspace-title">
                  <Plus size={20} />
                  <h2>Add clothing</h2>
                </div>

                <p>Select pieces from your digital wardrobe.</p>

                <div className="wardrobe-items">
                  {wardrobe.length === 0 ? (
                    <div className="wardrobe-placeholder">
                      <Shirt size={35} />
                      <span>Your wardrobe is empty.</span>
                    </div>
                  ) : (
                    wardrobe.map((item) => {
                      const isSelected = selectedItems.some(
                        (selected) => selected.id === item.id
                      );

                      return (
                        <button
                          key={item.id}
                          className={`wardrobe-item ${
                            isSelected ? "selected" : ""
                          }`}
                          onClick={() => toggleItem(item)}
                        >
                          {item.image ? (
                            <img src={item.image} alt={item.name} />
                          ) : (
                            <span className="wardrobe-emoji">
                              {item.emoji || "👕"}
                            </span>
                          )}

                          <span className="wardrobe-item-name">
                            {item.name}
                          </span>

                          <span className="wardrobe-item-category">
                            {item.category}
                          </span>

                          {isSelected && (
                            <span className="selected-label">
                              <Check size={13} /> Added
                            </span>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </section>

            {/* SAVED OUTFITS */}
            <section className="saved-outfits-section">
              <div className="saved-outfits-heading">
                <div>
                  <span className="studio-eyebrow">
                    <Sparkles size={14} />
                    YOUR PERSONAL COLLECTION
                  </span>

                  <h2>Saved Outfits</h2>
                  <p>Your favourite combinations, all in one place.</p>
                </div>

                <span className="outfit-total">
                  {savedOutfits.length} outfits
                </span>
              </div>

              {savedOutfits.length > 0 && (
                <div className="occasion-filter">
                  <Tag size={17} />
                  <label htmlFor="occasion-filter">Filter by occasion</label>

                  <select
                    id="occasion-filter"
                    value={filterOccasion}
                    onChange={(e) => setFilterOccasion(e.target.value)}
                  >
                    <option value="All">All occasions</option>
                    {occasions.map((occasion) => (
                      <option key={occasion} value={occasion}>
                        {occasion}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {savedOutfits.length === 0 ? (
                <div className="no-saved-outfits">
                  <Shirt size={35} />
                  <h3>No saved outfits yet</h3>
                  <p>Create your first combination and save it here!</p>
                </div>
              ) : filteredOutfits.length === 0 ? (
                <div className="no-saved-outfits">
                  <CalendarDays size={35} />
                  <h3>No outfits in this category</h3>
                  <p>Try selecting a different occasion.</p>
                </div>
              ) : (
                <div className="saved-outfits-grid">
                  {filteredOutfits.map((outfit) => (
                    <article
                      className={`saved-outfit-card ${
                        editingOutfitId === outfit.id
                          ? "currently-editing"
                          : ""
                      }`}
                      key={outfit.id}
                    >
                      <div className="saved-outfit-images">
                        {outfit.items.slice(0, 4).map((item) => (
                          <div
                            key={item.id}
                            className="saved-outfit-image"
                          >
                            {item.image ? (
                              <img src={item.image} alt={item.name} />
                            ) : (
                              <span>{item.emoji || "👕"}</span>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="saved-outfit-details">
                        <div>
                          <h3>{outfit.name}</h3>
                          <p>{outfit.items.length} clothing pieces</p>
                        </div>

                        <button
                          className="delete-outfit-button"
                          onClick={() => deleteOutfit(outfit.id)}
                          aria-label={`Delete ${outfit.name}`}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>

                      <div className="occasion-badge">
                        <CalendarDays size={14} />
                        {outfit.occasion || "Other"}
                      </div>

                      <button
                        className="edit-outfit-button"
                        onClick={() => startEditing(outfit)}
                      >
                        <Pencil size={15} />
                        {editingOutfitId === outfit.id
                          ? "Editing this outfit"
                          : "Edit Outfit"}
                      </button>

                      <button
                        className="view-details-button"
                        onClick={() => openOutfitDetails(outfit)}
                      >
                        <Eye size={15} />
                        View Details
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default OutfitStudio;






