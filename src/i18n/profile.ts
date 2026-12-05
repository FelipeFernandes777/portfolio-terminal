import { profile, type Profile } from "../config/profile";
import type { Lang } from "./locale";

// Keep the original dates, links and simulated commit history in the shared profile.
const timeline: Record<string, string> = {
  "Trade Arena": "Trade Arena · Mid-level Full-Stack Developer. League statistics went from 14.6 s to 116 ms. Restored staging on EKS.",
  "RJ Digital": "RJ Digital · Junior Web Developer working with Next.js, React, Node.js and Spring Boot",
  "Instituto Faculeste e Faculdade Iguaçu": "Instituto Faculeste and Faculdade Iguaçu · IT Technician",
  Freelancer: "Freelance developer · Launched PuxaCRM, built custom applications and automated workflows",
  EducaMinas: "EducaMinas · IT Technician working in support, networking and infrastructure",
};

const months: Record<string, string> = {
  jan: "Jan", fev: "Feb", mar: "Mar", abr: "Apr", mai: "May", jun: "Jun",
  jul: "Jul", ago: "Aug", set: "Sep", out: "Oct", nov: "Nov", dez: "Dec",
};

const english: Profile = {
  ...profile,
  role: "Full-Stack Developer · Back End & Cloud",
  location: "Belo Horizonte, Brazil",
  availability: "Available immediately for remote or hybrid work",
  timeline: profile.timeline.map((item) => ({
    ...item,
    year: item.year.replace(/([a-z]{3})\//g, (_, month) => months[month] + " ").replace("atual", "present"),
    text: timeline[item.text.split(" · ")[0]] ?? item.text,
  })),
  pods: profile.pods.map((pod) => ({ ...pod, where: pod.where === "mensageria" ? "messaging" : pod.where })),
};

export const profileFor = (lang: Lang) => lang === "en" ? english : profile;
