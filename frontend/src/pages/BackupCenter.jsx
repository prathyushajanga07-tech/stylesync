import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Download,
  Upload,
  Database,
  ShieldCheck,
  FileJson,
  CheckCircle2,
  AlertCircle,
  Clock,
  HardDrive,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { writeStorage, clearStyleSyncStorage } from "../utils/storage";
import "./BackupCenter.css";

const BACKUP_FORMAT = "stylesync-backup";
const BACKUP_VERSION = 1;
const MAX_FILE_SIZE = 25 * 1024 * 1024;

const DATA_LABELS = {
  "stylesync-wardrobe": "Digital Wardrobe",
  "stylesync-outfits": "Saved Outfits",
  "stylesync-favorites": "Favorite Clothing",
  "stylesync-outfit-calendar": "Outfit Calendar",
  "stylesync-wishlist": "Shopping Wishlist",
  "stylesync-purchases": "Purchase History",
  "stylesync-monthly-budget": "Monthly Budget",
  "stylesync-notification-state": "Notification Preferences",
  "stylesync-unread-notification-count": "Unread Notification Count",
  "stylesync-user-settings": "Profile & Settings",
  "stylesync-style-journal": "Style Journal",
  "stylesync-trips": "Travel Studio",
  "stylesync-lookbook-settings": "Digital Lookbook",
  "stylesync-outfit-history": "Outfit Journal",
  "stylesync-care": "Wardrobe Care",
};

function getAppStorage() {
  const storage = {};

  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);

    if (key?.startsWith("stylesync-")) {
      storage[key] = localStorage.getItem(key);
    }
  }

  return storage;
}

function getDataLabel(key) {
  return (
    DATA_LABELS[key] ||
    key
      .replace("stylesync-", "")
      .replaceAll("-", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase())
  );
}

function getRecordCount(value) {
  try {
    const parsed = JSON.parse(value);

    if (Array.isArray(parsed)) {
      return `${parsed.length} records`;
    }

    if (parsed && typeof parsed === "object") {
      return `${Object.keys(parsed).length} entries`;
    }

    return "Saved value";
  } catch {
    return "Saved value";
  }
}

function createBackupFile() {
  const storage = getAppStorage();

  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    app: "StyleSync",
    createdAt: new Date().toISOString(),
    storage,
  };
}

function BackupCenter() {
  const fileInputRef = useRef(null);

  const [backupFile, setBackupFile] = useState(null);
  const [backupPreview, setBackupPreview] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [isExporting, setIsExporting] = useState(false);

  const currentStorage = getAppStorage();
  const currentKeys = Object.keys(currentStorage);

  const totalSize = new Blob([JSON.stringify(currentStorage)]).size;

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  const handleExport = () => {
    try {
      setIsExporting(true);
      setMessage("");

      const backup = createBackupFile();
      const json = JSON.stringify(backup, null, 2);
      const blob = new Blob([json], {
        type: "application/json",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      const date = new Date().toISOString().slice(0, 10);

      link.href = url;
      link.download = `stylesync-backup-${date}.json`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);

      showMessage(
        `Backup exported successfully! ${Object.keys(backup.storage).length} data sections included.`
      );
    } catch {
      showMessage(
        "Something went wrong while creating your backup.",
        "error"
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleFileSelection = async (event) => {
    const file = event.target.files?.[0];

    setBackupFile(null);
    setBackupPreview(null);
    setMessage("");

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".json")) {
      showMessage("Please select a valid JSON backup file.", "error");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      showMessage("This backup is too large. The maximum size is 25 MB.", "error");
      event.target.value = "";
      return;
    }

    try {
      const content = await file.text();
      const parsed = JSON.parse(content);

      if (
        parsed.format !== BACKUP_FORMAT ||
        parsed.app !== "StyleSync" ||
        parsed.version !== BACKUP_VERSION ||
        !parsed.storage ||
        typeof parsed.storage !== "object" ||
        Array.isArray(parsed.storage)
      ) {
        throw new Error("Invalid backup structure.");
      }

      const entries = Object.entries(parsed.storage);

      if (
        entries.some(
          ([key, value]) =>
            !key.startsWith("stylesync-") ||
            typeof value !== "string"
        )
      ) {
        throw new Error("The backup contains unsupported data.");
      }

      // Validate serialized values before accepting the backup.
      entries.forEach(([, value]) => JSON.parse(value));

      setBackupFile(file);
      setBackupPreview({
        createdAt: parsed.createdAt,
        entries,
        size: file.size,
      });

      showMessage("Backup file validated successfully.");
    } catch {
      showMessage(
        "We couldn't validate this file. Please select a StyleSync backup.",
        "error"
      );

      event.target.value = "";
    }
  };

  const handleRestore = async () => {
    if (!backupFile || !backupPreview) return;

    const confirmed = window.confirm(
      "Restoring this backup will replace your current StyleSync data. Export your current data first if you want to keep it. Continue?"
    );

    if (!confirmed) return;

    try {
      const content = await backupFile.text();
      const parsed = JSON.parse(content);

      // Validate all serialized values before clearing existing data.
      const restoredEntries = Object.entries(parsed.storage).map(
        ([key, serializedValue]) => {
          if (
            !key.startsWith("stylesync-") ||
            typeof serializedValue !== "string"
          ) {
            throw new Error("Unsupported backup data.");
          }

          return [key, JSON.parse(serializedValue)];
        }
      );

      if (!clearStyleSyncStorage()) {
        throw new Error("Could not clear existing StyleSync data.");
      }

      for (const [key, value] of restoredEntries) {
        if (!writeStorage(key, value)) {
          throw new Error(`Could not restore ${key}.`);
        }
      }

      window.dispatchEvent(
        new Event("stylesync-notification-count-change")
      );

      setBackupFile(null);
      setBackupPreview(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      showMessage(
        "Your StyleSync backup has been restored successfully!"
      );
    } catch {
      showMessage("The backup could not be restored.", "error");
    }
  };

  const handleRemovePreview = () => {
    setBackupFile(null);
    setBackupPreview(null);
    setMessage("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="backup-page">
      <div className="backup-container">
        <Link to="/dashboard" className="backup-back-link">
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <header className="backup-header">
          <div>
            <span className="backup-eyebrow">
              YOUR DATA, YOUR CONTROL
            </span>

            <h1>Backup Center</h1>

            <p>
              Keep your StyleSync experience safe. Export your data
              or restore it whenever you need.
            </p>
          </div>

          <div className="backup-header-icon">
            <Database size={35} />
          </div>
        </header>

        {message && (
          <div className={`backup-message ${messageType}`}>
            {messageType === "success" ? (
              <CheckCircle2 size={19} />
            ) : (
              <AlertCircle size={19} />
            )}

            <span>{message}</span>
          </div>
        )}

        <section className="backup-overview">
          <div className="backup-section-heading">
            <div>
              <span className="backup-eyebrow">YOUR DATA OVERVIEW</span>
              <h2>Everything in one place.</h2>
            </div>

            <span className="backup-live-label">
              <span className="backup-live-dot"></span>
              Live storage
            </span>
          </div>

          <div className="backup-stats">
            <article className="backup-stat-card">
              <div className="backup-stat-icon">
                <Database size={21} />
              </div>
              <span>Data sections</span>
              <strong>{currentKeys.length}</strong>
            </article>

            <article className="backup-stat-card">
              <div className="backup-stat-icon">
                <HardDrive size={21} />
              </div>
              <span>Storage size</span>
              <strong>{formatSize(totalSize)}</strong>
            </article>

            <article className="backup-stat-card">
              <div className="backup-stat-icon">
                <ShieldCheck size={21} />
              </div>
              <span>Backup format</span>
              <strong>JSON</strong>
            </article>
          </div>
        </section>

        <section className="backup-actions">
          <article className="backup-action-card">
            <div className="backup-action-icon">
              <Download size={25} />
            </div>

            <span className="backup-eyebrow">SAVE YOUR PROGRESS</span>
            <h2>Export your backup</h2>

            <p>
              Download a JSON file containing your saved StyleSync
              data, including wardrobe items, outfits, plans,
              preferences and more.
            </p>

            <div className="backup-action-details">
              <FileJson size={18} />
              <span>One portable JSON file</span>
            </div>

            <button
              className="backup-primary-button"
              onClick={handleExport}
              disabled={isExporting}
            >
              <Download size={18} />
              {isExporting ? "Preparing..." : "Download backup"}
            </button>
          </article>

          <article className="backup-action-card restore-card">
            <div className="backup-action-icon">
              <Upload size={25} />
            </div>

            <span className="backup-eyebrow">WELCOME BACK</span>
            <h2>Restore your backup</h2>

            <p>
              Select a previously exported StyleSync JSON file.
              We'll validate it and show you what's inside before
              restoring your data.
            </p>

            <div className="backup-action-details">
              <ShieldCheck size={18} />
              <span>File validation before restore</span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileSelection}
              className="backup-hidden-input"
            />

            <button
              className="backup-secondary-button"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={18} />
              Choose backup file
            </button>
          </article>
        </section>

        {backupPreview && (
          <section className="backup-preview">
            <div className="backup-section-heading">
              <div>
                <span className="backup-eyebrow">BACKUP VALIDATED</span>
                <h2>Ready to restore</h2>
              </div>

              <button
                className="backup-icon-button"
                onClick={handleRemovePreview}
                aria-label="Remove selected backup"
                title="Remove selected backup"
              >
                <Trash2 size={18} />
              </button>
            </div>

            <div className="backup-file-info">
              <FileJson size={28} />

              <div>
                <strong>{backupFile.name}</strong>
                <span>
                  {formatSize(backupPreview.size)} ·{" "}
                  {backupPreview.entries.length} data sections
                </span>
              </div>
            </div>

            {backupPreview.createdAt && (
              <div className="backup-date">
                <Clock size={16} />
                Backup created:{" "}
                {Number.isNaN(Date.parse(backupPreview.createdAt))
                  ? "Date unavailable"
                  : new Date(backupPreview.createdAt).toLocaleString()}
              </div>
            )}

            <div className="backup-preview-list">
              {backupPreview.entries.map(([key, value]) => (
                <div className="backup-preview-row" key={key}>
                  <span>{getDataLabel(key)}</span>
                  <strong>{getRecordCount(value)}</strong>
                </div>
              ))}
            </div>

            <div className="backup-restore-warning">
              <AlertCircle size={19} />
              <p>
                Restoring replaces your current StyleSync local data
                with the contents of this backup. Download a current
                backup first if you want to preserve it.
              </p>
            </div>

            <button
              className="backup-primary-button restore-confirm-button"
              onClick={handleRestore}
            >
              <RefreshCw size={18} />
              Restore this backup
            </button>
          </section>
        )}

        <section className="backup-data-section">
          <div className="backup-section-heading">
            <div>
              <span className="backup-eyebrow">INCLUDED IN YOUR BACKUP</span>
              <h2>Your StyleSync data.</h2>
            </div>
          </div>

          {currentKeys.length > 0 ? (
            <div className="backup-data-grid">
              {currentKeys.map((key) => (
                <div className="backup-data-item" key={key}>
                  <div className="backup-data-check">
                    <CheckCircle2 size={17} />
                  </div>

                  <div>
                    <strong>{getDataLabel(key)}</strong>
                    <span>{getRecordCount(currentStorage[key])}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="backup-empty-state">
              <Database size={30} />
              <h3>No saved data yet</h3>
              <p>
                Your StyleSync data will appear here as you use the app.
              </p>
            </div>
          )}
        </section>

        <footer className="backup-footer">
          <ShieldCheck size={19} />
          <p>
            Your backup is created locally in your browser. StyleSync
            does not upload it to an external server.
          </p>
        </footer>
      </div>
    </div>
  );
}

export default BackupCenter;