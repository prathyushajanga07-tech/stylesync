
import { useState, useEffect } from "react";
import {
  ArrowLeft,
  Shirt,
  Sparkles,
  Plus,
  X,
  Save,
  Trash2,
  Check,
  Pencil,
  Ban,
  Eye,
  CalendarDays,
  Tag,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./OutfitStudio.css";

const occasions = [
  "Casual",
  "College",
  "Work",
  "Party",
  "Wedding",
  "Vacation",
  "Other",
];

function OutfitStudio() {
  const [wardrobe, setWardrobe] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [outfitName, setOutfitName] = useState("");
  const [selectedOccasion, setSelectedOccasion] = useState("Casual");
  const [filterOccasion, setFilterOccasion] = useState("All");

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
          (outfit) =>
            (outfit.occasion || "Other") === filterOccasion
        );

  useEffect(() => {
    const savedWardrobe = JSON.parse(
      localStorage.getItem("stylesync-wardrobe") || "[]"
    );

    setWardrobe(savedWardrobe);
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "stylesync-outfits",
      JSON.stringify(savedOutfits)
    );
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

  function saveOutfit() {
    if (!outfitName.trim()) {
      alert("Please enter an outfit name.");
      return;
    }

    if (selectedItems.length === 0) {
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

    if (editingOutfitId === id) {
      cancelEditing();
    }

    if (viewingOutfitId === id) {
      setViewingOutfitId(null);
    }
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

                <p>
                  A closer look at your saved outfit combination.
                </p>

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
                  <article
                    className="details-item-card"
                    key={item.id}
                  >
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
              <p>
                Mix, match, and create outfits from your wardrobe.
              </p>
            </div>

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
                      <p>
                        Select clothing pieces to start creating.
                      </p>
                    </div>
                  ) : (
                    selectedItems.map((item) => (
                      <div
                        key={item.id}
                        className="selected-item-card"
                      >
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
                      onChange={(e) =>
                        setSelectedOccasion(e.target.value)
                      }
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

            <section className="saved-outfits-section">
              <div className="saved-outfits-heading">
                <div>
                  <span className="studio-eyebrow">
                    <Sparkles size={14} />
                    YOUR PERSONAL COLLECTION
                  </span>

                  <h2>Saved Outfits</h2>
                  <p>
                    Your favourite combinations, all in one place.
                  </p>
                </div>

                <span className="outfit-total">
                  {savedOutfits.length} outfits
                </span>
              </div>

              {savedOutfits.length > 0 && (
                <div className="occasion-filter">
                  <Tag size={17} />

                  <label htmlFor="occasion-filter">
                    Filter by occasion
                  </label>

                  <select
                    id="occasion-filter"
                    value={filterOccasion}
                    onChange={(e) =>
                      setFilterOccasion(e.target.value)
                    }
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
                  <p>
                    Create your first combination and save it here!
                  </p>
                </div>
              ) : filteredOutfits.length === 0 ? (
                <div className="no-saved-outfits">
                  <CalendarDays size={35} />
                  <h3>No outfits in this category</h3>
                  <p>
                    Try selecting a different occasion.
                  </p>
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





