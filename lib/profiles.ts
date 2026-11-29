import {
  Briefcase, Code2, GraduationCap, Laptop, Megaphone, Microscope,
  Palette, Plus, Rocket, Sparkles, type LucideIcon,
} from "lucide-react";

export type UserProfile = "Founder" | "Developer" | "Student" | "Business Owner" | "Designer" | "Marketer" | "Creator" | "Researcher" | "Freelancer" | "Professional" | "Other";

export const USER_PROFILES: { name: UserProfile; description: string; icon: LucideIcon }[] = [
  { name: "Founder", description: "Building a company or turning an idea into reality.", icon: Rocket },
  { name: "Developer", description: "Writing code, building products and solving technical problems.", icon: Code2 },
  { name: "Student", description: "Learning, studying and developing new skills.", icon: GraduationCap },
  { name: "Business Owner", description: "Running a business, team or day-to-day operations.", icon: Briefcase },
  { name: "Designer", description: "Creating visual experiences, products and interfaces.", icon: Palette },
  { name: "Marketer", description: "Growing brands, reaching audiences and shaping campaigns.", icon: Megaphone },
  { name: "Creator", description: "Making content, stories, media or original work.", icon: Sparkles },
  { name: "Researcher", description: "Exploring ideas, analyzing information and finding answers.", icon: Microscope },
  { name: "Freelancer", description: "Working independently across projects and clients.", icon: Laptop },
  { name: "Other", description: "A different role or a mix of several.", icon: Plus },
];

export function isUserProfile(value: string | null): value is UserProfile {
  return USER_PROFILES.some((profile) => profile.name === value);
}
