import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/index/")({
  head: () => ({
    meta: [
      { title: "FamousVibe — Share your vibe" },
      { name: "description", content: "Watch short videos and meet creators on FamousVibe." },
      { property: "og:title", content: "FamousVibe — Share your vibe" },
      { property: "og:description", content: "Watch short videos and meet creators on FamousVibe." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
});