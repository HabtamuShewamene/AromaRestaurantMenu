"use client";

import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LogOut, User as UserIcon, Store, Shield, Building, Phone, Mail, MapPin, Clock, Save, CheckCircle } from "lucide-react";
import { signOut } from "next-auth/react";

export default function SettingsClient({ user }: { user: any }) {
  // Restaurant Profile state
  const [name, setName] = useState("Aroma Restaurant");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [openingTime, setOpeningTime] = useState("");
  const [closingTime, setClosingTime] = useState("");

  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    fetch("/api/admin/restaurant")
      .then((res) => res.json())
      .then((data) => {
        if (data && !data.message) {
          setName(data.name || "Aroma Restaurant");
          setDescription(data.description || "");
          setPhone(data.phone || "");
          setEmail(data.email || "");
          setAddress(data.address || "");
          setOpeningTime(data.openingTime || "08:00 AM");
          setClosingTime(data.closingTime || "11:00 PM");
        }
      })
      .catch((err) => console.error("Failed to load restaurant profile:", err))
      .finally(() => setIsLoadingProfile(false));
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setSaveSuccess(false);
    setSaveError("");

    try {
      const res = await fetch("/api/admin/restaurant", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
          phone: phone.trim() || null,
          email: email.trim() || null,
          address: address.trim() || null,
          openingTime: openingTime.trim() || null,
          closingTime: closingTime.trim() || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to save profile");
      }

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      setSaveError(err.message || "Failed to save profile");
    } finally {
      setIsSavingProfile(false);
    }
  };

  return (
    <div className="min-h-screen pb-12 max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2 sticky top-0 md:relative z-20 bg-background/95 backdrop-blur-md pt-2 pb-4 border-b border-border md:border-none">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight">System Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your restaurant profile, operating hours, and administrative preferences.
          </p>
        </div>
      </div>

      {/* Profile Card */}
      <div className="bg-[#242424] rounded-3xl p-6 border border-[#3A3D40]">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center shrink-0">
            <UserIcon className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#F7F7F2]">{user?.name || "Aroma Administrator"}</h2>
            <p className="text-sm text-[#A7ABB0] font-mono">{user?.email || "admin@aroma.com"}</p>
            <div className="flex items-center gap-1.5 mt-1.5">
              <Shield className="w-3.5 h-3.5 text-primary" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-primary">
                System Administrator · Full Access
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Restaurant Profile Form */}
      <div className="bg-[#242424] rounded-3xl p-6 border border-[#3A3D40] space-y-5">
        <div className="flex items-center gap-2.5 pb-4 border-b border-[#3A3D40]">
          <Building className="w-5 h-5 text-primary" />
          <div>
            <h3 className="text-base font-bold text-[#F7F7F2]">Restaurant Information</h3>
            <p className="text-xs text-[#A7ABB0]">Displayed on customer storefront, menus, and receipts.</p>
          </div>
        </div>

        {saveSuccess && (
          <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/30 text-primary text-xs font-bold flex items-center gap-2 animate-fade-in">
            <CheckCircle className="w-4 h-4" />
            Restaurant profile updated successfully!
          </div>
        )}

        {saveError && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-bold">
            {saveError}
          </div>
        )}

        {isLoadingProfile ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-10 bg-white/5 rounded-xl" />
            <div className="h-10 bg-white/5 rounded-xl" />
            <div className="h-20 bg-white/5 rounded-xl" />
          </div>
        ) : (
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#A7ABB0] flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-primary" /> Restaurant Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[#3A3D40] bg-[#111111] px-4 py-2.5 text-sm text-[#F7F7F2] outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#A7ABB0] flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-primary" /> Contact Phone
                </label>
                <input
                  type="text"
                  placeholder="+251 959 104 671"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-[#3A3D40] bg-[#111111] px-4 py-2.5 text-sm text-[#F7F7F2] outline-none focus:border-primary font-mono text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#A7ABB0] flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-primary" /> Email Address
                </label>
                <input
                  type="email"
                  placeholder="contact@aromarestaurant.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#3A3D40] bg-[#111111] px-4 py-2.5 text-sm text-[#F7F7F2] outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#A7ABB0] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-primary" /> Physical Address
                </label>
                <input
                  type="text"
                  placeholder="Bole, Addis Ababa, Ethiopia"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-xl border border-[#3A3D40] bg-[#111111] px-4 py-2.5 text-sm text-[#F7F7F2] outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#A7ABB0] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-primary" /> Opening Time
                </label>
                <input
                  type="text"
                  placeholder="08:00 AM"
                  value={openingTime}
                  onChange={(e) => setOpeningTime(e.target.value)}
                  className="w-full rounded-xl border border-[#3A3D40] bg-[#111111] px-4 py-2.5 text-sm text-[#F7F7F2] outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#A7ABB0] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-primary" /> Closing Time
                </label>
                <input
                  type="text"
                  placeholder="11:00 PM"
                  value={closingTime}
                  onChange={(e) => setClosingTime(e.target.value)}
                  className="w-full rounded-xl border border-[#3A3D40] bg-[#111111] px-4 py-2.5 text-sm text-[#F7F7F2] outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#A7ABB0]">Storefront Description</label>
              <textarea
                rows={3}
                placeholder="Brief introduction for visitors..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-[#3A3D40] bg-[#111111] px-4 py-2.5 text-sm text-[#F7F7F2] outline-none focus:border-primary resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={isSavingProfile}
              className="py-3 px-6 rounded-xl bg-primary text-primary-foreground font-black text-xs uppercase tracking-wider hover:bg-[#7bc235] transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSavingProfile ? "Saving Profile..." : "Save Restaurant Profile"}</span>
            </button>
          </form>
        )}
      </div>

      {/* Preferences */}
      <div className="bg-[#242424] rounded-3xl p-6 border border-[#3A3D40]">
        <h3 className="text-sm font-bold text-[#F7F7F2] uppercase tracking-wider mb-6">Preferences</h3>

        <div className="flex items-center justify-between py-4 border-b border-[#3A3D40] last:border-0">
          <div>
            <p className="font-bold text-[#F7F7F2]">Appearance</p>
            <p className="text-xs text-[#A7ABB0] mt-0.5">Toggle between light and dark mode</p>
          </div>
          <ThemeToggle />
        </div>

        <div className="flex items-center justify-between py-4 border-b border-[#3A3D40] last:border-0">
          <div>
            <p className="font-bold text-[#F7F7F2]">Restaurant Storefront</p>
            <p className="text-xs text-[#A7ABB0] mt-0.5">View the customer-facing menu and ordering app</p>
          </div>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2.5 rounded-xl bg-white/5 text-[#A7ABB0] hover:text-[#F7F7F2] hover:bg-white/10 transition-colors flex items-center gap-1.5 text-xs font-semibold"
          >
            <Store className="w-4 h-4" /> Open Storefront
          </a>
        </div>
      </div>

      {/* Account Actions */}
      <div className="bg-[#242424] rounded-3xl p-6 border border-[#D95C5C]/30">
        <h3 className="text-sm font-bold text-[#D95C5C] uppercase tracking-wider mb-4">Account Actions</h3>
        <p className="text-xs text-[#A7ABB0] mb-5">Sign out of the administrative session on this device.</p>

        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full py-3.5 rounded-xl bg-[#D95C5C]/10 text-[#D95C5C] border border-[#D95C5C]/20 font-black tracking-widest uppercase hover:bg-[#D95C5C] hover:text-white transition-colors flex justify-center items-center gap-2"
        >
          <LogOut className="w-5 h-5" /> Sign Out
        </button>
      </div>
    </div>
  );
}
