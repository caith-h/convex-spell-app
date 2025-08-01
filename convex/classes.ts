import { query, mutation, QueryCtx, MutationCtx } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { Id } from "./_generated/dataModel";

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
    return await ctx.db.query("classes").collect();
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireDM(ctx);
    
    return await ctx.db.insert("classes", {
      name: args.name,
      description: args.description,
    });
  },
});

export const seedDefaultClasses = mutation({
  args: {},
  handler: async (ctx) => {
    const existingClasses = await ctx.db.query("classes").collect();
    if (existingClasses.length > 0) {
      return "Classes already exist";
    }

    const classes = [
      { name: "Artificer" }, { name: "Barbarian" }, { name: "Bard" },
      { name: "Cleric" }, { name: "Druid" }, { name: "Fighter" },
      { name: "Monk" }, { name: "Paladin" }, { name: "Ranger" },
      { name: "Rogue" }, { name: "Sorcerer" }, { name: "Wizard" },
    ];

    for (const cls of classes) {
      await ctx.db.insert("classes", cls);
    }

    return "Seeded successfully";
  },
});
