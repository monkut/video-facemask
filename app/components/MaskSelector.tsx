export interface MaskOption {
  id: string;
  name: string;
  src: string;
}

export const AVAILABLE_MASKS: MaskOption[] = [
  { id: "cat", name: "Cat", src: "/masks/cat.svg" },
  { id: "dog", name: "Dog", src: "/masks/dog.svg" },
  { id: "superhero", name: "Superhero", src: "/masks/superhero.svg" },
  { id: "sunglasses", name: "Sunglasses", src: "/masks/sunglasses.svg" },
  { id: "glasses", name: "Glasses", src: "/masks/glasses.svg" },
  { id: "rectangle", name: "Rectangle", src: "/masks/rectangle.svg" },
];

interface MaskSelectorProps {
  selectedMaskId: string | null;
  onSelectMask: (mask: MaskOption | null) => void;
}

export function MaskSelector({ selectedMaskId, onSelectMask }: MaskSelectorProps) {
  return (
    <div className="flex flex-wrap justify-center gap-3 p-4">
      <button
        type="button"
        onClick={() => onSelectMask(null)}
        className={`flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-all ${
          selectedMaskId === null
            ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30"
            : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
        }`}
      >
        <div className="w-12 h-12 flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg">
          <span className="text-2xl">-</span>
        </div>
        <span className="text-xs font-medium text-gray-600 dark:text-gray-400">None</span>
      </button>

      {AVAILABLE_MASKS.map((mask) => (
        <button
          key={mask.id}
          type="button"
          onClick={() => onSelectMask(mask)}
          className={`flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-all ${
            selectedMaskId === mask.id
              ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30"
              : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
          }`}
        >
          <div className="w-12 h-12 flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            <img src={mask.src} alt={mask.name} className="w-full h-full object-contain" />
          </div>
          <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{mask.name}</span>
        </button>
      ))}
    </div>
  );
}
