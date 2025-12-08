import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { bannersApi } from "@/lib/api";
import { cn } from "@/lib/utils";

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

interface Banner {
  id: string;
  image_url: string;
  title: string | null;
  description: string | null;
}

export const BannerCarousel = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const data = await bannersApi.getAll(true);
        setBanners(data);
      } catch (error) {
        console.error("Error fetching banners:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBanners();
  }, []);

  useEffect(() => {
    if (banners.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [banners.length]);

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  if (isLoading) {
    return (
      <div className="w-full h-64 md:h-96 bg-muted animate-pulse rounded-xl" />
    );
  }

  if (banners.length === 0) {
    return null;
  }

  return (
    <div className="relative w-full h-64 md:h-96 rounded-xl overflow-hidden shadow-navy group">
      {/* Slides */}
      <div className="relative w-full h-full">
        {banners.map((banner, index) => (
          <div
            key={banner.id}
            className={cn(
              "absolute inset-0 transition-all duration-700 ease-in-out",
              index === currentIndex
                ? "opacity-100 scale-100"
                : "opacity-0 scale-105"
            )}
          >
            <img
              src={`${API_URL}${banner.image_url}`}
              alt={banner.title || "بنر"}
              className="w-full h-full object-cover"
            />
            {banner.title && (
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent flex items-end p-6">
                <div className="text-primary-foreground">
                  <h3 className="text-2xl font-bold mb-2">{banner.title}</h3>
                  {banner.description && (
                    <p className="text-sm opacity-90">{banner.description}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Navigation Arrows */}
      {banners.length > 1 && (
        <>
          <button
            onClick={goToNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-primary/50 text-primary-foreground hover:bg-primary transition-colors opacity-0 group-hover:opacity-100"
            aria-label="التالي"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
          <button
            onClick={goToPrevious}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-primary/50 text-primary-foreground hover:bg-primary transition-colors opacity-0 group-hover:opacity-100"
            aria-label="السابق"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        </>
      )}

      {/* Dots */}
      {banners.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={cn(
                "w-3 h-3 rounded-full transition-all duration-300",
                index === currentIndex
                  ? "bg-gold w-8"
                  : "bg-primary-foreground/50 hover:bg-primary-foreground/80"
              )}
              aria-label={`انتقل إلى البنر ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};
