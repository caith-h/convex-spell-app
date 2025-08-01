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

export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireAuth(ctx);
    
    const players = await ctx.db.query("players").collect();
    
    // Get user and class info
    const playersWithDetails = await Promise.all(
      players.map(async (player) => {
        const user = await ctx.db.get(player.userId);
        const characterClass = player.characterClass 
          ? await ctx.db.get(player.characterClass)
          : null;
        
        return {
          ...player,
          userEmail: user?.email,
          className: characterClass?.name,
        };
      })
    );
    
    return playersWithDetails;
  },
});

export const create = mutation({
  args: {
    userId: v.id("users"),
    name: v.string(),
    characterClass: v.optional(v.id("classes")),
    level: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const createdBy = await requireDM(ctx);
    
    return await ctx.db.insert("players", {
      ...args,
      createdBy,
    });
  },
});

export const getSpellbook = query({
  args: { playerId: v.id("players") },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    
    const spellbookEntries = await ctx.db
      .query("spellbooks")
      .withIndex("by_player", (q) => q.eq("playerId", args.playerId))
      .collect();
    
    const spells = await Promise.all(
      spellbookEntries.map(async (entry) => {
        const spell = await ctx.db.get(entry.spellId);
        return spell ? {
          ...spell,
          addedBy: entry.addedBy,
          spellbookEntryId: entry._id,
        } : null;
      })
    );
    
    return spells.filter(Boolean);
  },
});

export const addSpellToBook = mutation({
  args: {
    playerId: v.id("players"),
    spellId: v.id("spells"),
  },
  handler: async (ctx, args) => {
    const userId = await requireAuth(ctx);
    
    // Check if spell is already in spellbook
    const existing = await ctx.db
      .query("spellbooks")
      .withIndex("by_player", (q) => q.eq("playerId", args.playerId))
      .filter((q) => q.eq(q.field("spellId"), args.spellId))
      .unique();
    
    if (existing) {
      throw new Error("Spell already in spellbook");
    }
    
    return await ctx.db.insert("spellbooks", {
      playerId: args.playerId,
      spellId: args.spellId,
      addedBy: userId,
    });
  },
});

export const removeSpellFromBook = mutation({
  args: { entryId: v.id("spellbooks") },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    await ctx.db.delete(args.entryId);
  },
});
