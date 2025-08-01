import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import { SpellCard } from "./SpellCard";
import { SpellDetail } from "./SpellDetail";

export function SpellList() {
  const [search, setSearch] = useState("");
  const [circleFilter, setCircleFilter] = useState<number | undefined>();
  const [typeFilter, setTypeFilter] = useState("");
  const [selectedSpell, setSelectedSpell] = useState<string | null>(null);

  const spells = useQuery(api.spells.list, {
    search: search || undefined,
    circle: circleFilter,
    type: typeFilter || undefined,
  });

  if (selectedSpell) {
    return (
      <SpellDetail 
        spellId={selectedSpell} 
        onBack={() => setSelectedSpell(null)} 
      />
    );
  }

  const spellTypes = [...new Set(spells?.map(s => s.type) || [])];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-4">Spell Library</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Spells
            </label>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Circle Level
            </label>
            <select
              value={circleFilter || ""}
              onChange={(e) => setCircleFilter(e.target.value ? Number(e.target.value) : undefined)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">All Circles</option>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(circle => (
                <option key={circle} value={circle}>Circle {circle}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type
            </label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">All Types</option>
              {spellTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {spells?.map((spell) => (
          <SpellCard
            key={spell._id}
            spell={spell}
            onClick={() => setSelectedSpell(spell._id)}
          />
        ))}
      </div>

      {spells?.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No spells found matching your criteria.</p>
        </div>
      )}
    </div>
  );
}
