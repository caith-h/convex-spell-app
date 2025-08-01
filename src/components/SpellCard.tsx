interface SpellCardProps {
  spell: {
    _id: string;
    name: string;
    circle: number;
    type: string;
    cost: string;
    duration: string;
    range: string;
    origin: string;
    effect: string;
    accessNames: string[];
    learnable: boolean;
    secret: boolean;
    coverImageUrl?: string | null;
    iconImageUrl?: string | null;
  };
  onClick: () => void;
}

export function SpellCard({ spell, onClick }: SpellCardProps) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow cursor-pointer overflow-hidden"
    >
      {spell.coverImageUrl && (
        <div className="h-48 bg-gray-200">
          <img
            src={spell.coverImageUrl}
            alt={spell.name}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-900 flex-1">{spell.name}</h3>
          {spell.iconImageUrl && (
            <img
              src={spell.iconImageUrl}
              alt=""
              className="w-8 h-8 rounded ml-2"
            />
          )}
        </div>
        
        <div className="flex items-center gap-2 mb-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            Circle {spell.circle}
          </span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            {spell.type}
          </span>
          {spell.secret && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
              Secret
            </span>
          )}
        </div>
        
        <p className="text-sm text-gray-600 mb-3">{spell.effect}</p>
        
        <div className="space-y-1 text-xs text-gray-500">
          <div><strong>Cost:</strong> {spell.cost}</div>
          <div><strong>Duration:</strong> {spell.duration}</div>
          <div><strong>Range:</strong> {spell.range}</div>
          <div><strong>Origin:</strong> {spell.origin}</div>
          {spell.accessNames.length > 0 && (
            <div><strong>Access:</strong> {spell.accessNames.join(", ")}</div>
          )}
        </div>
        
        <div className="flex items-center justify-between mt-3 pt-3 border-t">
          <div className="flex items-center gap-2">
            {spell.learnable && (
              <span className="text-xs text-green-600">✓ Learnable</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
