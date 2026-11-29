"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { USER_PROFILES, type UserProfile } from "../../../lib/profiles";

export default function RoleSelectionPage() {
  const router = useRouter();
  const [selectedProfile, setSelectedProfile] = useState<UserProfile>("Founder");

  const continueToChat = () => {
    try {
      window.localStorage.setItem("clyrion-user-profile", selectedProfile);
    } catch {
      // Continue for this session even if browser storage is unavailable.
    }
    router.replace("/chat");
  };

  return (
    <main className="cl-onboarding-screen">
      <div className="cl-onboarding-brand"><img src="/clyrion-mark-red.svg" alt="Clyrion" /><span>Clyrion</span></div>
      <section className="cl-onboarding-content" aria-labelledby="cl-onboarding-title">
        <h1 id="cl-onboarding-title">Which card describes you?</h1>
        <p className="cl-onboarding-subtitle">Choose the role that best fits you. We’ll use it to make your Clyrion experience feel more personal.</p>
        <div className="cl-profile-grid" role="radiogroup" aria-label="Choose your role">
          {USER_PROFILES.map((profile) => {
            const Icon = profile.icon;
            return (
              <button
                key={profile.name}
                type="button"
                role="radio"
                aria-checked={selectedProfile === profile.name}
                className={`cl-profile-card ${selectedProfile === profile.name ? "is-selected" : ""}`}
                onClick={() => setSelectedProfile(profile.name)}
              >
                <span className="cl-profile-icon" aria-hidden="true"><Icon /></span>
                <span className="cl-profile-copy"><strong>{profile.name}</strong></span>
                <span className="cl-profile-check" aria-hidden="true">{selectedProfile === profile.name ? "✓" : ""}</span>
              </button>
            );
          })}
        </div>
        <button type="button" className="cl-onboarding-continue" onClick={continueToChat}>Continue <span aria-hidden="true">→</span></button>
        <p className="cl-onboarding-footnote">You can change this later in your profile.</p>
      </section>
    </main>
  );
}
