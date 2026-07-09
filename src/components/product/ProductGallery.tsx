import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ProductGalleryProps {
  images: string[];
}

export default function ProductGallery({ images }: ProductGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Main Image Stage */}
      <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-white border border-neon-violet-100 shadow-sm group">
        <AnimatePresence mode="wait">
          <motion.img
            key={currentIndex}
            src={images[currentIndex]}
            alt={`Golden Circle Oil Image ${currentIndex + 1}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full h-full object-cover"
          />
        </AnimatePresence>

        {/* Floating Badges */}
        <div className="absolute top-4 left-4 bg-neon-violet-600 text-white text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-full shadow-sm">
          Best-Seller Bénin
        </div>
        <div className="absolute top-4 right-4 bg-[#FAF6F0]/90 text-[#1e0024] text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-full shadow-sm border border-neon-violet-200">
          100% Bio & Naturel
        </div>

        {/* Carousel Nav buttons */}
        {images.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/85 text-neon-violet-900 hover:bg-white hover:text-neon-violet-600 shadow-md opacity-0 group-hover:opacity-100 transition-opacity active:scale-95"
              aria-label="Image précédente"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/85 text-neon-violet-900 hover:bg-white hover:text-neon-violet-600 shadow-md opacity-0 group-hover:opacity-100 transition-opacity active:scale-95"
              aria-label="Image suivante"
            >
              <ChevronRight size={18} />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="grid grid-cols-3 gap-3">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`relative aspect-square rounded-xl overflow-hidden bg-white border-2 transition-all ${
                idx === currentIndex
                  ? "border-neon-violet-500 scale-[1.02] shadow-sm"
                  : "border-neon-violet-100 hover:border-neon-violet-300 opacity-70 hover:opacity-100"
              }`}
            >
              <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
