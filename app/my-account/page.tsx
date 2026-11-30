"use client";

import { useRouter } from "next/navigation";
import MyAccountCard from "../components/MyAccountCard";

export default function MyAccountPage() {
  const router = useRouter();
  return <MyAccountCard onClose={() => router.push("/chat")} />;
}
