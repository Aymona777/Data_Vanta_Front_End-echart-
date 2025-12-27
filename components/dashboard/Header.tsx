"use client";

import { useState } from "react";
import { IconPlus, IconChevronDown } from "./Icons";
import ImportModal from "./ImportModal";

interface HeaderProps {
    currentDataset?: { id: string; name: string } | null;
    onDatasetChange?: (dataset: { id: string; name: string }) => void;
}

export default function Header({ currentDataset, onDatasetChange }: HeaderProps) {
    const [isImportOpen, setIsImportOpen] = useState(false);

    const handleImportSuccess = (file: { id: string; name: string }) => {
        onDatasetChange?.(file);
    };

    return (
        <>
            <header className="h-16 border-b border-[#1f1f1f] bg-[#010101]/80 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between px-6">
                {/* Left: Title & Context */}
                <div className="flex items-center gap-4">
                    <h1 className="text-white font-bold text-lg tracking-wide" style={{ fontFamily: "var(--font-heading)" }}>
                        Chat Analytics
                    </h1>
                    <div className="h-4 w-[1px] bg-[#333]" />

                    {/* Dataset Selector */}
                    <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#111] border border-[#222] hover:border-[#444] transition-colors group">
                        <span className={`w-2 h-2 rounded-full transition-colors ${currentDataset ? "bg-[#BCFF3C]" : "bg-[#333] group-hover:bg-[#BCFF3C]"}`} />
                        <span className="text-xs font-medium text-[#888] group-hover:text-white max-w-[200px] truncate">
                            {currentDataset?.name || "No dataset selected"}
                        </span>
                        <IconChevronDown className="w-3 h-3 text-[#444]" />
                    </button>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-3">
                    <button className="h-9 px-4 rounded-lg bg-[#111] border border-[#222] hover:border-[#444] text-xs font-semibold text-white transition-colors">
                        Export
                    </button>
                    <button
                        onClick={() => setIsImportOpen(true)}
                        className="h-9 px-4 rounded-lg bg-[#BCFF3C] hover:bg-[#a6e828] text-black text-xs font-bold transition-colors flex items-center gap-2 shadow-[0_0_10px_rgba(188,255,60,0.1)]"
                    >
                        <IconPlus className="w-3.5 h-3.5" />
                        <span>Import Excel</span>
                    </button>
                </div>
            </header>

            <ImportModal
                isOpen={isImportOpen}
                onClose={() => setIsImportOpen(false)}
                onSuccess={handleImportSuccess}
            />
        </>
    );
}
