import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import { BottomNav } from "@/components/famous/BottomNav";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getFeed, getProfileSearch } from "@/lib/famous.functions";
import { useSignedUrl } from "@/lib/media";
import type { FeedPost } from "@/lib/famous.server";

function ExploreTile({ post }: { post: FeedPost }) {
  const mediaUrl = useSignedUrl("media", post.mediaUrl);
  return (
    <Link
      to="/vibes"
      search={{ post: post.id }}
      aria-label={`Open video by @${post.author.username}`}
      className="relative aspect-square overflow-hidden bg-surface-2"
    >
      {mediaUrl ? (
        post.mediaType === "video" ? (
          <video src={mediaUrl} muted playsInline preload="metadata" className="size-full object-cover" />
        ) : (
          <img src={mediaUrl} alt={post.caption ?? "Explore post"} className="size-full object-cover" />
        )
      ) : null}
    </Link>
  );
}

export const Route = createFileRoute("/explore")({
  head: () => ({
    meta: [
      { title: "Explore videos and creators — FamousVibe" },
      { name: "description", content: "Search FamousVibe videos, hashtags, creators, and profiles." },
      { property: "og:title", content: "Explore FamousVibe" },
      { property: "og:description", content: "Discover videos and creators across FamousVibe." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ExplorePage,
});

function ExplorePage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("videos");
  const fetchFeed = useServerFn(getFeed);
  const fetchProfiles = useServerFn(getProfileSearch);
  const { data = [] } = useQuery({ queryKey: ["feed"], queryFn: () => fetchFeed() });
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = useMemo(
    () => data.filter((post) => {
      if (post.mediaType !== "video") return false;
      const searchable = `${post.author.username} ${post.author.displayName ?? ""} ${post.caption ?? ""}`.toLowerCase();
      return !normalizedQuery || searchable.includes(normalizedQuery.replace(/^#/, "").replace(/^@/, ""));
    }),
    [data, normalizedQuery],
  );
  const profileResults = useQuery({
    queryKey: ["profile-search", normalizedQuery],
    queryFn: () => fetchProfiles({ data: { query: query.trim() } }),
    enabled: category === "profiles" && normalizedQuery.replace(/^@/, "").length >= 2,
  });

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 px-4 py-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-lg items-center gap-2">
          <Search className="size-5 shrink-0 text-muted-foreground" />
          <Input
            aria-label="Search videos and profiles"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search videos, #hashtags, or people"
            className="bg-surface-2"
          />
        </div>
      </header>
      <main className="mx-auto max-w-lg px-3 pt-3">
        <Tabs value={category} onValueChange={setCategory}>
          <TabsList className="mb-3 grid w-full grid-cols-2">
            <TabsTrigger value="videos">Videos</TabsTrigger>
            <TabsTrigger value="profiles">Profiles</TabsTrigger>
          </TabsList>
          <TabsContent value="videos">
            {filtered.length ? (
              <div className="grid grid-cols-3 gap-0.5">
                {filtered.map((post) => <ExploreTile key={post.id} post={post} />)}
              </div>
            ) : (
              <p className="py-16 text-center text-sm text-muted-foreground">
                {normalizedQuery ? "No videos match that search." : "Search captions, creators, or hashtags."}
              </p>
            )}
          </TabsContent>
          <TabsContent value="profiles" className="space-y-1">
            {normalizedQuery.replace(/^@/, "").length < 2 ? (
              <p className="py-16 text-center text-sm text-muted-foreground">Search for a username or display name.</p>
            ) : profileResults.isLoading ? (
              <p className="py-12 text-center text-sm text-muted-foreground">Searching profiles…</p>
            ) : profileResults.error ? (
              <p className="py-12 text-center text-sm text-destructive">Could not search profiles right now.</p>
            ) : profileResults.data?.length ? (
              profileResults.data.map((profile) => (
                <Link
                  key={profile.id}
                  to="/profile/$userId"
                  params={{ userId: profile.id }}
                  className="flex items-center gap-3 border-b border-border py-3"
                >
                  <ProfileAvatar username={profile.username} avatarUrl={profile.avatarUrl} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{profile.displayName || profile.username}</span>
                    <span className="block truncate text-xs text-muted-foreground">@{profile.username}</span>
                  </span>
                </Link>
              ))
            ) : (
              <p className="py-12 text-center text-sm text-muted-foreground">No profiles match that search.</p>
            )}
          </TabsContent>
        </Tabs>
      </main>
      <BottomNav />
    </div>
  );
}

function ProfileAvatar({ username, avatarUrl }: { username: string; avatarUrl: string | null }) {
  const signedUrl = useSignedUrl("avatars", avatarUrl);
  return (
    <Avatar className="size-11 border border-border">
      {signedUrl ? <AvatarImage src={signedUrl} alt={username} /> : null}
      <AvatarFallback className="bg-surface-2 text-xs">{username.slice(0, 2).toUpperCase()}</AvatarFallback>
    </Avatar>
  );
}