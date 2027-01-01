
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Images,
  Sparkles,
  Download,
  Search,
  Heart,
  Palette,
  X,
  Shirt,
  Pencil,
  Check,
} from "lucide-react";
import { Link } from "react-router-dom";
import { readStorage, writeStorage } from "../utils/storage";
import "./Lookbook.css";

const SETTINGS_KEY = "stylesync-lookbook-settings";

const templates = {
  editorial: {
    label: "Editorial",
    background: "#eee7dc",
    foreground: "#302b26",
    accent: "#a47c53",
    card: "#fffefa",
  },
  minimal: {
    label: "Minimal",
    background: "#f4f2ed",
    foreground: "#292929",
    accent: "#77736d",
    card: "#ffffff",
  },
  classic: {
    label: "Classic",
    background: "#e9e1d6",
    foreground: "#49392c",
    accent: "#98724f",
    card: "#f9f5ee",
  },
};

function Lookbook() {
  const [wardrobe] = useState(() => {
    const savedWardrobe = readStorage("stylesync-wardrobe", []);
    return Array.isArray(savedWardrobe) ? savedWardrobe : [];
  });

  const [outfits] = useState(() => {
    const savedOutfits = readStorage("stylesync-outfits", []);
    return Array.isArray(savedOutfits) ? savedOutfits : [];
  });

  const [settings, setSettings] = useState(() => {
    const savedSettings = readStorage(SETTINGS_KEY, {});
    return savedSettings && typeof savedSettings === "object" && !Array.isArray(savedSettings)
      ? savedSettings
      : {};
  });

  const [template, setTemplate] = useState("editorial");
  const [search, setSearch] = useState("");
  const [occasionFilter, setOccasionFilter] = useState("All");
  const [editingOutfit, setEditingOutfit] = useState(null);
  const [draft, setDraft] = useState({
    title: "",
    occasion: "Casual",
    description: "",
  });
  const [exportingId, setExportingId] = useState(null);

  useEffect(() => {
    writeStorage(SETTINGS_KEY, settings);
  }, [settings]);

  const getOutfitItems = (outfit) => {
    const rawItems =
      outfit.items ||
      outfit.selectedItems ||
      outfit.clothingItems ||
      [];

    return rawItems.map((item) => {
      if (typeof item === "object" && item !== null) {
        return {
          id: item.id,
          name: item.name || "Wardrobe item",
          category: item.category || "Other",
          color: item.color || "",
          emoji: item.emoji || "👕",
          image:
            item.image ||
            item.imageUrl ||
            item.imagePreview ||
            "",
        };
      }

      const found = wardrobe.find(
        (wardrobeItem) =>
          String(wardrobeItem.id) === String(item)
      );

      return found
        ? {
            id: found.id,
            name: found.name || "Wardrobe item",
            category: found.category || "Other",
            color: found.color || "",
            emoji: found.emoji || "👕",
            image:
              found.image ||
              found.imageUrl ||
              found.imagePreview ||
              "",
          }
        : null;
    }).filter(Boolean);
  };

  const getOutfitId = (outfit, index) =>
    String(outfit.id ?? `outfit-${index}`);

  const getDetails = (outfit, index) => {
    const id = getOutfitId(outfit, index);
    const saved = settings[id] || {};

    return {
      id,
      title: saved.title ?? outfit.name ?? `Outfit ${index + 1}`,
      occasion: saved.occasion ?? outfit.occasion ?? "Casual",
      description: saved.description ?? "",
      favorite: saved.favorite ?? false,
      items: getOutfitItems(outfit),
    };
  };

  const occasions = [
    "All",
    "Casual",
    "College",
    "Work",
    "Party",
    "Wedding",
    "Vacation",
    "Other",
  ];

  const lookbookItems = useMemo(() => {
    return outfits.map((outfit, index) =>
      getDetails(outfit, index)
    ).filter((item) => {
      const query = search.toLowerCase();

      const matchesSearch =
        item.title.toLowerCase().includes(query) ||
        item.occasion.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.items.some((piece) =>
          piece.name.toLowerCase().includes(query)
        );

      const matchesOccasion =
        occasionFilter === "All" ||
        item.occasion === occasionFilter;

      return matchesSearch && matchesOccasion;
    });
  }, [outfits, settings, search, occasionFilter]);

  const favoriteCount = Object.values(settings).filter(
    (item) => item.favorite
  ).length;

  const openEditor = (item) => {
    setEditingOutfit(item.id);
    setDraft({
      title: item.title,
      occasion: item.occasion,
      description: item.description,
    });
  };

  const saveDetails = () => {
    if (!draft.title.trim()) return;

    setSettings((previous) => ({
      ...previous,
      [editingOutfit]: {
        ...previous[editingOutfit],
        title: draft.title.trim(),
        occasion: draft.occasion,
        description: draft.description.trim(),
      },
    }));

    setEditingOutfit(null);
  };

  const toggleFavorite = (id) => {
    setSettings((previous) => ({
      ...previous,
      [id]: {
        ...previous[id],
        favorite: !previous[id]?.favorite,
      },
    }));
  };

  const roundedRect = (ctx, x, y, width, height, radius) => {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
  };

  const loadImage = (src) =>
    new Promise((resolve) => {
      if (!src) {
        resolve(null);
        return;
      }

      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => resolve(null);
      image.src = src;
    });

  const drawWrappedText = (
    ctx,
    text,
    x,
    y,
    maxWidth,
    lineHeight,
    maxLines = 3
  ) => {
    const words = String(text || "").split(/\s+/);
    let line = "";
    let lineCount = 0;

    for (const word of words) {
      const testLine = line ? `${line} ${word}` : word;

      if (
        ctx.measureText(testLine).width > maxWidth &&
        line
      ) {
        ctx.fillText(line, x, y);
        y += lineHeight;
        line = word;
        lineCount++;

        if (lineCount >= maxLines) return y;
      } else {
        line = testLine;
      }
    }

    if (line && lineCount < maxLines) {
      ctx.fillText(line, x, y);
      y += lineHeight;
    }

    return y;
  };

  const exportCard = async (item) => {
    setExportingId(item.id);

    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1350;

      const ctx = canvas.getContext("2d");
      const colors = templates[template];

      ctx.fillStyle = colors.background;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = colors.accent;
      ctx.font = "600 24px Arial";
      ctx.fillText("STYLESYNC  /  PERSONAL LOOKBOOK", 75, 85);

      ctx.strokeStyle = colors.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(75, 115);
      ctx.lineTo(1005, 115);
      ctx.stroke();

      ctx.fillStyle = colors.foreground;
      ctx.font = "bold 64px Georgia";
      drawWrappedText(ctx, item.title, 75, 215, 920, 75, 2);

      ctx.fillStyle = colors.accent;
      ctx.font = "600 24px Arial";
      ctx.fillText(item.occasion.toUpperCase(), 75, 340);

      const pieces = item.items.slice(0, 6);
      const columns = 2;
      const gap = 22;
      const cardWidth = 454;
      const cardHeight = 275;
      const startY = 390;

      if (pieces.length === 0) {
        ctx.fillStyle = colors.card;
        roundedRect(ctx, 75, startY, 930, 275, 20);
        ctx.fill();
        ctx.fillStyle = colors.foreground;
        ctx.font = "28px Arial";
        ctx.fillText("Your outfit collection", 110, startY + 145);
      }

      for (let index = 0; index < pieces.length; index++) {
        const piece = pieces[index];
        const column = index % columns;
        const row = Math.floor(index / columns);
        const x = 75 + column * (cardWidth + gap);
        const y = startY + row * (cardHeight + gap);

        ctx.fillStyle = colors.card;
        roundedRect(ctx, x, y, cardWidth, cardHeight, 18);
        ctx.fill();

        const image = await loadImage(piece.image);

        if (image) {
          const imageSize = 180;
          const scale = Math.min(
            imageSize / image.width,
            imageSize / image.height
          );

          const width = image.width * scale;
          const height = image.height * scale;

          ctx.save();
          roundedRect(ctx, x + 18, y + 18, imageSize, imageSize, 12);
          ctx.clip();
          ctx.drawImage(
            image,
            x + 18 + (imageSize - width) / 2,
            y + 18 + (imageSize - height) / 2,
            width,
            height
          );
          ctx.restore();
        } else {
          ctx.fillStyle = colors.background;
          roundedRect(ctx, x + 18, y + 18, 180, 180, 12);
          ctx.fill();
          ctx.font = "72px Arial";
          ctx.fillStyle = colors.foreground;
          ctx.fillText(piece.emoji || "👕", x + 73, y + 125);
        }

        ctx.fillStyle = colors.foreground;
        ctx.font = "bold 25px Arial";
        drawWrappedText(
          ctx,
          piece.name,
          x + 218,
          y + 90,
          215,
          34,
          3
        );

        ctx.fillStyle = colors.accent;
        ctx.font = "20px Arial";
        ctx.fillText(piece.category, x + 218, y + 190);
      }

      const notesY = Math.min(
        startY + Math.ceil(pieces.length / 2) * (cardHeight + gap) + 25,
        1190
      );

      if (item.description) {
        ctx.fillStyle = colors.foreground;
        ctx.font = "italic 25px Georgia";
        drawWrappedText(
          ctx,
          item.description,
          75,
          notesY,
          920,
          38,
          3
        );
      }

      ctx.fillStyle = colors.accent;
      ctx.font = "20px Arial";
      ctx.fillText("YOUR WARDROBE. YOUR STORY.", 75, 1285);

      const link = document.createElement("a");
      link.download = `${item.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")}-lookbook.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (error) {
      console.error("Lookbook export failed:", error);
      alert("Couldn't export this card. Please try again.");
    } finally {
      setExportingId(null);
    }
  };

  return (
    <div className="lookbook-page">
      <header className="lookbook-header">
        <Link to="/dashboard" className="lookbook-back">
          <ArrowLeft size={18} />
          Back to Wardrobe
        </Link>

        <div className="lookbook-brand">
          <Images size={23} />
          <span>StyleSync<span>.</span></span>
        </div>

        <Link to="/outfit-studio" className="lookbook-studio-link">
          <Shirt size={17} />
          Outfit Studio
        </Link>
      </header>

      <main className="lookbook-main">
        <section className="lookbook-hero">
          <div className="lookbook-hero-content">
            <span className="lookbook-eyebrow">
              <Sparkles size={15} />
              YOUR PERSONAL FASHION COLLECTION
            </span>

            <h1>
              Your looks.
              <br />
              <span>Your lookbook.</span>
            </h1>

            <p>
              Turn your saved outfits into a collection of
              beautiful style stories. Customize, celebrate
              and share the looks you love.
            </p>

            <a href="#lookbook-gallery" className="lookbook-hero-button">
              Explore my lookbook
              <ArrowRight size={17} />
            </a>
          </div>

          <div className="lookbook-hero-art">
            <div className="lookbook-art-card lookbook-art-card-back">
              <span>STYLE NOTES</span>
              <Palette size={35} />
            </div>
            <div className="lookbook-art-card lookbook-art-card-front">
              <Images size={45} />
              <strong>MY LOOKBOOK</strong>
              <span>COLLECTION 2026</span>
            </div>
          </div>
        </section>

        <section className="lookbook-stats">
          <div>
            <span>Saved outfits</span>
            <strong>{outfits.length}</strong>
          </div>
          <div>
            <span>Favorite looks</span>
            <strong>{favoriteCount}</strong>
          </div>
          <div>
            <span>Templates</span>
            <strong>03</strong>
          </div>
        </section>

        <section className="lookbook-gallery" id="lookbook-gallery">
          <div className="lookbook-section-heading">
            <div>
              <span className="lookbook-eyebrow">YOUR COLLECTION</span>
              <h2>Explore your looks</h2>
              <p>Every saved outfit is a new page in your style story.</p>
            </div>
          </div>

          <div className="lookbook-toolbar">
            <div className="lookbook-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search outfits or clothing..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={occasionFilter}
              onChange={(event) => setOccasionFilter(event.target.value)}
              aria-label="Filter by occasion"
            >
              {occasions.map((occasion) => (
                <option key={occasion} value={occasion}>
                  {occasion === "All" ? "All occasions" : occasion}
                </option>
              ))}
            </select>
          </div>

          <div className="lookbook-template-section">
            <span>Choose your card style</span>
            <div className="lookbook-template-options">
              {Object.entries(templates).map(([key, item]) => (
                <button
                  key={key}
                  className={
                    template === key
                      ? "lookbook-template active"
                      : "lookbook-template"
                  }
                  onClick={() => setTemplate(key)}
                >
                  <span
                    className={`lookbook-template-swatch ${key}`}
                  />
                  {item.label}
                  {template === key && <Check size={14} />}
                </button>
              ))}
            </div>
          </div>

          {editingOutfit && (
            <section className="lookbook-editor">
              <div className="lookbook-editor-heading">
                <div>
                  <span className="lookbook-eyebrow">CUSTOMIZE YOUR CARD</span>
                  <h3>Edit lookbook details</h3>
                </div>
                <button
                  onClick={() => setEditingOutfit(null)}
                  aria-label="Close editor"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="lookbook-editor-fields">
                <label>
                  Outfit title
                  <input
                    value={draft.title}
                    onChange={(event) =>
                      setDraft({ ...draft, title: event.target.value })
                    }
                    placeholder="Give your look a name"
                  />
                </label>

                <label>
                  Occasion
                  <select
                    value={draft.occasion}
                    onChange={(event) =>
                      setDraft({ ...draft, occasion: event.target.value })
                    }
                  >
                    {occasions.filter((item) => item !== "All").map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </label>

                <label className="lookbook-description-field">
                  Description
                  <textarea
                    rows="3"
                    value={draft.description}
                    onChange={(event) =>
                      setDraft({ ...draft, description: event.target.value })
                    }
                    placeholder="Write something about this look..."
                  />
                </label>
              </div>

              <button
                className="lookbook-save-button"
                onClick={saveDetails}
                disabled={!draft.title.trim()}
              >
                <Check size={17} />
                Save changes
              </button>
            </section>
          )}

          {lookbookItems.length === 0 ? (
            <div className="lookbook-empty">
              <div><Images size={38} /></div>
              <h3>
                {outfits.length === 0
                  ? "Your lookbook is waiting"
                  : "No outfits found"}
              </h3>
              <p>
                {outfits.length === 0
                  ? "Save some outfit combinations in Outfit Studio, and they'll appear here automatically."
                  : "Try changing your search or occasion filter."}
              </p>
              {outfits.length === 0 && (
                <Link to="/outfit-studio" className="lookbook-empty-button">
                  Create your first outfit
                </Link>
              )}
            </div>
          ) : (
            <div className="lookbook-grid">
              {lookbookItems.map((item) => (
                <article className="lookbook-card" key={item.id}>
                  <div className={`lookbook-card-preview ${template}`}>
                    <div className="lookbook-card-brand">
                      STYLESYNC <span>LOOKBOOK</span>
                    </div>

                    <div className="lookbook-card-title">
                      <span>{item.occasion}</span>
                      <h3>{item.title}</h3>
                    </div>

                    <div className="lookbook-card-items">
                      {item.items.length === 0 ? (
                        <div className="lookbook-card-no-items">
                          <Shirt size={38} />
                          <span>No clothing details available</span>
                        </div>
                      ) : (
                        item.items.slice(0, 4).map((piece, index) => (
                          <div
                            className="lookbook-piece"
                            key={`${piece.id ?? piece.name}-${index}`}
                          >
                            {piece.image ? (
                              <img src={piece.image} alt={piece.name} />
                            ) : (
                              <span className="lookbook-piece-emoji">
                                {piece.emoji || "👕"}
                              </span>
                            )}
                            <span className="lookbook-piece-name">
                              {piece.name}
                            </span>
                          </div>
                        ))
                      )}
                    </div>

                    {item.description && (
                      <p className="lookbook-card-description">
                        {item.description}
                      </p>
                    )}

                    <div className="lookbook-card-footer">
                      MY STYLE. MY STORY.
                    </div>
                  </div>

                  <div className="lookbook-card-actions">
                    <button
                      className={item.favorite ? "lookbook-favorite active" : "lookbook-favorite"}
                      onClick={() => toggleFavorite(item.id)}
                      title={item.favorite ? "Remove favorite" : "Add favorite"}
                    >
                      <Heart
                        size={17}
                        fill={item.favorite ? "currentColor" : "none"}
                      />
                    </button>

                    <button
                      onClick={() => openEditor(item)}
                      title="Edit details"
                    >
                      <Pencil size={16} />
                      Edit
                    </button>

                    <button
                      className="lookbook-export-button"
                      onClick={() => exportCard(item)}
                      disabled={exportingId === item.id}
                    >
                      <Download size={16} />
                      {exportingId === item.id ? "Exporting..." : "Export"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="lookbook-footer">
        <strong>StyleSync<span>.</span></strong>
        <p>Your wardrobe. Your creativity. Your lookbook.</p>
      </footer>
    </div>
  );
}

export default Lookbook;

