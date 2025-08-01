import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  classes: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
  }),
  
  spells: defineTable({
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
    createdBy: v.id("users"),
  })
    .index("by_circle", ["circle"])
    .index("by_type", ["type"])
    .index("by_secret", ["secret"])
    .searchIndex("search_spells", {
      searchField: "name",
      filterFields: ["circle", "type", "secret"],
    }),

  players: defineTable({
    userId: v.id("users"),
    name: v.string(),
    characterClass: v.optional(v.id("classes")),
    level: v.optional(v.number()),
    createdBy: v.id("users"),
  })
    .index("by_user", ["userId"])
    .index("by_creator", ["createdBy"]),

  spellbooks: defineTable({
    playerId: v.id("players"),
    spellId: v.id("spells"),
    addedBy: v.id("users"),
  })
    .index("by_player", ["playerId"])
    .index("by_spell", ["spellId"]),

  userRoles: defineTable({
    userId: v.id("users"),
    role: v.union(v.literal("dm"), v.literal("player")),
  })
    .index("by_user", ["userId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
