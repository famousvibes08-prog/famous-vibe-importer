import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { optionalSupabaseAuth } from "./optional-auth";
import {
  deleteOwnPost,
  getFeedFor,
  getVibesFor,
  insertComment,
  insertPost,
  insertReport,
  listComments,
  loadProfile,
  loadSavedPosts,
  loadUserPosts,
  saveQualityResult,
  toggleFollowFor,
  toggleLikeFor,
  toggleSaveFor,
  updateOwnPost,
  updateOwnProfile,
  upsertInterest,
  resolveShortCode,
  loadActiveStories,
  insertStory,
  isUsernameAvailable,
  searchProfiles as searchProfileRows,
} from "./famous.server";

const postIdSchema = z.object({ postId: z.string().uuid() });

export const getFeed = createServerFn({ method: "GET" })
  .middleware([optionalSupabaseAuth])
  .handler(async ({ context }) => getFeedFor(context.supabase, context.userId));

export const getVibes = createServerFn({ method: "GET" })
  .middleware([optionalSupabaseAuth])
  .handler(async ({ context }) => getVibesFor(context.supabase, context.userId));

export const getProfileSearch = createServerFn({ method: "GET" })
  .middleware([optionalSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ query: z.string().max(80) }).parse(data))
  .handler(async ({ data, context }) => searchProfileRows(context.supabase, data.query));

export const checkUsernameAvailability = createServerFn({ method: "GET" })
  .middleware([optionalSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({ username: z.string().min(3).max(24).regex(/^[a-z0-9._]+$/) })
      .parse(data),
  )
  .handler(async ({ data, context }) => ({
    available: await isUsernameAvailable(context.supabase, context.userId, data.username),
  }));

export const getStories = createServerFn({ method: "GET" })
  .middleware([optionalSupabaseAuth])
  .handler(async ({ context }) => loadActiveStories(context.supabase));

export const createStory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ mediaPath: z.string().min(1), mediaType: z.enum(["image", "video"]), caption: z.string().max(500).default("") }).parse(data))
  .handler(async ({ data, context }) => insertStory(context.supabase, context.userId, data));

export const createPost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        mediaPath: z.string().min(1),
        mediaType: z.enum(["image", "video"]),
        caption: z.string().max(2200).default(""),
        isVibe: z.boolean().default(false),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => insertPost(context.supabase, context.userId, data));

export const toggleLike = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => postIdSchema.parse(data))
  .handler(async ({ data, context }) =>
    toggleLikeFor(context.supabase, context.userId, data.postId),
  );

export const toggleSave = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => postIdSchema.parse(data))
  .handler(async ({ data, context }) =>
    toggleSaveFor(context.supabase, context.userId, data.postId),
  );

export const getComments = createServerFn({ method: "GET" })
  .middleware([optionalSupabaseAuth])
  .inputValidator((data: unknown) => postIdSchema.parse(data))
  .handler(async ({ data, context }) => listComments(context.supabase, data.postId));

export const addComment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({ postId: z.string().uuid(), body: z.string().min(1).max(1000) }).parse(data),
  )
  .handler(async ({ data, context }) =>
    insertComment(context.supabase, context.userId, data.postId, data.body),
  );

export const setInterest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        postId: z.string().uuid(),
        state: z.enum(["interested", "not_interested"]),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) =>
    upsertInterest(context.supabase, context.userId, data.postId, data.state),
  );

export const reportPost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({ postId: z.string().uuid(), reason: z.string().max(300).default("Inappropriate") })
      .parse(data),
  )
  .handler(async ({ data, context }) =>
    insertReport(context.supabase, context.userId, data.postId, data.reason),
  );

export const followUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ targetId: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) =>
    toggleFollowFor(context.supabase, context.userId, data.targetId),
  );

export const getProfile = createServerFn({ method: "GET" })
  .middleware([optionalSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({ userId: z.string().uuid().optional() }).parse(data ?? {}),
  )
  .handler(async ({ data, context }) => {
    const target = data.userId ?? context.userId;
    if (!target) throw new Error("Sign in to view your profile");
    return loadProfile(context.supabase, context.userId, target);
  });

export const getUserPosts = createServerFn({ method: "GET" })
  .middleware([optionalSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({ userId: z.string().uuid().optional() }).parse(data ?? {}),
  )
  .handler(async ({ data, context }) => {
    const target = data.userId ?? context.userId;
    if (!target) throw new Error("Sign in to view your posts");
    return loadUserPosts(context.supabase, context.userId, target, {
      includeFlagged: target === context.userId,
    });
  });

export const getSavedPosts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => loadSavedPosts(context.supabase, context.userId));

export const updateProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        username: z
          .string()
          .min(3)
          .max(24)
          .regex(/^[a-z0-9._]+$/, "lowercase letters, numbers, dot and underscore only"),
        displayName: z.string().max(60).default(""),
        bio: z.string().max(300).default(""),
        avatarUrl: z.string().nullable().default(null),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => updateOwnProfile(context.supabase, context.userId, data));

export const resolveShortLink = createServerFn({ method: "GET" })
  .middleware([optionalSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ code: z.string().regex(/^[0-9a-f]{8}$/) }).parse(data))
  .handler(async ({ data, context }) => ({ postId: await resolveShortCode(context.supabase, data.code) }));

export const updatePostCaption = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({ postId: z.string().uuid(), caption: z.string().max(2200) }).parse(data),
  )
  .handler(async ({ data, context }) =>
    updateOwnPost(context.supabase, context.userId, data.postId, data.caption),
  );

export const deletePost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => postIdSchema.parse(data))
  .handler(async ({ data, context }) =>
    deleteOwnPost(context.supabase, context.userId, data.postId),
  );

export const analyzePostQuality = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({ postId: z.string().uuid(), imageDataUrl: z.string().startsWith("data:image/") })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { data: owned } = await context.supabase
      .from("posts")
      .select("id")
      .eq("id", data.postId)
      .eq("user_id", context.userId)
      .maybeSingle();
    if (!owned) throw new Error("You can only inspect your own uploads");
    const { runQualityCheck } = await import("./quality.server");
    const verdict = await runQualityCheck(data.imageDataUrl);
    return saveQualityResult(context.supabase, context.userId, data.postId, verdict);
  });
