import { useEffect, useState } from "react";
import { MapPin, Phone, Mail, Facebook, Instagram, Twitter, Youtube, Linkedin, ExternalLink } from "lucide-react";
import { branchesApi, phoneNumbersApi, siteSettingsApi } from "@/lib/api";
import logo from "@/assets/logo.png";

const Footer = () => {
  const [branches, setBranches] = useState<any[]>([]);
  const [phoneNumbers, setPhoneNumbers] = useState<any[]>([]);
  const [siteSettings, setSiteSettings] = useState<any>({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [branchesData, phonesData, settingsData] = await Promise.all([
          branchesApi.getAll(true),
          phoneNumbersApi.getAll(true),
          siteSettingsApi.getAll(),
        ]);

        setBranches(branchesData);
        setPhoneNumbers(phonesData);
        
        // Settings data is already an object from the API
        setSiteSettings(settingsData);
      } catch (error) {
        console.error("Error fetching footer data:", error);
      }
    };

    fetchData();
  }, []);

  const socialLinks = [
    { icon: Facebook, key: 'social_facebook', name: 'Facebook' },
    { icon: Instagram, key: 'social_instagram', name: 'Instagram' },
    { icon: Twitter, key: 'social_twitter', name: 'Twitter' },
    { icon: Youtube, key: 'social_youtube', name: 'YouTube' },
    { icon: Linkedin, key: 'social_linkedin', name: 'LinkedIn' },
  ].filter(link => siteSettings[link.key]);

  return (
    <footer className="relative overflow-hidden">
      {/* Top Section with Wavy Border - Gold Gradient */}
      <div className="gradient-gold text-primary relative">
        {/* Wavy Border SVG */}
        <div className="absolute bottom-0 left-0 right-0" style={{ height: '40px' }}>
          <svg 
            viewBox="0 0 1200 120" 
            preserveAspectRatio="none" 
            className="w-full h-full"
            style={{ display: 'block' }}
          >
            <path 
              d="M0,0 C150,80 350,40 600,60 C850,80 1050,40 1200,60 L1200,120 L0,120 Z" 
              fill="hsl(var(--navy-dark))" 
              className="path-0"
            />
          </svg>
        </div>
        
        {/* Top Section Content */}
        <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-6 relative z-10">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Social Media Icons - Top Right */}
            {socialLinks.length > 0 && (
              <div className="flex gap-2 sm:gap-3 order-2 sm:order-1">
                {socialLinks.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.key}
                      href={siteSettings[social.key]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-full bg-primary/20 hover:bg-primary/30 backdrop-blur-sm border border-primary/30 hover:border-primary/50 transition-all duration-300 hover:scale-110 group"
                      aria-label={social.name}
                      title={social.name}
                    >
                      <Icon className="h-4 w-4 sm:h-5 sm:w-5 text-primary group-hover:scale-110 transition-transform" />
                    </a>
                  );
                })}
              </div>
            )}
            
            {/* Quick Contact Info - Top Left */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm order-1 sm:order-2 text-primary font-medium">
              {phoneNumbers.slice(0, 2).map((phone) => (
                <a
                  key={phone.id}
                  href={`tel:${phone.phone_number}`}
                  className="flex items-center gap-1.5 group hover:text-primary/80 transition-colors"
                >
                  <Phone className="h-3.5 w-3.5 flex-shrink-0" />
                  <span dir="ltr">{phone.phone_number}</span>
                </a>
              ))}
              {siteSettings.contact_email && (
                <a
                  href={`mailto:${siteSettings.contact_email}`}
                  className="flex items-center gap-1.5 group hover:text-primary/80 transition-colors"
                >
                  <Mail className="h-3.5 w-3.5 flex-shrink-0" />
                  <span dir="ltr" className="break-all">{siteSettings.contact_email}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Section - Navy Background */}
      <div className="gradient-navy text-primary-foreground relative">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
        
        <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-10 relative z-10">
          {/* Main Content - Grid Layout */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-8">
            {/* Logo & Company Info */}
            <div className="flex flex-col sm:col-span-2 lg:col-span-1">
              <div className="flex items-center gap-3 mb-4">
                <img
                  src={logo}
                  alt="اللمسات الذهبية للأقمشة"
                  className="h-12 sm:h-14 w-auto"
                />
                <h4 className="text-lg sm:text-xl font-bold text-primary-foreground">
                  {siteSettings.site_title || "اللمسات الذهبية للأقمشة"}
                </h4>
              </div>
              {siteSettings.site_description && (
                <p className="text-xs sm:text-sm text-primary-foreground/70 leading-relaxed mb-4">
                  {siteSettings.site_description}
                </p>
              )}
              {/* Social Media Icons - Bottom of Logo Section */}
              {socialLinks.length > 0 && (
                <div className="flex gap-2 mt-auto">
                  {socialLinks.map((social) => {
                    const Icon = social.icon;
                    return (
                      <a
                        key={social.key}
                        href={siteSettings[social.key]}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg bg-primary-foreground/10 hover:bg-gold/20 border border-primary-foreground/20 hover:border-gold/50 transition-all duration-300 hover:scale-110 group"
                        aria-label={social.name}
                        title={social.name}
                      >
                        <Icon className="h-4 w-4 text-primary-foreground/70 group-hover:text-gold transition-colors" />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Quick Links */}
            <div className="flex flex-col">
              <h5 className="text-base sm:text-lg font-bold text-gold mb-4 border-b border-gold/30 pb-2">
                روابط سريعة
              </h5>
              <nav className="flex flex-col gap-2.5">
                <a 
                  href="/#about" 
                  className="text-sm text-primary-foreground/70 hover:text-gold transition-colors duration-300 w-fit flex items-center gap-2 group"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-gold/0 group-hover:bg-gold transition-colors"></span>
                  من نحن
                </a>
                <a 
                  href="/#branches" 
                  className="text-sm text-primary-foreground/70 hover:text-gold transition-colors duration-300 w-fit flex items-center gap-2 group"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-gold/0 group-hover:bg-gold transition-colors"></span>
                  فروعنا
                </a>
                <a 
                  href="/#contact" 
                  className="text-sm text-primary-foreground/70 hover:text-gold transition-colors duration-300 w-fit flex items-center gap-2 group"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-gold/0 group-hover:bg-gold transition-colors"></span>
                  اتصل بنا
                </a>
                <a 
                  href="/gallery" 
                  className="text-sm text-primary-foreground/70 hover:text-gold transition-colors duration-300 w-fit flex items-center gap-2 group"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-gold/0 group-hover:bg-gold transition-colors"></span>
                  معرض الصور
                </a>
                <a 
                  href="/#inquiry" 
                  className="text-sm text-primary-foreground/70 hover:text-gold transition-colors duration-300 w-fit flex items-center gap-2 group"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-gold/0 group-hover:bg-gold transition-colors"></span>
                  تواصل معنا
                </a>
              </nav>
            </div>

            {/* Contact Info */}
            <div className="flex flex-col">
              <h5 className="text-base sm:text-lg font-bold text-gold mb-4 border-b border-gold/30 pb-2">
                معلومات التواصل
              </h5>
              <div className="flex flex-col gap-3">
                {phoneNumbers.map((phone) => (
                  <a
                    key={phone.id}
                    href={`tel:${phone.phone_number}`}
                    className="flex items-start gap-2.5 group hover:text-gold transition-colors"
                  >
                    <Phone className="h-4 w-4 text-gold flex-shrink-0 mt-0.5" />
                    <div className="flex flex-col">
                      {phone.label && (
                        <span className="text-xs text-primary-foreground/60 mb-0.5">{phone.label}</span>
                      )}
                      <span className="text-sm text-primary-foreground/80 group-hover:text-gold transition-colors" dir="ltr">
                        {phone.phone_number}
                      </span>
                    </div>
                  </a>
                ))}
                {siteSettings.contact_email && (
                  <a
                    href={`mailto:${siteSettings.contact_email}`}
                    className="flex items-start gap-2.5 group hover:text-gold transition-colors"
                  >
                    <Mail className="h-4 w-4 text-gold flex-shrink-0 mt-0.5" />
                    <div className="flex flex-col">
                      <span className="text-xs text-primary-foreground/60 mb-0.5">البريد الإلكتروني</span>
                      <span className="text-sm text-primary-foreground/80 group-hover:text-gold transition-colors break-all" dir="ltr">
                        {siteSettings.contact_email}
                      </span>
                    </div>
                  </a>
                )}
                {siteSettings.contact_address && (
                  <div className="flex items-start gap-2.5">
                    <MapPin className="h-4 w-4 text-gold flex-shrink-0 mt-0.5" />
                    <div className="flex flex-col">
                      <span className="text-xs text-primary-foreground/60 mb-0.5">العنوان العام</span>
                      <span className="text-sm text-primary-foreground/80">
                        {siteSettings.contact_address}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Branches */}
            {branches.length > 0 && (
              <div className="flex flex-col">
                <h5 className="text-base sm:text-lg font-bold text-gold mb-4 border-b border-gold/30 pb-2">
                  فروعنا
                </h5>
                <div className="flex flex-col gap-3">
                  {branches.slice(0, 3).map((branch) => (
                    <div key={branch.id} className="flex items-start gap-2.5">
                      <MapPin className="h-4 w-4 text-gold flex-shrink-0 mt-0.5" />
                      <div className="flex flex-col flex-1">
                        <h6 className="text-sm font-semibold text-primary-foreground mb-1">
                          {branch.city}
                        </h6>
                        <p className="text-xs text-primary-foreground/60 leading-relaxed mb-1">
                          {branch.address}
                        </p>
                        {branch.map_url && (
                          <a
                            href={branch.map_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-gold hover:text-gold-light flex items-center gap-1 w-fit mt-1"
                          >
                            <ExternalLink className="h-3 w-3" />
                            عرض على الخريطة
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Divider with Wavy Pattern */}
          <div className="relative my-6 sm:my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-primary-foreground/20"></div>
            </div>
            <div className="relative flex justify-center">
              <div className="bg-navy-dark px-4">
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className="w-1.5 h-1.5 rounded-full bg-gold/50"
                      style={{ animationDelay: `${i * 0.1}s` }}
                    ></div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Copyright */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-center">
            <p className="text-xs sm:text-sm text-primary-foreground/60">
              © {new Date().getFullYear()} {siteSettings.site_title || "اللمسات الذهبية للأقمشة"}. جميع الحقوق محفوظة.
            </p>
            <a
              href="https://washq.pages.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs sm:text-sm text-primary-foreground/60 hover:text-gold transition-colors duration-300 font-semibold flex items-center gap-1"
            >
              <span>Washq</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

