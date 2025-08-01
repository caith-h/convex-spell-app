import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function PlayerManagement() {
  const players = useQuery(api.players.list);
  const classes = useQuery(api.classes.list);
  const createPlayer = useMutation(api.players.create);
  const createClass = useMutation(api.classes.create);

  const [showPlayerForm, setShowPlayerForm] = useState(false);
  const [showClassForm, setShowClassForm] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<string | null>(null);

  const [playerForm, setPlayerForm] = useState({
    userId: "",
    name: "",
    characterClass: "",
    level: 1,
  });

  const [classForm, setClassForm] = useState({
    name: "",
    description: "",
  });

  const handleCreatePlayer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createPlayer({
        userId: playerForm.userId as any,
        name: playerForm.name,
        characterClass: playerForm.characterClass ? (playerForm.characterClass as any) : undefined,
        level: playerForm.level,
      });
      toast.success("Player created successfully!");
      setPlayerForm({ userId: "", name: "", characterClass: "", level: 1 });
      setShowPlayerForm(false);
    } catch (error) {
      toast.error("Failed to create player");
    }
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createClass({
        name: classForm.name,
        description: classForm.description || undefined,
      });
      toast.success("Class created successfully!");
      setClassForm({ name: "", description: "" });
      setShowClassForm(false);
    } catch (error) {
      toast.error("Failed to create class");
    }
  };

  return (
    <div className="space-y-8">
      {/* Classes Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Character Classes</h2>
          <button
            onClick={() => setShowClassForm(true)}
            className="bg-primary text-white px-4 py-2 rounded hover:bg-primary-hover"
          >
            Add Class
          </button>
        </div>

        {showClassForm && (
          <form onSubmit={handleCreateClass} className="mb-6 p-4 border rounded">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Class Name *
                </label>
                <input
                  type="text"
                  required
                  value={classForm.name}
                  onChange={(e) => setClassForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <input
                  type="text"
                  value={classForm.description}
                  onChange={(e) => setClassForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button
                type="submit"
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              >
                Create Class
              </button>
              <button
                type="button"
                onClick={() => setShowClassForm(false)}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes?.map((cls) => (
            <div key={cls._id} className="border rounded p-4">
              <h3 className="font-semibold">{cls.name}</h3>
              {cls.description && (
                <p className="text-sm text-gray-600 mt-1">{cls.description}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Players Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Players</h2>
          <button
            onClick={() => setShowPlayerForm(true)}
            className="bg-primary text-white px-4 py-2 rounded hover:bg-primary-hover"
          >
            Add Player
          </button>
        </div>

        {showPlayerForm && (
          <form onSubmit={handleCreatePlayer} className="mb-6 p-4 border rounded">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  User ID *
                </label>
                <input
                  type="text"
                  required
                  value={playerForm.userId}
                  onChange={(e) => setPlayerForm(prev => ({ ...prev, userId: e.target.value }))}
                  placeholder="User ID from users table"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Character Name *
                </label>
                <input
                  type="text"
                  required
                  value={playerForm.name}
                  onChange={(e) => setPlayerForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Character Class
                </label>
                <select
                  value={playerForm.characterClass}
                  onChange={(e) => setPlayerForm(prev => ({ ...prev, characterClass: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select a class</option>
                  {classes?.map((cls) => (
                    <option key={cls._id} value={cls._id}>{cls.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Level
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={playerForm.level}
                  onChange={(e) => setPlayerForm(prev => ({ ...prev, level: Number(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button
                type="submit"
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              >
                Create Player
              </button>
              <button
                type="button"
                onClick={() => setShowPlayerForm(false)}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {players?.map((player) => (
            <div key={player._id} className="border rounded p-4">
              <h3 className="font-semibold">{player.name}</h3>
              <p className="text-sm text-gray-600">Email: {player.userEmail}</p>
              {player.className && (
                <p className="text-sm text-gray-600">Class: {player.className}</p>
              )}
              {player.level && (
                <p className="text-sm text-gray-600">Level: {player.level}</p>
              )}
              <button
                onClick={() => setSelectedPlayer(player._id)}
                className="mt-2 text-primary hover:text-primary-hover text-sm"
              >
                View Spellbook
              </button>
            </div>
          ))}
        </div>
      </div>

      {selectedPlayer && (
        <PlayerSpellbook
          playerId={selectedPlayer}
          onClose={() => setSelectedPlayer(null)}
        />
      )}
    </div>
  );
}

function PlayerSpellbook({ playerId, onClose }: { playerId: string; onClose: () => void }) {
  const spellbook = useQuery(api.players.getSpellbook, { playerId: playerId as any });
  const allSpells = useQuery(api.spells.list, {});
  const addSpell = useMutation(api.players.addSpellToBook);
  const removeSpell = useMutation(api.players.removeSpellFromBook);

  const [showAddSpell, setShowAddSpell] = useState(false);

  const handleAddSpell = async (spellId: string) => {
    try {
      await addSpell({ playerId: playerId as any, spellId: spellId as any });
      toast.success("Spell added to spellbook!");
    } catch (error) {
      toast.error("Failed to add spell");
    }
  };

  const handleRemoveSpell = async (entryId: string) => {
    try {
      await removeSpell({ entryId: entryId as any });
      toast.success("Spell removed from spellbook!");
    } catch (error) {
      toast.error("Failed to remove spell");
    }
  };

  const availableSpells = allSpells?.filter(
    spell => !spellbook?.some(entry => entry && entry._id === spell._id)
  ) || [];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Player Spellbook</h2>
            <div className="flex gap-2">
              <button
                onClick={() => setShowAddSpell(!showAddSpell)}
                className="bg-primary text-white px-4 py-2 rounded hover:bg-primary-hover"
              >
                Add Spell
              </button>
              <button
                onClick={onClose}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>

        <div className="p-6">
          {showAddSpell && (
            <div className="mb-6 p-4 border rounded">
              <h3 className="font-semibold mb-4">Available Spells</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-60 overflow-y-auto">
                {availableSpells.map((spell) => (
                  <div key={spell._id} className="flex justify-between items-center p-2 border rounded">
                    <span>{spell.name} (Circle {spell.circle})</span>
                    <button
                      onClick={() => handleAddSpell(spell._id)}
                      className="bg-green-600 text-white px-2 py-1 rounded text-sm hover:bg-green-700"
                    >
                      Add
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-4">
            <h3 className="font-semibold">Current Spells</h3>
            {spellbook?.length === 0 ? (
              <p className="text-gray-500">No spells in spellbook yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {spellbook?.filter(spell => spell !== null).map((spell) => (
                  <div key={spell!._id} className="border rounded p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-semibold">{spell!.name}</h4>
                        <p className="text-sm text-gray-600">Circle {spell!.circle} • {spell!.type}</p>
                        <p className="text-sm text-gray-600 mt-1">{spell!.effect}</p>
                      </div>
                      <button
                        onClick={() => handleRemoveSpell(spell!.spellbookEntryId)}
                        className="bg-red-600 text-white px-2 py-1 rounded text-sm hover:bg-red-700"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
