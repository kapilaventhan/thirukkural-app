import React, { useState, useEffect } from "react";
import { Edit3, Check, Trash } from "lucide-react";

interface NotesProps {
  number: number;
  theme?: "light" | "dark" | "high-contrast";
}

export default function KuralNotes({ number, theme = "light" }: NotesProps) {
  const [noteText, setNoteText] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [savedNote, setSavedNote] = useState("");

  // Load saved notes for this Kural on mount/change
  useEffect(() => {
    const allNotesJson = localStorage.getItem("thirukkural_personal_notes");
    if (allNotesJson) {
      try {
        const parsed = JSON.parse(allNotesJson);
        const kuralNote = parsed[number] || "";
        setSavedNote(kuralNote);
        setNoteText(kuralNote);
      } catch (e) {
        console.error("Notes loader parsed error:", e);
      }
    } else {
      setSavedNote("");
      setNoteText("");
    }
    setIsEditing(false);
  }, [number]);

  const handleSaveNote = () => {
    const allNotesJson = localStorage.getItem("thirukkural_personal_notes") || "{}";
    try {
      const parsed = JSON.parse(allNotesJson);
      if (noteText.trim() === "") {
        delete parsed[number];
        setSavedNote("");
      } else {
        parsed[number] = noteText.trim();
        setSavedNote(noteText.trim());
      }
      localStorage.setItem("thirukkural_personal_notes", JSON.stringify(parsed));
      setIsEditing(false);
    } catch (e) {
      console.error("Failed to write thirukkural notes:", e);
    }
  };

  const handleDeleteNote = () => {
    const allNotesJson = localStorage.getItem("thirukkural_personal_notes") || "{}";
    try {
      const parsed = JSON.parse(allNotesJson);
      delete parsed[number];
      localStorage.setItem("thirukkural_personal_notes", JSON.stringify(parsed));
      setSavedNote("");
      setNoteText("");
      setIsEditing(false);
    } catch (e) {
      console.error("Failed to delete thirukkural notes:", e);
    }
  };

  let containerClass = "bg-white border-stone-200 text-[#2D2A26] shadow-3xs";
  let titleClass = "text-stone-800";
  let borderClass = "border-stone-100";
  let displayCardClass = "bg-stone-50 border-stone-200 text-stone-700";
  let textInputClass = "border border-stone-200 text-[#2D2A26] placeholder:text-stone-400 bg-stone-50 focus:bg-white focus:ring-1 focus:ring-[#8B0000]/15";
  let btnCancelClass = "bg-stone-100 border-stone-200 text-stone-600 hover:bg-stone-200";

  if (theme === "dark") {
    containerClass = "bg-slate-900 border border-slate-800 text-slate-100 shadow-xl";
    titleClass = "text-white";
    borderClass = "border-slate-800";
    displayCardClass = "bg-slate-950 border border-slate-800 text-slate-300";
    textInputClass = "border border-slate-800 text-slate-205 placeholder:text-slate-500 bg-slate-950 focus:bg-slate-900 focus:ring-amber-500/15";
    btnCancelClass = "bg-slate-805 border-slate-700 text-slate-205 hover:bg-slate-750";
  } else if (theme === "high-contrast") {
    containerClass = "bg-black border border-yellow-405 text-yellow-300 shadow-none";
    titleClass = "text-yellow-300";
    borderClass = "border-yellow-400";
    displayCardClass = "bg-black border border-yellow-400 text-yellow-300";
    textInputClass = "bg-black border-2 border-yellow-400 text-yellow-300 placeholder:text-yellow-500 focus:ring-yellow-405";
    btnCancelClass = "bg-black border border-yellow-400 text-yellow-300";
  }

  return (
    <div className={`rounded-xl p-4 space-y-3 border ${containerClass}`}>
      <div className={`flex items-center justify-between border-b pb-2 ${borderClass}`}>
        <div className={`flex items-center gap-1.5 ${titleClass}`}>
          <Edit3 className="w-4 h-4 text-[#8B0000] dark:text-amber-400" />
          <h4 className="text-xs font-bold font-display">Personal Reflections & Study Notes</h4>
        </div>
        {savedNote && !isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="text-[10px] font-bold text-[#8B0000] dark:text-amber-400 hover:underline cursor-pointer"
          >
            Edit Note
          </button>
        )}
      </div>

      {!isEditing && savedNote ? (
        <div className={`p-3 rounded-lg text-xs tracking-wide leading-relaxed font-serif relative border ${displayCardClass}`}>
          <p className="whitespace-pre-wrap">{savedNote}</p>
        </div>
      ) : isEditing || !savedNote ? (
        <div className="space-y-2">
          <textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Jot down notes or modern life applications about this Kural code to remember..."
            className={`w-full h-16 p-2 text-xs font-semibold rounded-lg focus:outline-none ${textInputClass}`}
          />
          <div className="flex items-center justify-end gap-2 text-xs font-bold">
            {savedNote && (
              <button
                onClick={handleDeleteNote}
                className="bg-rose-50 border border-rose-200 text-rose-700 py-1.5 px-2.5 rounded-lg hover:bg-rose-100 transition-colors cursor-pointer flex items-center gap-1 shrink-0"
              >
                <Trash className="w-3 h-3" />
                <span>Delete</span>
              </button>
            )}
            {isEditing && savedNote && (
              <button
                onClick={() => {
                  setNoteText(savedNote);
                  setIsEditing(false);
                }}
                className={`py-1.5 px-2.5 rounded-lg border transition-colors cursor-pointer ${btnCancelClass}`}
              >
                Cancel
              </button>
            )}
            <button
              onClick={handleSaveNote}
              className="bg-[#8B0000] hover:bg-[#720000] text-stone-100 py-1.5 px-3 rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Save Reflection</span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
