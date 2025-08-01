import { query, mutation, QueryCtx, MutationCtx } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { Id } from "./_generated/dataModel";

async function requireAuth(ctx: QueryCtx | MutationCtx) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new Error("Not authenticated");
  return userId;
}

async function requireDM(ctx: QueryCtx | MutationCtx) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new Error("Not authenticated");
  
  const roleDoc = await ctx.db
    .query("userRoles")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .unique();
  
  if (roleDoc?.role !== "dm") {
    throw new Error("DM access required");
  }
  
  return userId;
}

async function getUserRole(ctx: QueryCtx | MutationCtx, userId: Id<"users">) {
  const roleDoc = await ctx.db
    .query("userRoles")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .unique();
  
  return roleDoc?.role || "player";
}

export const list = query({
  args: {
    search: v.optional(v.string()),
    circle: v.optional(v.number()),
    type: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await requireAuth(ctx);
    const userRole = await getUserRole(ctx, userId);
    
    let query;
    
    if (args.search) {
      query = ctx.db
        .query("spells")
        .withSearchIndex("search_spells", (q) => {
          let searchQuery = q.search("name", args.search!);
          if (args.circle !== undefined) {
            searchQuery = searchQuery.eq("circle", args.circle);
          }
          if (args.type) {
            searchQuery = searchQuery.eq("type", args.type);
          }
          if (userRole !== "dm") {
            searchQuery = searchQuery.eq("secret", false);
          }
          return searchQuery;
        });
    } else {
      query = ctx.db.query("spells");
      if (userRole !== "dm") {
        query = query.withIndex("by_secret", (q) => q.eq("secret", false));
      }
    }
    
    const spells = await query.collect();
    
    // Get class names for access
    const classIds = [...new Set(spells.flatMap(spell => spell.access))];
    const classes = await Promise.all(
      classIds.map(id => ctx.db.get(id))
    );
    const classMap = Object.fromEntries(
      classes.filter(Boolean).map(cls => [cls!._id, cls!.name])
    );
    
    // Get image URLs
    const spellsWithImages = await Promise.all(
      spells.map(async (spell) => ({
        ...spell,
        coverImageUrl: spell.coverImage ? await ctx.storage.getUrl(spell.coverImage) : null,
        iconImageUrl: spell.iconImage ? await ctx.storage.getUrl(spell.iconImage) : null,
        accessNames: spell.access.map(id => classMap[id]).filter(Boolean),
      }))
    );
    
    return spellsWithImages;
  },
});

export const get = query({
  args: { id: v.id("spells") },
  handler: async (ctx, args) => {
    const userId = await requireAuth(ctx);
    const userRole = await getUserRole(ctx, userId);
    
    const spell = await ctx.db.get(args.id);
    if (!spell) return null;
    
    // Check if player can see secret spells
    if (spell.secret && userRole !== "dm") {
      return null;
    }
    
    // Get class names for access
    const classes = await Promise.all(
      spell.access.map(id => ctx.db.get(id))
    );
    const accessNames = classes.filter(Boolean).map(cls => cls!.name);
    
    // Get image URLs
    const imageUrls = await Promise.all(
      spell.images.map(id => ctx.storage.getUrl(id))
    );
    
    return {
      ...spell,
      coverImageUrl: spell.coverImage ? await ctx.storage.getUrl(spell.coverImage) : null,
      iconImageUrl: spell.iconImage ? await ctx.storage.getUrl(spell.iconImage) : null,
      imageUrls: imageUrls.filter(Boolean),
      accessNames,
    };
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    circle: v.number(),
    type: v.string(),
    cost: v.string(),
    duration: v.string(),
    range: v.string(),
    origin: v.string(),
    effect: v.string(),
    description: v.string(),
    access: v.array(v.id("classes")),
    learnable: v.boolean(),
    secret: v.boolean(),
    coverImage: v.optional(v.id("_storage")),
    iconImage: v.optional(v.id("_storage")),
    images: v.array(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const userId = await requireDM(ctx);
    
    return await ctx.db.insert("spells", {
      ...args,
      createdBy: userId,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("spells"),
    name: v.string(),
    circle: v.number(),
    type: v.string(),
    cost: v.string(),
    duration: v.string(),
    range: v.string(),
    origin: v.string(),
    effect: v.string(),
    description: v.string(),
    access: v.array(v.id("classes")),
    learnable: v.boolean(),
    secret: v.boolean(),
    coverImage: v.optional(v.id("_storage")),
    iconImage: v.optional(v.id("_storage")),
    images: v.array(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    await requireDM(ctx);
    
    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
  },
});

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAuth(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});
