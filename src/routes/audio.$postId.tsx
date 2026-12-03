import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Disc3, Music2 } from "lucide-react";

import { AppShell } from "@/components/famous/AppShell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { getVibes } from "@/lib/famous.functions";
import { useSignedUrl } from "@/lib/media";

export const Route = createFileRoute("/audio/$postId")({
  head: () => ({
    meta: [
      { title: "Original sound — FamousVibe" },
      { name: "description", content: "Listen to a FamousVibe original sound and use it in a new video." },
      { property: "og:title", content: "Original sound on FamousVibe" },
      { property: "og:description", content: "Listen and create a new video with this FamousVibe sound." },
      { property: "og:type", content: "music.song" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AudioDetailPage,
});

function AudioDetailPage() {
  const { postId } = Route.useParams();
  const fetchVibes = useServerFn(getVibes);
  const { data = [], isLoading, error } = useQuery({ queryKey: ["vibes"], queryFn: () => fetchVibes() });
  const post = data.find((item) => item.id === postId);
  const mediaUrl = useSignedUrl("media", post?.mediaUrl ?? null);
  const avatarUrl = useSignedUrl("avatars", post?.author.avatarUrl ?? null);

  return (
    <AppShell>
      <div className="mb-4 flex items-center justify-between">
        <Link to="/vibes" className="text-sm font-semibold text-muted-foreground">Back to Vibes</Link>
        <Music2 className="size-5 text-neon-pink" />
      </div>
      {isLoading ? (
        <p className="py-16 text-center text-sm text-muted-foreground">Loading sound…</p>
      ) : error || !post ? (
        <p className="py-16 text-center text-sm text-muted-foreground">This sound is unavailable.</p>
      ) : (
        <section className="space-y-4">
          <div className="relative mx-auto max-h-[58dvh] max-w-xs overflow-hidden rounded-md bg-surface-2">
            {mediaUrl ? (
              <video src={mediaUrl} controls playsInline preload="metadata" className="aspect-[9/16] max-h-[58dvh] w-full object-contain" />
            ) : null}
            <span className="absolute right-3 bottom-3 grid size-11 place-items-center rounded-full border border-border bg-background/80">
              <Disc3 className="reel-disc size-7" />
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Avatar className="size-12 border border-border">
              {avatarUrl ? <AvatarImage src={avatarUrl} alt={post.author.username} /> : null}
              <AvatarFallback className="bg-surface-2 text-xs">{post.author.username.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-lg font-semibold">Original sound</h1>
              <Link to="/profile/$userId" params={{ userId: post.author.id }} className="text-sm text-muted-foreground">
                @{post.author.username}
              </Link>
            </div>
          </div>
          <div className="flex items-center gap-2 border-y border-border py-3 text-sm text-muted-foreground">
            <Music2 className="size-4 shrink-0 text-neon-pink" />
            <span className="truncate">Original sound · @{post.author.username}</span>
          </div>
          <Button asChild className="bg-brand w-full shadow-neon">
            <Link to="/create" search={{ audio: post.id }}>Use this sound</Link>
          </Button>
        </section>
      )}
    </AppShell>
  );
}