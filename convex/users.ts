import { mutation, MutationCtx } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { Id } from "./_generated/dataModel";

export const setRole = mutation({
  args: {
    userId: v.id("users"),
    role: v.union(v.literal("dm"), v.literal("player")),
  },
  handler: async (ctx, args) => {
    const currentUserId = await getAuthUserId(ctx);
    if (!currentUserId) throw new Error("Not authenticated");
    
    // Check if current user is DM
    const currentUserRole = await ctx.db
      .query("userRoles")
      .withIndex("by_user", (q) => q.eq("userId", currentUserId))
      .unique();
    
    if (currentUserRole?.role !== "dm") {
      throw new Error("Only DMs can set roles");
    }
    
    // Check if role already exists
    const existingRole = await ctx.db
      .query("userRoles")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .unique();
    
    if (existingRole) {
      await ctx.db.patch(existingRole._id, { role: args.role });
    } else {
      await ctx.db.insert("userRoles", {
        userId: args.userId,
        role: args.role,
      });
    }
  },
});

export const makeFirstUserDM = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    
    // Check if any DM exists
    const existingDM = await ctx.db
      .query("userRoles")
      .filter((q) => q.eq(q.field("role"), "dm"))
      .first();
    
    if (!existingDM) {
      // Make this user a DM
      await ctx.db.insert("userRoles", {
        userId,
        role: "dm",
      });
    }
  },
});
