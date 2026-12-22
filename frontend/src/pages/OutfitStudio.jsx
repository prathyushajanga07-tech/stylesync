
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
} from "lucide-react";
import { Link } from "react-router-dom";
import "./OutfitStudio.css";

function OutfitStudio() {
  const [wardrobe, setWardrobe] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [outfitName, setOutfitName] = useState("");

  const [savedOutfits, setSavedOutfits] = useState(() => {
    try {
      const saved = localStorage.getItem("stylesync-outfits");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [editingOutfitId, setEditingOutfitId] = useState(null);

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
  }

  function cancelEditing() {
    setEditingOutfitId(null);
    setOutfitName("");
    setSelectedItems([]);
  }

  function deleteOutfit(id) {
    setSavedOutfits((prev) =>
      prev.filter((outfit) => outfit.id !== id)
    );

    if (editingOutfitId === id) {
      cancelEditing();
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
        <div className="studio-heading">
          <span className="studio-eyebrow">
            <Sparkles size={15} />
            YOUR PERSONAL STYLING SPACE
          </span>

          <h1>Outfit Studio</h1>
          <p>Mix, match, and create outfits from your wardrobe.</p>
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
              <p>Your favourite combinations, all in one place.</p>
            </div>

            <span className="outfit-total">
              {savedOutfits.length} outfits
            </span>
          </div>

          {savedOutfits.length === 0 ? (
            <div className="no-saved-outfits">
              <Shirt size={35} />
              <h3>No saved outfits yet</h3>
              <p>Create your first combination and save it here!</p>
            </div>
          ) : (
            <div className="saved-outfits-grid">
              {savedOutfits.map((outfit) => (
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
                      <div key={item.id} className="saved-outfit-image">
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

                  <button
                    className="edit-outfit-button"
                    onClick={() => startEditing(outfit)}
                  >
                    <Pencil size={15} />
                    {editingOutfitId === outfit.id
                      ? "Editing this outfit"
                      : "View & Edit Outfit"}
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default OutfitStudio;



