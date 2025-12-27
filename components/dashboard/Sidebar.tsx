"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    IconChat,
    IconNotebook,
    IconFile,
    IconSettings,
    IconHelp,
    IconPlus,
} from "./Icons";
import SettingsModal from "./SettingsModal";
import TeamsModal from "./TeamsModal";

interface User {
    id: string;
    name?: string;
    email: string;
    role?: string;
}

interface ChatSession {
    id: string;
    title: string;
    updatedAt: string;
}

interface SidebarProps {
    user: User | null;
}

export default function Sidebar({ user }: SidebarProps) {
    const pathname = usePathname();
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isTeamsOpen, setIsTeamsOpen] = useState(false);
    const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);

    const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api/v1";

    // Fetch chat sessions on mount
    useEffect(() => {
        const fetchChatSessions = async () => {
            try {
                const token = localStorage.getItem("authToken") || "";
                if (!token) return;

                const res = await fetch(`${apiUrl}/chat/sessions`, {
                    headers: { "x-auth-token": token }
                });

                if (res.ok) {
                    const json = await res.json();
                    setChatSessions(json.data || []);
                }
            } catch (error) {
                console.error("Error fetching chat sessions:", error);
            }
        };

        fetchChatSessions();
    }, [apiUrl]);

    const navItems = [
        { label: "Chats", icon: IconChat, href: "/dashboard" },
        { label: "Notebooks", icon: IconNotebook, href: "/dashboard/notebooks", badge: 3 },
        { label: "Files", icon: IconFile, href: "/dashboard/files" },
    ];

    const handleNewChat = async () => {
        try {
            const token = localStorage.getItem("authToken") || "";
            const res = await fetch(`${apiUrl}/chat/sessions`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-auth-token": token
                },
                body: JSON.stringify({ title: "New Chat" })
            });

            if (res.ok) {
                // Refresh the page or navigate to new chat
                window.location.reload();
            } else {
                const json = await res.json();
                alert(json.message || "Failed to create chat");
            }
        } catch (error) {
            console.error("Error creating chat:", error);
            alert("Failed to create new chat");
        }
    };

    const handleLogout = () => {
        // Clear all auth-related storage
        localStorage.removeItem("authToken");
        localStorage.removeItem("user");
        localStorage.removeItem("currentDataset");
        localStorage.removeItem("chatSessions");

        // Clear all cookies
        document.cookie = "token=; path=/; max-age=0; SameSite=Strict";
        document.cookie = "authToken=; path=/; max-age=0; SameSite=Strict";

        // Clear sessionStorage as well
        sessionStorage.clear();

        // Force redirect to login
        window.location.href = "/login";
    };

    return (
        <>
            <aside
                className="fixed top-0 left-0 h-screen w-[260px] bg-white border-r border-gray-200 flex flex-col z-50 shadow-lg"
                style={{ fontFamily: "var(--font-body, 'Inter', sans-serif)" }}
            >
                {/* 1. Header Area: Logo + User */}
                <div className="p-5 flex flex-col gap-5">
                    {/* Brand */}
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#BCFF3C] grid place-items-center shadow-sm">
                            <span
                                className="font-bold text-lg"
                                style={{ color: "#000000", fontFamily: "var(--font-heading, 'Space Grotesk', sans-serif)" }}
                            >
                                V
                            </span>
                        </div>
                        <span
                            className="font-bold text-xl tracking-wide"
                            style={{ color: "#111111", fontFamily: "var(--font-heading, 'Space Grotesk', sans-serif)" }}
                        >
                            Vanta<span style={{ color: "#BCFF3C" }}>.</span>
                        </span>
                    </div>

                    {/* User Profile - Real data from backend */}
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-200 hover:border-[#BCFF3C] transition-colors cursor-pointer group">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#BCFF3C] to-[#8BC34A] flex items-center justify-center text-black font-bold text-sm shadow-sm">
                            {user?.name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || "U"}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold truncate" style={{ color: "#111111" }}>
                                {user?.name || "User"}
                            </p>
                            <p className="text-xs truncate" style={{ color: "#666666" }}>
                                {user?.email || "Loading..."}
                            </p>
                        </div>
                    </div>
                </div>

                {/* 2. Primary Action */}
                <div className="px-5 mb-3">
                    <button
                        onClick={handleNewChat}
                        className="w-full h-11 bg-[#BCFF3C] hover:bg-[#a6e828] text-black font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg"
                    >
                        <IconPlus className="w-4 h-4" />
                        <span>New Chat</span>
                    </button>
                </div>

                {/* 3. Navigation */}
                <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
                    <div
                        className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider"
                        style={{ color: "#888888" }}
                    >
                        Workspace
                    </div>

                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`
                  group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all
                  ${isActive
                                        ? "bg-[#BCFF3C]/15 border border-[#BCFF3C]/40"
                                        : "hover:bg-gray-100 border border-transparent"
                                    }
                `}
                                style={{
                                    color: isActive ? "#111111" : "#333333"
                                }}
                            >
                                <item.icon
                                    className="w-5 h-5"
                                    style={{
                                        color: isActive ? "#7ab800" : "#666666"
                                    }}
                                />
                                <span className="flex-1">{item.label}</span>
                                {item.badge && (
                                    <span
                                        className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                                        style={{ backgroundColor: "rgba(188, 255, 60, 0.25)", color: "#4a7d00" }}
                                    >
                                        {item.badge}
                                    </span>
                                )}
                            </Link>
                        );
                    })}

                    {/* Recent Chats Section */}
                    {chatSessions.length > 0 && (
                        <>
                            <div
                                className="px-3 mt-4 mb-2 text-[10px] font-bold uppercase tracking-wider"
                                style={{ color: "#888888" }}
                            >
                                Recent Chats
                            </div>
                            {chatSessions.slice(0, 5).map((session) => (
                                <div
                                    key={session.id}
                                    className="group flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-gray-100 cursor-pointer transition-all"
                                    style={{ color: "#555555" }}
                                >
                                    <div
                                        className="flex-1 flex items-center gap-2"
                                        onClick={() => {
                                            // Store selected session ID and navigate to dashboard
                                            localStorage.setItem("currentSessionId", session.id);
                                            window.location.href = "/dashboard";
                                        }}
                                    >
                                        <IconChat className="w-4 h-4" style={{ color: "#888888" }} />
                                        <span className="flex-1 truncate">{session.title}</span>
                                    </div>
                                    <button
                                        onClick={async (e) => {
                                            e.stopPropagation();
                                            if (!confirm("Delete this chat?")) return;
                                            try {
                                                const token = localStorage.getItem("authToken") || "";
                                                const res = await fetch(`${apiUrl}/chat/sessions/${session.id}`, {
                                                    method: "DELETE",
                                                    headers: { "x-auth-token": token }
                                                });
                                                if (res.ok) {
                                                    setChatSessions(prev => prev.filter(s => s.id !== session.id));
                                                } else {
                                                    alert("Failed to delete chat");
                                                }
                                            } catch (err) {
                                                console.error("Delete error:", err);
                                                alert("Failed to delete chat");
                                            }
                                        }}
                                        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-100 transition-all"
                                        title="Delete chat"
                                    >
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2">
                                            <polyline points="3 6 5 6 21 6" />
                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                        </svg>
                                    </button>
                                </div>
                            ))}
                        </>
                    )}
                </nav>

                {/* 4. Bottom Actions */}
                <div className="p-3 border-t border-gray-200 space-y-1">
                    <button
                        onClick={() => setIsTeamsOpen(true)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-100 transition-colors"
                        style={{ color: "#333333" }}
                    >
                        <svg
                            width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                            className="w-5 h-5"
                            style={{ color: "#666666" }}
                        >
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                        </svg>
                        <span>Teams</span>
                    </button>
                    <button
                        onClick={() => setIsSettingsOpen(true)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-100 transition-colors"
                        style={{ color: "#333333" }}
                    >
                        <IconSettings className="w-5 h-5" style={{ color: "#666666" }} />
                        <span>Settings</span>
                    </button>
                    <button
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-100 transition-colors"
                        style={{ color: "#333333" }}
                    >
                        <IconHelp className="w-5 h-5" style={{ color: "#666666" }} />
                        <span>Help & Support</span>
                    </button>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-red-50 transition-colors"
                        style={{ color: "#dc2626" }}
                    >
                        <svg
                            width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                            className="w-5 h-5"
                        >
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                            <polyline points="16 17 21 12 16 7" />
                            <line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            <SettingsModal
                isOpen={isSettingsOpen}
                onClose={() => setIsSettingsOpen(false)}
                user={user}
            />
            <TeamsModal
                isOpen={isTeamsOpen}
                onClose={() => setIsTeamsOpen(false)}
            />
        </>
    );
}
