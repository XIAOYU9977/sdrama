import { X, Check } from "lucide-react";

interface Option {
  id: string;
  label: string;
}

interface TouchMenuProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  options: Option[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function TouchMenu({ isOpen, onClose, title, options, selectedId, onSelect }: TouchMenuProps) {
  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-end sm:items-center sm:justify-center pointer-events-auto">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Menu Content */}
      <div className="relative w-full sm:w-[320px] bg-card/95 backdrop-blur-md rounded-t-2xl sm:rounded-2xl max-h-[60vh] flex flex-col shadow-2xl overflow-hidden pb-4 sm:pb-0">
        <div className="sticky top-0 p-4 border-b border-white/10 flex items-center justify-between shrink-0">
          <h3 className="font-semibold text-lg text-white">{title}</h3>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 touch-manipulation text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto py-2 custom-scrollbar">
          {options.map((opt) => {
            const isActive = opt.id === selectedId;
            return (
              <button
                key={opt.id}
                onClick={() => {
                  onSelect(opt.id);
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-6 py-4 touch-manipulation transition-colors ${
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
        </div>
      </div>
    </div>
  );
}
