import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function SpellForm() {
  const classes = useQuery(api.classes.list);
  const createSpell = useMutation(api.spells.create);
  const generateUploadUrl = useMutation(api.spells.generateUploadUrl);

  const [formData, setFormData] = useState({
    name: "",
    circle: 0,
    type: "",
    cost: "",
    duration: "",
    range: "",
    origin: "Divine",
    effect: "",
    description: "",
    access: [] as string[],
    learnable: true,
    secret: false,
  });

  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [iconImage, setIconImage] = useState<File | null>(null);
  const [additionalImages, setAdditionalImages] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Upload images
      let coverImageId, iconImageId;
      const additionalImageIds = [];

      if (coverImage) {
        const uploadUrl = await generateUploadUrl();
        const result = await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": coverImage.type },
          body: coverImage,
        });
        const { storageId } = await result.json();
        coverImageId = storageId;
      }

      if (iconImage) {
        const uploadUrl = await generateUploadUrl();
        const result = await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": iconImage.type },
          body: iconImage,
        });
        const { storageId } = await result.json();
        iconImageId = storageId;
      }

      for (const image of additionalImages) {
        const uploadUrl = await generateUploadUrl();
        const result = await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": image.type },
          body: image,
        });
        const { storageId } = await result.json();
        additionalImageIds.push(storageId);
      }

      await createSpell({
        ...formData,
        access: formData.access as any,
        coverImage: coverImageId,
        iconImage: iconImageId,
        images: additionalImageIds as any,
      });

      toast.success("Spell created successfully!");
      
      // Reset form
      setFormData({
        name: "",
        circle: 0,
        type: "",
        cost: "",
        duration: "",
        range: "",
        origin: "Divine",
        effect: "",
        description: "",
        access: [],
        learnable: true,
        secret: false,
      });
      setCoverImage(null);
      setIconImage(null);
      setAdditionalImages([]);
    } catch (error) {
      toast.error("Failed to create spell");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAccessChange = (classId: string, checked: boolean) => {
    if (checked) {
      setFormData(prev => ({
        ...prev,
        access: [...prev.access, classId]
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        access: prev.access.filter(id => id !== classId)
      }));
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow p-8">
        <h2 className="text-2xl font-bold mb-6">Create New Spell</h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Spell Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Circle Level *
              </label>
              <select
                required
                value={formData.circle}
                onChange={(e) => setFormData(prev => ({ ...prev, circle: Number(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(circle => (
                  <option key={circle} value={circle}>Circle {circle}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Type *
              </label>
              <input
                type="text"
                required
                value={formData.type}
                onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                placeholder="e.g., Utility Magic, Battle Magic"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cost *
              </label>
              <input
                type="text"
                required
                value={formData.cost}
                onChange={(e) => setFormData(prev => ({ ...prev, cost: e.target.value }))}
                placeholder="e.g., 1AA, 2"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Duration *
              </label>
              <input
                type="text"
                required
                value={formData.duration}
                onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                placeholder="e.g., 1 min, 3 rounds or until doused"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Range *
              </label>
              <input
                type="text"
                required
                value={formData.range}
                onChange={(e) => setFormData(prev => ({ ...prev, range: e.target.value }))}
                placeholder="e.g., 18 meters, Self, Touch"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Origin *
              </label>
              <input
                type="text"
                required
                value={formData.origin}
                onChange={(e) => setFormData(prev => ({ ...prev, origin: e.target.value }))}
                placeholder="e.g., Divine, Far Realms"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Effect *
            </label>
            <input
              type="text"
              required
              value={formData.effect}
              onChange={(e) => setFormData(prev => ({ ...prev, effect: e.target.value }))}
              placeholder="Short descriptor (5-15 words)"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              required
              rows={6}
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Full description of the spell..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Class Access
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {classes?.map((cls) => (
                <label key={cls._id} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.access.includes(cls._id)}
                    onChange={(e) => handleAccessChange(cls._id, e.target.checked)}
                    className="mr-2"
                  />
                  {cls.name}
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.learnable}
                onChange={(e) => setFormData(prev => ({ ...prev, learnable: e.target.checked }))}
                className="mr-2"
              />
              Learnable
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.secret}
                onChange={(e) => setFormData(prev => ({ ...prev, secret: e.target.checked }))}
                className="mr-2"
              />
              Secret (DM Only)
            </label>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cover Image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setCoverImage(e.target.files?.[0] || null)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Icon Image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setIconImage(e.target.files?.[0] || null)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Images
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => setAdditionalImages(Array.from(e.target.files || []))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-primary text-white py-3 px-4 rounded-md hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Creating Spell..." : "Create Spell"}
          </button>
        </form>
      </div>
    </div>
  );
}
