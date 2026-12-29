import type { Metadata } from "next";
import ProfileEditor from "@/components/profile-editor";

export const metadata: Metadata = {
  title: "Profile",
  description: "Edit your Nexfolio master profile.",
};

export default function CareerProfilePage() {
  return <ProfileEditor />;
}
