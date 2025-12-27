"use client";

import { useState, useEffect } from "react";
import { useDashboard } from "./DashboardLayout";

interface User {
    id: string;
    name?: string;
    email: string;
    role?: string;
}

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    user: User | null;
}

export default function SettingsModal({ isOpen, onClose, user }: SettingsModalProps) {
    const { refreshUser } = useDashboard();
    const [name, setName] = useState("");
    const [company, setCompany] = useState("");
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
    const [activeTab, setActiveTab] = useState<"profile" | "password">("profile");

    const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api/v1";

    // Load existing profile data when modal opens
    useEffect(() => {
        if (isOpen && user?.id) {
            loadProfile();
        }
    }, [isOpen, user?.id]);

    const loadProfile = async () => {
        try {
            const token = localStorage.getItem("authToken") || "";
            const res = await fetch(`${apiUrl}/profile/me`, {
                headers: { "x-auth-token": token }
            });
            if (res.ok) {
                const json = await res.json();
                const profile = json.data;
                if (profile) {
                    setName(profile.jobTitle || user?.name || "");
                    setCompany(profile.company || "");
                }
            }
        } catch (error) {
            console.error("Error loading profile:", error);
            // Fall back to user context data
            if (user?.name) setName(user.name);
        }
    };

    const handleProfileUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user?.id) return;

        setLoading(true);
        setMessage(null);

        try {
            const token = localStorage.getItem("authToken") || "";
            // Backend expects: jobTitle, company, phone, profilePicture
            // We'll update jobTitle as a "display name" workaround, or create profile if needed
            const res = await fetch(`${apiUrl}/profile/${user.id}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-auth-token": token,
                },
                body: JSON.stringify({
                    jobTitle: name || undefined,
                    company: company || undefined
                }),
            });

            const json = await res.json();

            if (!res.ok) {
                throw new Error(json.message || json.error || "Update failed");
            }

            setMessage({ type: "success", text: "Profile updated successfully" });
            await refreshUser();
        } catch (err) {
            setMessage({ type: "error", text: err instanceof Error ? err.message : "Update failed" });
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordChange = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user?.id) return;

        if (newPassword.length < 8) {
            setMessage({ type: "error", text: "New password must be at least 8 characters" });
            return;
        }

        setLoading(true);
        setMessage(null);

        try {
            const token = localStorage.getItem("authToken") || "";
            const res = await fetch(`${apiUrl}/profile/${user.id}/password`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "x-auth-token": token,
                },
                body: JSON.stringify({
                    currentPassword,
                    newPassword
                }),
            });

            const json = await res.json();

            if (!res.ok) {
                throw new Error(json.message || "Password change failed");
            }

            setMessage({ type: "success", text: "Password changed successfully" });
            setCurrentPassword("");
            setNewPassword("");
        } catch (err) {
            setMessage({ type: "error", text: err instanceof Error ? err.message : "Password change failed" });
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

            {/* Modal */}
            <div className="relative bg-[#111] border border-[#222] rounded-2xl w-full max-w-md shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-[#222]">
                    <h2 className="text-xl font-semibold text-white" style={{ fontFamily: "var(--font-heading)" }}>
                        Settings
                    </h2>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-lg bg-[#1a1a1a] hover:bg-[#222] flex items-center justify-center text-[#666] hover:text-white transition-colors"
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-[#222]">
                    <button
                        onClick={() => setActiveTab("profile")}
                        className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${activeTab === "profile"
                            ? "text-[#BCFF3C] border-b-2 border-[#BCFF3C]"
                            : "text-[#666] hover:text-white"
                            }`}
                    >
                        Profile
                    </button>
                    <button
                        onClick={() => setActiveTab("password")}
                        className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${activeTab === "password"
                            ? "text-[#BCFF3C] border-b-2 border-[#BCFF3C]"
                            : "text-[#666] hover:text-white"
                            }`}
                    >
                        Password
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">
                    {message && (
                        <div className={`mb-4 p-3 rounded-lg text-sm ${message.type === "success"
                            ? "bg-green-500/10 border border-green-500/20 text-green-400"
                            : "bg-red-500/10 border border-red-500/20 text-red-400"
                            }`}>
                            {message.text}
                        </div>
                    )}

                    {activeTab === "profile" ? (
                        <form onSubmit={handleProfileUpdate} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-[#888] mb-2">Email</label>
                                <input
                                    type="email"
                                    value={user?.email || ""}
                                    disabled
                                    className="w-full h-11 px-4 rounded-xl bg-[#0a0a0a] border border-[#222] text-[#666] cursor-not-allowed"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-[#888] mb-2">Job Title</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Enter your job title"
                                    className="w-full h-11 px-4 rounded-xl bg-[#0a0a0a] border border-[#222] text-white focus:outline-none focus:border-[#BCFF3C] transition-colors"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-[#888] mb-2">Company</label>
                                <input
                                    type="text"
                                    value={company}
                                    onChange={(e) => setCompany(e.target.value)}
                                    placeholder="Enter your company name"
                                    className="w-full h-11 px-4 rounded-xl bg-[#0a0a0a] border border-[#222] text-white focus:outline-none focus:border-[#BCFF3C] transition-colors"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full h-11 bg-[#BCFF3C] hover:bg-[#a6e828] text-black font-bold rounded-xl transition-colors disabled:opacity-50"
                            >
                                {loading ? "Saving..." : "Save Changes"}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handlePasswordChange} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-[#888] mb-2">Current Password</label>
                                <input
                                    type="password"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    placeholder="Enter current password"
                                    className="w-full h-11 px-4 rounded-xl bg-[#0a0a0a] border border-[#222] text-white focus:outline-none focus:border-[#BCFF3C] transition-colors"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-[#888] mb-2">New Password</label>
                                <input
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="Enter new password (min 8 chars)"
                                    className="w-full h-11 px-4 rounded-xl bg-[#0a0a0a] border border-[#222] text-white focus:outline-none focus:border-[#BCFF3C] transition-colors"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading || !currentPassword || !newPassword}
                                className="w-full h-11 bg-[#BCFF3C] hover:bg-[#a6e828] text-black font-bold rounded-xl transition-colors disabled:opacity-50"
                            >
                                {loading ? "Changing..." : "Change Password"}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
