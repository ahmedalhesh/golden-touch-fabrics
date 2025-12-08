import { useEffect, useState } from "react";
import { MapPin, Phone, Sparkles, Menu, X, Images, Send, Mail as MailIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { branchesApi, phoneNumbersApi, galleryImagesApi, inquiriesApi, aboutSectionsApi, siteSettingsApi } from "@/lib/api";
import { BannerCarousel } from "@/components/BannerCarousel";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import logo from "@/assets/logo.png";
import heroFabric from "@/assets/hero-fabric.jpg";

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

interface Branch {
  id: string;
  city: string;
  address: string;
  map_url?: string | null;
  map_image_url?: string | null;
}

interface PhoneNumber {
  id: string;
  phone_number: string;
}

interface GalleryImage {
  id: string;
  image_url: string;
  title: string | null;
  description: string | null;
}

interface AboutSection {
  id: string;
  title: string | null;
  content: string;
  image_url: string | null;
  display_order: number;
  is_active: boolean | number;
}

const Index = () => {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [phoneNumbers, setPhoneNumbers] = useState<PhoneNumber[]>([]);
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [aboutSections, setAboutSections] = useState<AboutSection[]>([]);
  const [siteSettings, setSiteSettings] = useState<any>({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [inquiryForm, setInquiryForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [submittingInquiry, setSubmittingInquiry] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [branchesData, phonesData, imagesData, aboutData, settingsData] = await Promise.all([
          branchesApi.getAll(true),
          phoneNumbersApi.getAll(true),
          galleryImagesApi.getAll(true),
          aboutSectionsApi.getAll(true),
          siteSettingsApi.getAll(),
        ]);

        setBranches(branchesData);
        setPhoneNumbers(phonesData);
        setGalleryImages(imagesData);
        setSiteSettings(settingsData);
        // Filter only active sections (is_active can be 1 or true)
        const activeAboutSections = Array.isArray(aboutData) 
          ? aboutData.filter((s: AboutSection) => {
              const active = s.is_active;
              return Number(active) === 1 || active === true;
            }) 
          : [];
        setAboutSections(activeAboutSections);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, []);

  // Handle ESC key to close gallery
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedImageIndex !== null) {
        setSelectedImageIndex(null);
      }
    };

    if (selectedImageIndex !== null) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [selectedImageIndex]);

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-50 py-3 md:py-4 backdrop-blur-2xl bg-gradient-to-b from-primary/90 via-primary/85 to-primary/80 border-b border-primary-foreground/30 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] transition-all duration-500 ease-in-out" style={{ position: 'sticky' }}>
        <div className="container mx-auto px-4 sm:px-6 flex items-center justify-between" dir="rtl">
          {/* Logo - Right side in RTL */}
          <a href="#" className="group flex items-center transition-transform duration-300 hover:scale-105 order-2 md:order-1">
          <img
            src={logo}
            alt={siteSettings.site_title || ""}
              className="h-12 md:h-16 w-auto drop-shadow-lg transition-all duration-300 group-hover:drop-shadow-xl"
          />
          </a>
          {/* Desktop Navigation - Left side in RTL */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2 order-1 md:order-2" dir="rtl">
            <a
              href="#about"
              className="relative px-4 py-2 text-primary-foreground/90 hover:text-gold font-medium text-sm lg:text-base transition-all duration-300 rounded-lg hover:bg-primary-foreground/10 group"
            >
              <span className="relative z-10">من نحن</span>
              <span className="absolute inset-0 bg-gold/20 rounded-lg scale-0 group-hover:scale-100 transition-transform duration-300 origin-center"></span>
            </a>
            <a
              href="#branches"
              className="relative px-4 py-2 text-primary-foreground/90 hover:text-gold font-medium text-sm lg:text-base transition-all duration-300 rounded-lg hover:bg-primary-foreground/10 group"
            >
              <span className="relative z-10">فروعنا</span>
              <span className="absolute inset-0 bg-gold/20 rounded-lg scale-0 group-hover:scale-100 transition-transform duration-300 origin-center"></span>
            </a>
            {galleryImages.length > 0 && (
              <a
                href="#gallery-preview"
                className="relative px-4 py-2 text-primary-foreground/90 hover:text-gold font-medium text-sm lg:text-base transition-all duration-300 rounded-lg hover:bg-primary-foreground/10 group"
              >
                <span className="relative z-10">معرض الصور</span>
                <span className="absolute inset-0 bg-gold/20 rounded-lg scale-0 group-hover:scale-100 transition-transform duration-300 origin-center"></span>
              </a>
            )}
            <a
              href="#inquiry"
              className="relative px-4 py-2 text-primary-foreground/90 hover:text-gold font-medium text-sm lg:text-base transition-all duration-300 rounded-lg hover:bg-primary-foreground/10 group"
            >
              <span className="relative z-10">تواصل معنا</span>
              <span className="absolute inset-0 bg-gold/20 rounded-lg scale-0 group-hover:scale-100 transition-transform duration-300 origin-center"></span>
            </a>
          </nav>
          {/* Mobile Menu Button - Left side in RTL */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-primary-foreground p-2 rounded-lg hover:bg-primary-foreground/10 transition-all duration-300 active:scale-95 order-1"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6 transition-transform duration-300" />
            ) : (
              <Menu className="h-6 w-6 transition-transform duration-300" />
            )}
          </button>
        </div>
        {/* Mobile Navigation - Dropdown */}
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <div 
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
            {/* Dropdown Menu */}
            <nav className="fixed top-[73px] sm:top-[80px] md:top-[88px] left-0 right-0 md:hidden backdrop-blur-2xl bg-gradient-to-b from-primary/98 via-primary/95 to-primary/90 border-b border-primary-foreground/30 shadow-2xl z-50 animate-in slide-in-from-top-2 fade-in duration-300" dir="rtl">
              <div className="container mx-auto px-4 sm:px-6 py-4 flex flex-col gap-2" dir="rtl">
              <a
                href="#about"
                onClick={() => setMobileMenuOpen(false)}
                className="relative px-4 py-3 text-primary-foreground/90 hover:text-gold font-medium rounded-lg hover:bg-primary-foreground/10 transition-all duration-300 active:scale-95"
              >
                <span className="relative z-10">من نحن</span>
                <span className="absolute inset-0 bg-gold/20 rounded-lg scale-0 hover:scale-100 transition-transform duration-300 origin-center"></span>
              </a>
              <a
                href="#branches"
                onClick={() => setMobileMenuOpen(false)}
                className="relative px-4 py-3 text-primary-foreground/90 hover:text-gold font-medium rounded-lg hover:bg-primary-foreground/10 transition-all duration-300 active:scale-95"
              >
                <span className="relative z-10">فروعنا</span>
                <span className="absolute inset-0 bg-gold/20 rounded-lg scale-0 hover:scale-100 transition-transform duration-300 origin-center"></span>
              </a>
              {galleryImages.length > 0 && (
                <a
                  href="#gallery-preview"
                  onClick={() => setMobileMenuOpen(false)}
                  className="relative px-4 py-3 text-primary-foreground/90 hover:text-gold font-medium rounded-lg hover:bg-primary-foreground/10 transition-all duration-300 active:scale-95"
                >
                  <span className="relative z-10">معرض الصور</span>
                  <span className="absolute inset-0 bg-gold/20 rounded-lg scale-0 hover:scale-100 transition-transform duration-300 origin-center"></span>
                </a>
              )}
              <a
                href="#inquiry"
                onClick={() => setMobileMenuOpen(false)}
                className="relative px-4 py-3 text-primary-foreground/90 hover:text-gold font-medium rounded-lg hover:bg-primary-foreground/10 transition-all duration-300 active:scale-95"
              >
                <span className="relative z-10">تواصل معنا</span>
                <span className="absolute inset-0 bg-gold/20 rounded-lg scale-0 hover:scale-100 transition-transform duration-300 origin-center"></span>
          </a>
        </div>
            </nav>
          </>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative h-[35vh] sm:h-[45vh] md:h-[50vh] min-h-[240px] sm:min-h-[320px] md:min-h-[380px] flex items-center justify-center overflow-hidden -mt-[73px] sm:-mt-[80px] md:-mt-[88px] pt-[73px] sm:pt-[80px] md:pt-[88px]">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroFabric})` }}
        />
        <div className="absolute inset-0 bg-primary/70" />
        <div className="relative z-10 text-center px-4 sm:px-6 md:px-8 animate-fade-in max-w-4xl mx-auto">
          <img
            src={logo}
            alt={siteSettings.site_title || ""}
            className="h-28 sm:h-28 md:h-36 lg:h-44 w-auto mx-auto mb-2 sm:mb-3 md:mb-4 animate-float drop-shadow-2xl"
          />
          {siteSettings.site_title && (
            <h1 className="text-lg sm:text-2xl md:text-3xl lg:text-4xl font-bold text-primary-foreground mb-1 sm:mb-2 md:mb-3 px-2">
              {siteSettings.site_title}
            </h1>
          )}
          <p className="text-xs sm:text-base md:text-lg lg:text-xl text-gold font-medium px-2">
            أناقة الأقمشة بين يديك
          </p>
          <div className="mt-2 sm:mt-3 md:mt-4 flex flex-wrap items-center justify-center gap-1 sm:gap-2 text-primary-foreground/80 text-xs sm:text-sm md:text-base px-2">
            <Sparkles className="h-3 w-3 sm:h-4 sm:w-4 text-gold" />
            <span>جودة عالية • تصاميم فريدة • خدمة متميزة</span>
            <Sparkles className="h-3 w-3 sm:h-4 sm:w-4 text-gold" />
          </div>
        </div>
      </section>

      {/* Banners Section */}
      <section className="py-12 sm:py-16 bg-gradient-to-b from-background via-muted/20 to-background relative overflow-hidden">
        {/* Decorative Background Elements */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-0 w-96 h-96 bg-gold rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary rounded-full blur-3xl"></div>
        </div>
        
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <BannerCarousel />
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-12 sm:py-16 md:py-20 bg-gradient-to-b from-background via-muted/30 to-background relative overflow-hidden">
        {/* Decorative Background Elements */}
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23000000' fill-opacity='0.05'%3E%3Cpath d='M20 20.5V18H0v-2h20v-2H0v-2h20v-2H0V8h20V6H0V4h20V2H0V0h22v20.5zM0 20h2v20H0V20zm4 0h2v20H4V20zm4 0h2v20H8V20zm4 0h2v20h-2V20zm4 0h2v20h-2V20zm4 4h20v2H20v-2zm0 4h20v2H20v-2zm0 4h20v2H20v-2zm0 4h20v2H20v-2z'/%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-gold/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl"></div>
        
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-8 sm:mb-10 md:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary mb-4 sm:mb-6">
              من نحن
            </h2>
              <div className="w-24 h-1 gradient-gold mx-auto rounded-full mb-4" />
            </div>
            {aboutSections && aboutSections.length > 0 ? (
              <div className="space-y-6 sm:space-y-8">
                {aboutSections
                  .filter((section) => {
                    const active = section.is_active;
                    return Number(active) === 1 || active === true;
                  })
                  .sort((a, b) => a.display_order - b.display_order)
                  .map((section) => (
                    <div
                      key={section.id}
                      className="bg-card/80 backdrop-blur-sm rounded-2xl p-6 sm:p-8 md:p-10 shadow-xl border border-border/50 relative overflow-hidden"
                    >
                      {/* Decorative Corner Elements */}
                      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-gold/10 to-transparent rounded-bl-full"></div>
                      <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-primary/10 to-transparent rounded-tr-full"></div>
                      
                      {section.title && (
                        <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-primary mb-4 sm:mb-6 text-center relative z-10">
                          {section.title}
                        </h3>
                      )}
                      
                      {section.image_url && (
                        <div className="mb-4 sm:mb-6 relative z-10">
                          <img
                            src={`${API_URL}${section.image_url}`}
                            alt={section.title || "صورة"}
                            className="w-full h-auto rounded-lg shadow-lg object-cover max-h-64 sm:max-h-80 md:max-h-96"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        </div>
                      )}
                      
                      <p className="text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed text-center relative z-10 whitespace-pre-line">
                        {section.content}
                      </p>
                    </div>
                  ))}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Gallery Marquee Section */}
      {galleryImages.length > 0 && (
        <section id="gallery-preview" className="py-12 sm:py-16 md:py-20 bg-gradient-to-b from-background via-muted/30 to-background relative overflow-hidden">
          {/* Decorative Background Elements */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-0 left-0 w-96 h-96 bg-primary rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-gold rounded-full blur-3xl"></div>
          </div>
          
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center mb-8 sm:mb-10 md:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary mb-4 sm:mb-6">
                معرض الصور
            </h2>
            <div className="w-24 h-1 gradient-gold mx-auto rounded-full" />
          </div>

            {/* Marquee Container */}
            <div className="relative overflow-hidden -mx-4 sm:-mx-6 lg:-mx-8">
              {/* First Marquee - Left to Right */}
              <div className="flex animate-marquee-smooth gap-2 sm:gap-3 md:gap-4 lg:gap-6 mb-3 sm:mb-4 md:mb-6">
                {[...galleryImages, ...galleryImages].map((image, index) => {
                  const originalIndex = index % galleryImages.length;
                  return (
                  <button
                    key={`${image.id}-${index}`}
                    onClick={() => setSelectedImageIndex(originalIndex)}
                    className="flex-shrink-0 group cursor-pointer"
                    style={{ width: "120px", minWidth: "120px" }}
                  >
                    <div className="relative rounded-lg sm:rounded-xl overflow-hidden border-2 border-border/50 hover:border-gold transition-all duration-500 hover:shadow-xl sm:hover:shadow-2xl hover:shadow-gold/30 bg-card">
                      <div className="relative aspect-square overflow-hidden">
                        <img
                          src={`${API_URL}${image.image_url}`}
                          alt={image.title || "صورة من المعرض"}
                          className="w-full h-full object-cover group-hover:scale-110 sm:group-hover:scale-125 transition-transform duration-700 ease-out will-change-transform"
                          loading="lazy"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x400?text=Image';
                          }}
                        />
                        {/* Gradient Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        {/* Shine Effect */}
                        <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
                      </div>
                    </div>
                  </button>
                  );
                })}
              </div>

              {/* Second Marquee - Right to Left (Reverse) */}
              <div className="flex animate-marquee-reverse-smooth gap-2 sm:gap-3 md:gap-4 lg:gap-6">
                {[...galleryImages, ...galleryImages].reverse().map((image, index) => {
                  const originalIndex = (galleryImages.length - 1 - (index % galleryImages.length));
                  return (
                  <button
                    key={`reverse-${image.id}-${index}`}
                    onClick={() => setSelectedImageIndex(originalIndex)}
                    className="flex-shrink-0 group cursor-pointer"
                    style={{ width: "120px", minWidth: "120px" }}
                  >
                    <div className="relative rounded-lg sm:rounded-xl overflow-hidden border-2 border-border/50 hover:border-gold transition-all duration-500 hover:shadow-xl sm:hover:shadow-2xl hover:shadow-gold/30 bg-card">
                      <div className="relative aspect-square overflow-hidden">
                        <img
                          src={`${API_URL}${image.image_url}`}
                          alt={image.title || "صورة من المعرض"}
                          className="w-full h-full object-cover group-hover:scale-110 sm:group-hover:scale-125 transition-transform duration-700 ease-out will-change-transform"
                          loading="lazy"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x400?text=Image';
                          }}
                        />
                        {/* Gradient Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        {/* Shine Effect */}
                        <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
                      </div>
                    </div>
                  </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Image Gallery Lightbox Modal */}
      {selectedImageIndex !== null && galleryImages[selectedImageIndex] && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-300"
          onClick={() => setSelectedImageIndex(null)}
        >
          {/* Close Button */}
          <button
            onClick={() => setSelectedImageIndex(null)}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10 p-2 sm:p-3 rounded-full bg-primary/20 hover:bg-primary/30 text-primary-foreground transition-all duration-300 hover:scale-110"
            aria-label="إغلاق"
          >
            <X className="h-6 w-6 sm:h-8 sm:w-8" />
          </button>

          {/* Navigation Buttons */}
          {galleryImages.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedImageIndex((prev) => 
                    prev !== null ? (prev > 0 ? prev - 1 : galleryImages.length - 1) : null
                  );
                }}
                className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 z-10 p-2 sm:p-3 rounded-full bg-primary/20 hover:bg-primary/30 text-primary-foreground transition-all duration-300 hover:scale-110"
                aria-label="الصورة السابقة"
              >
                <ChevronRight className="h-6 w-6 sm:h-8 sm:w-8" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedImageIndex((prev) => 
                    prev !== null ? (prev < galleryImages.length - 1 ? prev + 1 : 0) : null
                  );
                }}
                className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 z-10 p-2 sm:p-3 rounded-full bg-primary/20 hover:bg-primary/30 text-primary-foreground transition-all duration-300 hover:scale-110"
                aria-label="الصورة التالية"
              >
                <ChevronLeft className="h-6 w-6 sm:h-8 sm:w-8" />
              </button>
            </>
          )}

          {/* Image Container */}
          <div
            className="relative max-w-7xl w-full h-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative w-full h-full flex flex-col items-center justify-center">
              <img
                src={`${API_URL}${galleryImages[selectedImageIndex].image_url}`}
                alt={galleryImages[selectedImageIndex].title || "صورة من المعرض"}
                className="max-w-full max-h-[85vh] object-contain rounded-lg sm:rounded-xl shadow-2xl"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://via.placeholder.com/800x600?text=Image';
                }}
              />
              {/* Image Counter */}
              <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-primary/20 backdrop-blur-sm text-primary-foreground text-sm sm:text-base font-semibold">
                {selectedImageIndex + 1} / {galleryImages.length}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Branches Section */}
      <section id="branches" className="py-12 sm:py-16 md:py-20 bg-gradient-to-b from-background via-muted/30 to-background relative overflow-hidden">
        {/* Decorative Background Elements */}
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23000000' fill-opacity='0.05'%3E%3Cpath d='M20 20.5V18H0v-2h20v-2H0v-2h20v-2H0V8h20V6H0V4h20V2H0V0h22v20.5zM0 20h2v20H0V20zm4 0h2v20H4V20zm4 0h2v20H8V20zm4 0h2v20h-2V20zm4 0h2v20h-2V20zm4 4h20v2H20v-2zm0 4h20v2H20v-2zm0 4h20v2H20v-2zm0 4h20v2H20v-2z'/%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
        <div className="absolute top-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-gold/5 rounded-full blur-3xl"></div>
        
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="text-center mb-8 sm:mb-10 md:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary mb-4 sm:mb-6">
              فروعنا
            </h2>
            <div className="w-24 h-1 gradient-gold mx-auto rounded-full mb-4" />
            <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">
              نوفر لكم فروعنا في مختلف المدن الليبية لخدمتكم بشكل أفضل
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 md:gap-6 lg:gap-8 max-w-5xl mx-auto">
            {branches.map((branch, index) => (
              <div
                key={branch.id}
                className="bg-card/80 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-5 md:p-6 lg:p-8 shadow-lg sm:shadow-xl border border-border/50 hover:border-gold hover:shadow-xl sm:hover:shadow-2xl hover:shadow-gold/20 transition-all duration-300 group overflow-hidden relative"
                style={{ animationDelay: `${index * 0.2}s` }}
              >
                {/* Decorative Corner Elements */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-gold/10 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-primary/10 to-transparent rounded-tr-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <div className="flex items-start gap-3 sm:gap-4 mb-4 relative z-10">
                  <div className="p-2 sm:p-3 rounded-full gradient-gold shadow-lg shadow-gold/30 flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                    <MapPin className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-primary mb-2 group-hover:text-gold transition-colors duration-300">
                      فرع {branch.city}
                    </h3>
                    <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                      {branch.address}
                    </p>
                  </div>
                </div>
                
                {/* Map Image/Thumbnail */}
                {branch.map_url && (
                  <div className="mt-3 sm:mt-4 rounded-lg sm:rounded-xl overflow-hidden border-2 border-border/50 hover:border-gold transition-all duration-300 relative z-10 group/map">
                    <a
                      href={branch.map_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full relative"
                    >
                      {branch.map_image_url ? (
                        <div className="relative overflow-hidden rounded-lg">
                          <img
                            src={branch.map_image_url}
                            alt={`خريطة فرع ${branch.city}`}
                            className="w-full h-auto max-h-40 sm:max-h-48 md:max-h-52 object-cover group-hover/map:scale-105 sm:group-hover/map:scale-110 transition-transform duration-500"
                            style={{ maxWidth: "100%", height: "auto", minHeight: "160px", display: "block" }}
                            onError={(e) => {
                              // Hide image and show placeholder
                              const img = e.target as HTMLImageElement;
                              img.style.display = 'none';
                              const container = img.closest('.relative');
                              if (container) {
                                const placeholder = container.querySelector('.map-placeholder') as HTMLElement;
                                if (placeholder) placeholder.style.display = 'flex';
                              }
                            }}
                          />
                          <div className="map-placeholder absolute inset-0 hidden flex-col items-center justify-center bg-gradient-to-br from-primary/10 via-gold/10 to-primary/10 rounded-lg">
                            <MapPin className="h-16 w-16 text-primary/60 mb-3" />
                            <span className="text-sm font-semibold text-primary/80">اضغط لعرض الخريطة</span>
                          </div>
                          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover/map:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/map:opacity-100 transition-opacity duration-300 pointer-events-none">
                            <div className="bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-semibold backdrop-blur-sm shadow-lg">
                              اضغط لعرض الخريطة
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="relative w-full h-40 sm:h-48 bg-gradient-to-br from-primary/10 via-gold/10 to-primary/10 rounded-lg overflow-hidden group-hover/map:shadow-lg transition-shadow duration-300 flex flex-col items-center justify-center">
                          <MapPin className="h-12 w-12 sm:h-16 sm:w-16 text-primary/60 mb-2 sm:mb-3" />
                          <span className="text-xs sm:text-sm font-semibold text-primary/80 px-2 text-center">اضغط لعرض الخريطة</span>
                          <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent pointer-events-none"></div>
                        </div>
                      )}
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Inquiry Form Section */}
      <section id="inquiry" className="py-12 sm:py-16 md:py-20 bg-gradient-to-b from-background via-muted/30 to-background relative overflow-hidden">
        {/* Decorative Background Elements */}
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23000000' fill-opacity='0.05'%3E%3Cpath d='M20 20.5V18H0v-2h20v-2H0v-2h20v-2H0V8h20V6H0V4h20V2H0V0h22v20.5zM0 20h2v20H0V20zm4 0h2v20H4V20zm4 0h2v20H8V20zm4 0h2v20h-2V20zm4 0h2v20h-2V20zm4 4h20v2H20v-2zm0 4h20v2H20v-2zm0 4h20v2H20v-2zm0 4h20v2H20v-2z'/%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-gold/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl"></div>
        
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="text-center mb-8 sm:mb-10 md:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary mb-4 sm:mb-6">
              تواصل معنا
            </h2>
            <div className="w-24 h-1 gradient-gold mx-auto rounded-full mb-4" />
            <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">
              نرحب بأسئلتك واستفساراتك. تواصل معنا وسنرد عليك في أقرب وقت ممكن.
            </p>
          </div>

          <div className="max-w-3xl mx-auto">
            <div className="bg-card/80 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 lg:p-10 shadow-xl border border-border/50 relative overflow-hidden">
              {/* Decorative Corner Elements */}
              <div className="absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 bg-gradient-to-br from-gold/10 to-transparent rounded-bl-full"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 sm:w-32 sm:h-32 bg-gradient-to-tr from-primary/10 to-transparent rounded-tr-full"></div>
              
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!inquiryForm.name || !inquiryForm.email || !inquiryForm.message) {
                    toast.error("الرجاء ملء جميع الحقول المطلوبة");
                    return;
                  }
                  setSubmittingInquiry(true);
                  try {
                    await inquiriesApi.create(
                      inquiryForm.name,
                      inquiryForm.email,
                      inquiryForm.phone,
                      inquiryForm.subject,
                      inquiryForm.message
                    );
                    toast.success("تم إرسال استفسارك بنجاح. سنتواصل معك قريباً!");
                    setInquiryForm({ name: "", email: "", phone: "", subject: "", message: "" });
                  } catch (error: any) {
                    toast.error(error.message || "فشل إرسال الاستفسار. يرجى المحاولة مرة أخرى.");
                  } finally {
                    setSubmittingInquiry(false);
                  }
                }}
                className="space-y-4 sm:space-y-5 md:space-y-6 relative z-10"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 md:gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="inquiry-name" className="text-xs sm:text-sm md:text-base font-semibold text-primary flex items-center gap-2">
                      <span>الاسم</span>
                      <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="inquiry-name"
                      value={inquiryForm.name}
                      onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })}
                      placeholder="اسمك الكامل"
                      required
                      className="h-10 sm:h-11 text-sm sm:text-base border-border/50 focus:border-gold focus:ring-gold/20 transition-all duration-300"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="inquiry-email" className="text-xs sm:text-sm md:text-base font-semibold text-primary flex items-center gap-2">
                      <span>البريد الإلكتروني</span>
                      <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="inquiry-email"
                      type="email"
                      value={inquiryForm.email}
                      onChange={(e) => setInquiryForm({ ...inquiryForm, email: e.target.value })}
                      placeholder="example@email.com"
                      required
                      dir="ltr"
                      className="h-10 sm:h-11 text-sm sm:text-base border-border/50 focus:border-gold focus:ring-gold/20 transition-all duration-300"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 md:gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="inquiry-phone" className="text-xs sm:text-sm md:text-base font-semibold text-primary">
                      رقم الهاتف
                    </Label>
                    <Input
                      id="inquiry-phone"
                      type="tel"
                      value={inquiryForm.phone}
                      onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
                      placeholder="0912345678"
                  dir="ltr"
                      className="h-10 sm:h-11 text-sm sm:text-base border-border/50 focus:border-gold focus:ring-gold/20 transition-all duration-300"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="inquiry-subject" className="text-xs sm:text-sm md:text-base font-semibold text-primary">
                      الموضوع
                    </Label>
                    <Input
                      id="inquiry-subject"
                      value={inquiryForm.subject}
                      onChange={(e) => setInquiryForm({ ...inquiryForm, subject: e.target.value })}
                      placeholder="موضوع الاستفسار"
                      className="h-10 sm:h-11 text-sm sm:text-base border-border/50 focus:border-gold focus:ring-gold/20 transition-all duration-300"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="inquiry-message" className="text-xs sm:text-sm md:text-base font-semibold text-primary flex items-center gap-2">
                    <span>الرسالة</span>
                    <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="inquiry-message"
                    value={inquiryForm.message}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, message: e.target.value })}
                    placeholder="اكتب رسالتك هنا..."
                    required
                    className="min-h-[120px] sm:min-h-[140px] text-sm sm:text-base border-border/50 focus:border-gold focus:ring-gold/20 transition-all duration-300 resize-none"
                  />
                </div>
                <div className="pt-2">
                  <Button
                    type="submit"
                    disabled={submittingInquiry}
                    className="w-full sm:w-auto gradient-gold text-primary font-semibold hover:shadow-lg hover:shadow-gold/30 transition-all duration-300 px-6 sm:px-8 py-5 sm:py-6 text-sm sm:text-base"
                    size="lg"
                  >
                    {submittingInquiry ? (
                      <>
                        <span className="animate-spin ml-2 inline-block">⏳</span>
                        جاري الإرسال...
                      </>
                    ) : (
                      <>
                        <Send className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
                        إرسال الاستفسار
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>


      <Footer />
    </div>
  );
};

export default Index;
