import React, { useState } from "react";
import { Copy, Check, Download, Image as ImageIcon, Sparkles } from "lucide-react";

interface ExporterProps {
  number: number;
  line1: string;
  line2: string;
  translation: string;
  chapter: string;
  theme?: "light" | "dark" | "high-contrast";
}

export default function KuralImageExporter({ number, line1, line2, translation, chapter, theme = "light" }: ExporterProps) {
  const [copied, setCopied] = useState(false);

  // Generate SVG pure client-side for reliable visual download
  const handleDownloadSVG = () => {
    // Escape characters for valid XML attribute representation
    const cleanL1 = line1.replace(/["'&<>]/g, "");
    const cleanL2 = line2.replace(/["'&<>]/g, "");
    const cleanChapter = chapter.replace(/["'&<>]/g, "");
    const cleanTrans = translation.replace(/["'&<>]/g, "");

    const svgWidth = 800;
    const svgHeight = 450;

    const svgContent = `
<svg width="${svgWidth}" height="${svgHeight}" viewBox="0 0 800 450" fill="none" xmlns="http://www.w3.org/2000/svg">
  <!-- Soft Crimson/Champagne Gradient Background -->
  <rect width="800" height="450" rx="24" fill="#FAF9F6"/>
  
  <!-- Subtle Elegant Borders and Corners -->
  <rect x="20" y="20" width="760" height="410" rx="16" fill="none" stroke="#8B0000" stroke-width="1.5" stroke-opacity="0.15"/>
  <rect x="25" y="25" width="750" height="400" rx="12" fill="none" stroke="#2D2A26" stroke-width="0.7" stroke-opacity="0.08"/>
  
  <!-- Decorative corner flourishes -->
  <path d="M 20 40 L 20 20 L 40 20" stroke="#8B0000" stroke-width="3" stroke-linecap="round" fill="none"/>
  <path d="M 780 40 L 780 20 L 760 20" stroke="#8B0000" stroke-width="3" stroke-linecap="round" fill="none"/>
  <path d="M 20 410 L 20 430 L 40 430" stroke="#8B0000" stroke-width="3" stroke-linecap="round" fill="none"/>
  <path d="M 780 410 L 780 430 L 760 430" stroke="#8B0000" stroke-width="3" stroke-linecap="round" fill="none"/>

  <!-- Watermark logo icon -->
  <rect x="375" y="45" width="50" height="50" rx="10" fill="#8B0000"/>
  <text x="400" y="78" fill="#FFFFFF" font-family="'Inter', sans-serif" font-weight="950" font-size="20" text-anchor="middle">திரு</text>
  
  <!-- Metadata Chapter Index -->
  <text x="400" y="130" fill="#8B0000" font-family="'Inter', sans-serif" font-weight="800" font-size="12" letter-spacing="3" text-anchor="middle">KURAL COUPLERT ${number}</text>
  <text x="400" y="152" fill="#78716C" font-family="'Inter', sans-serif" font-weight="500" font-style="italic" font-size="14" text-anchor="middle">Chapter: ${cleanChapter}</text>

  <!-- Main Tamil Verses (The Couplet) -->
  <text x="400" y="215" fill="#1C1917" font-family="'Inter', system-ui, sans-serif" font-weight="800" font-size="22" text-anchor="middle">${cleanL1}</text>
  <text x="400" y="255" fill="#292524" font-family="'Inter', system-ui, sans-serif" font-weight="700" font-size="22" text-anchor="middle">${cleanL2}</text>
  
  <!-- Subtle separating pattern dots -->
  <circle cx="370" cy="295" r="2.5" fill="#8B0000" fill-opacity="0.3"/>
  <circle cx="400" cy="295" r="3.5" fill="#8B0000" fill-opacity="0.3"/>
  <circle cx="430" cy="295" r="2.5" fill="#8B0000" fill-opacity="0.3"/>

  <!-- English translation translation commentary -->
  <text x="400" y="335" fill="#57534E" font-family="'Georgia', serif" font-weight="normal" font-style="italic" font-size="15" text-anchor="middle">"${cleanTrans}"</text>

  <!-- Footer Watermark brand -->
  <text x="400" y="392" fill="#A8A29E" font-family="'Inter', sans-serif" font-weight="600" font-size="10" letter-spacing="1.5" text-anchor="middle">PRESERVED VIA THIRUKKURAL EXPLORER DIGITAL ARCHIVE</text>
</svg>
    `.trim();

    const blob = new Blob([svgContent], { type: "image/svg+xml;charset=utf-8" });
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = `kural_${number}_share_card.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(blobUrl);
  };

  const handleCopyText = () => {
    const formattedKural = `Thirukkural Couplet ${number} (${chapter})\n\nTamil:\n${line1}\n${line2}\n\nEnglish Translation:\n"${translation}"\n\nShared via Thirukkural Explorer`;
    navigator.clipboard.writeText(formattedKural).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  let containerClass = "bg-[#FAF9F6] border-stone-200 text-[#2D2A26] shadow-3xs";
  let titleClass = "text-stone-800";
  let subtitleClass = "text-stone-400";
  let btnCopyClass = "bg-white hover:bg-stone-50 border border-stone-200 text-stone-700 shadow-2xs";
  let btnSveClass = "bg-[#8B0000] hover:bg-[#720000] text-white";

  if (theme === "dark") {
    containerClass = "bg-slate-900 border border-slate-800 text-slate-100 shadow-xl";
    titleClass = "text-white";
    subtitleClass = "text-slate-400";
    btnCopyClass = "bg-slate-805 hover:bg-slate-750 border border-slate-700 text-slate-200 shadow-2xs";
  } else if (theme === "high-contrast") {
    containerClass = "bg-black border border-yellow-405 text-yellow-300 shadow-none";
    titleClass = "text-yellow-300";
    subtitleClass = "text-yellow-400";
    btnCopyClass = "bg-black hover:bg-yellow-400/10 border-2 border-yellow-400 text-yellow-300";
    btnSveClass = "bg-black hover:bg-yellow-405/10 border-2 border-yellow-400 text-yellow-300";
  }

  return (
    <div className={`rounded-xl p-4 space-y-4 relative overflow-hidden border ${containerClass}`}>
      {/* Back glow decoration */}
      <div className="absolute right-0 top-0 w-16 h-16 bg-[#8B0000]/5 rounded-bl-full pointer-events-none" />

      <div>
        <h4 className={`text-xs font-bold font-display flex items-center gap-1.5 ${titleClass}`}>
          <ImageIcon className="w-4.5 h-4.5 text-[#8B0000] dark:text-amber-400" />
          <span>Share and Export</span>
        </h4>
        <p className={`text-[10px] mt-0.5 ${subtitleClass}`}>Spread timeless moral teachings directly to social timelines or companions.</p>
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={handleCopyText}
          className={`font-bold text-xs py-2 px-3 rounded-lg flex items-center justify-center gap-2 cursor-pointer transition-colors ${btnCopyClass}`}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-500" />
              <span className="text-emerald-600">Copied text!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-stone-500 dark:text-slate-400" />
              <span>Copy Verse Text</span>
            </>
          )}
        </button>

        <button
          onClick={handleDownloadSVG}
          className={`font-bold text-xs py-2 px-3 rounded-lg flex items-center justify-center gap-2 cursor-pointer transition-colors ${btnSveClass}`}
        >
          <Download className="w-3.5 h-3.5" />
          <span>Save Postcard (SVG)</span>
        </button>
      </div>
    </div>
  );
}
