import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

interface SpellDetailProps {
  spellId: string;
  onBack: () => void;
}

export function SpellDetail({ spellId, onBack }: SpellDetailProps) {
  const spell = useQuery(api.spells.get, { id: spellId as any });

  if (!spell) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={onBack}
        className="mb-6 flex items-center text-primary hover:text-primary-hover"
      >
        ← Back to Spells
      </button>

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        {spell.coverImageUrl && (
          <div className="h-64 bg-gray-200">
            <img
              src={spell.coverImageUrl}
              alt={spell.name}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="p-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{spell.name}</h1>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                  Circle {spell.circle}
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                  {spell.type}
                </span>
                {spell.secret && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                    Secret
                  </span>
                )}
                {spell.learnable && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800">
                    Learnable
                  </span>
                )}
              </div>
            </div>
            {spell.iconImageUrl && (
              <img
                src={spell.iconImageUrl}
                alt=""
                className="w-16 h-16 rounded"
              />
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Cost</h3>
                <p className="mt-1 text-lg">{spell.cost}</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Duration</h3>
                <p className="mt-1 text-lg">{spell.duration}</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Range</h3>
                <p className="mt-1 text-lg">{spell.range}</p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Origin</h3>
                <p className="mt-1 text-lg">{spell.origin}</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Access</h3>
                <p className="mt-1 text-lg">{spell.accessNames.join(", ") || "None"}</p>
              </div>
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-2">Effect</h3>
            <p className="text-lg text-gray-900 font-medium">{spell.effect}</p>
          </div>

          <div className="mb-8">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-2">Description</h3>
            <div className="prose max-w-none">
              <p className="text-gray-700 whitespace-pre-wrap">{spell.description}</p>
            </div>
          </div>

          {spell.imageUrls && spell.imageUrls.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4">Additional Images</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {spell.imageUrls.map((url, index) => (
                  <img
                    key={index}
                    src={url || ""}
                    alt={`${spell.name} image ${index + 1}`}
                    className="rounded-lg shadow"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
