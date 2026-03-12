import { X, Check } from "lucide-react";

interface Option {
  id: string;
  label: string;
}

interface SettingsMenuProps {
  isOpen: boolean;
  onClose: () => void;
  // Quality Options
  qualityOptions: Option[];
  selectedQuality: string;
  onSelectQuality: (id: string) => void;
  // Language Options
  languageOptions: Option[];
  selectedLanguage: string;
  onSelectLanguage: (id: string) => void;
  // Size Options
  sizeOptions: Option[];
  selectedSize: string;
  onSelectSize: (id: string) => void;
  // Position Options
  selectedPosition: number;
  onSelectPosition: (val: number) => void;
}

export function SettingsMenu({
  isOpen,
  onClose,
  qualityOptions,
  selectedQuality,
  onSelectQuality,
  languageOptions,
  selectedLanguage,
  onSelectLanguage,
  sizeOptions,
  selectedSize,
  onSelectSize,
  selectedPosition,
  onSelectPosition,
}: SettingsMenuProps) {
  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-end sm:items-center sm:justify-center pointer-events-auto">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Menu Content */}
      <div className="relative w-full sm:w-[350px] bg-card/95 backdrop-blur-md rounded-t-2xl sm:rounded-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden pb-4 sm:pb-0">
        <div className="sticky top-0 p-4 border-b border-white/10 flex items-center justify-between shrink-0 bg-card/95 z-10">
          <h3 className="font-semibold text-lg text-white">Settings</h3>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 touch-manipulation text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto py-2 custom-scrollbar">
          {/* Quality Section */}
          <div className="px-4 py-2 opacity-70 text-sm font-semibold text-white uppercase tracking-wider">Video Quality</div>
          {qualityOptions.map((opt) => {
            const isActive = opt.id === selectedQuality;
            return (
              <button
                key={`quality-${opt.id}`}
                onClick={() => onSelectQuality(opt.id)}
                className={`w-full flex items-center justify-between px-6 py-3 touch-manipulation transition-colors ${
                  isActive ? "bg-primary/20 text-primary" : "text-white hover:bg-white/5"
                }`}
              >
                <span className={`text-base ${isActive ? "font-bold" : "font-medium"}`}>
                  {opt.label}
                </span>
                {isActive && <Check className="w-5 h-5" />}
              </button>
            );
          })}

          <div className="my-2 border-t border-white/10" />

          {/* Language Section */}
          <div className="px-4 py-2 opacity-70 text-sm font-semibold text-white uppercase tracking-wider">Subtitle Language</div>
          {languageOptions.map((opt) => {
            const isActive = opt.id === selectedLanguage;
            return (
              <button
                key={`lang-${opt.id}`}
                onClick={() => onSelectLanguage(opt.id)}
                className={`w-full flex items-center justify-between px-6 py-3 touch-manipulation transition-colors ${
                  isActive ? "bg-primary/20 text-primary" : "text-white hover:bg-white/5"
                }`}
              >
                <span className={`text-base ${isActive ? "font-bold" : "font-medium"}`}>
                  {opt.label}
                </span>
                {isActive && <Check className="w-5 h-5" />}
              </button>
            );
          })}

          <div className="my-2 border-t border-white/10" />

          {/* Size Section */}
          <div className="px-4 py-2 opacity-70 text-sm font-semibold text-white uppercase tracking-wider">Font Size</div>
          <div className="px-4 grid grid-cols-3 gap-2 py-2">
            {sizeOptions.map((opt) => {
               const isActive = opt.id === selectedSize;
               return (
                 <button
                    key={`size-${opt.id}`}
                    onClick={() => onSelectSize(opt.id)}
                    className={`py-2 rounded-lg text-sm transition-colors border ${
                      isActive ? "bg-primary border-primary text-white font-bold" : "border-white/20 text-white hover:bg-white/10"
                    }`}
                 >
                   {opt.label}
                 </button>
               )
            })}
          </div>
          
          <div className="my-2 border-t border-white/10" />

          {/* Position Section */}
          <div className="px-4 py-2 opacity-70 text-sm font-semibold text-white uppercase tracking-wider">Vertical Position</div>
          <div className="px-6 py-4 mb-4 flex items-center justify-center">
             <input 
                type="range"
                min="0"
                max="100"
                value={selectedPosition}
                onChange={(e) => onSelectPosition(parseInt(e.target.value))}
                className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-primary"
             />
          </div>
        </div>
      </div>
    </div>
  );
}
