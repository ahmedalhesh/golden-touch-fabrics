import { useEffect, useState } from "react";
import { MapPin, Phone, Sparkles, Settings } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { BannerCarousel } from "@/components/BannerCarousel";
import logo from "@/assets/logo.png";
import heroFabric from "@/assets/hero-fabric.jpg";

interface Branch {
  id: string;
  city: string;
  address: string;
}

interface PhoneNumber {
  id: string;
  phone_number: string;
}

const Index = () => {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [phoneNumbers, setPhoneNumbers] = useState<PhoneNumber[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const [branchesRes, phonesRes] = await Promise.all([
        supabase
          .from("branches")
          .select("*")
          .eq("is_active", true)
          .order("display_order"),
        supabase
          .from("phone_numbers")
          .select("*")
          .eq("is_active", true)
          .order("display_order"),
      ]);

      if (branchesRes.data) setBranches(branchesRes.data);
      if (phonesRes.data) setPhoneNumbers(phonesRes.data);
    };

    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary py-4 shadow-navy sticky top-0 z-50">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <img
            src={logo}
            alt="اللمسات الذهبية للأقمشة"
            className="h-16 w-auto"
          />
          <nav className="hidden md:flex items-center gap-8">
            <a
              href="#about"
              className="text-primary-foreground hover:text-gold transition-colors font-medium"
            >
              من نحن
            </a>
            <a
              href="#branches"
              className="text-primary-foreground hover:text-gold transition-colors font-medium"
            >
              فروعنا
            </a>
            <a
              href="#contact"
              className="text-primary-foreground hover:text-gold transition-colors font-medium"
            >
              اتصل بنا
            </a>
          </nav>
          <a
            href="/auth"
            className="p-2 rounded-full text-primary-foreground/60 hover:text-gold hover:bg-primary-foreground/10 transition-colors"
            title="لوحة التحكم"
          >
            <Settings className="h-5 w-5" />
          </a>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative h-[80vh] min-h-[500px] flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroFabric})` }}
        />
        <div className="absolute inset-0 bg-primary/70" />
        <div className="relative z-10 text-center px-4 animate-fade-in">
          <img
            src={logo}
            alt="اللمسات الذهبية للأقمشة"
            className="h-40 md:h-56 w-auto mx-auto mb-8 animate-float drop-shadow-2xl"
          />
          <h1 className="text-4xl md:text-6xl font-bold text-primary-foreground mb-4">
            اللمسات الذهبية للأقمشة
          </h1>
          <p className="text-xl md:text-2xl text-gold font-medium">
            أناقة الأقمشة بين يديك
          </p>
          <div className="mt-8 flex items-center justify-center gap-2 text-primary-foreground/80">
            <Sparkles className="h-5 w-5 text-gold" />
            <span>جودة عالية • تصاميم فريدة • خدمة متميزة</span>
            <Sparkles className="h-5 w-5 text-gold" />
          </div>
        </div>
      </section>

      {/* Banners Section */}
      <section className="py-12 bg-muted">
        <div className="container mx-auto px-4">
          <BannerCarousel />
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-primary mb-6">
              من نحن
            </h2>
            <div className="w-24 h-1 gradient-gold mx-auto mb-8 rounded-full" />
            <p className="text-lg text-muted-foreground leading-relaxed">
              شركة اللمسات الذهبية للأقمشة هي واحدة من أبرز الشركات الرائدة في
              مجال تجارة الأقمشة في ليبيا. نقدم لعملائنا الكرام أفخر أنواع
              الأقمشة بجودة عالية وأسعار منافسة. نفتخر بخبرتنا الطويلة في هذا
              المجال وحرصنا الدائم على تلبية احتياجات عملائنا بأفضل المنتجات.
            </p>
          </div>
        </div>
      </section>

      {/* Branches Section */}
      <section id="branches" className="py-20 bg-muted">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-primary mb-6">
              فروعنا
            </h2>
            <div className="w-24 h-1 gradient-gold mx-auto rounded-full" />
          </div>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {branches.map((branch, index) => (
              <div
                key={branch.id}
                className="bg-card rounded-xl p-8 shadow-navy border border-border hover:border-gold transition-all duration-300 group"
                style={{ animationDelay: `${index * 0.2}s` }}
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-full gradient-gold shadow-gold">
                    <MapPin className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-primary mb-2 group-hover:text-navy-light transition-colors">
                      فرع {branch.city}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {branch.address}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 gradient-navy">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-6">
              اتصل بنا
            </h2>
            <div className="w-24 h-1 gradient-gold mx-auto rounded-full" />
          </div>
          <div className="flex flex-wrap justify-center gap-6 max-w-3xl mx-auto">
            {phoneNumbers.map((phone, index) => (
              <a
                key={phone.id}
                href={`tel:${phone.phone_number}`}
                className="flex items-center gap-3 bg-primary-foreground/10 hover:bg-primary-foreground/20 border border-gold/30 hover:border-gold rounded-full px-6 py-4 transition-all duration-300 group"
              >
                <div className="p-2 rounded-full gradient-gold">
                  <Phone className="h-5 w-5 text-primary" />
                </div>
                <span
                  className="text-lg font-medium text-primary-foreground group-hover:text-gold transition-colors"
                  dir="ltr"
                >
                  {phone.phone_number}
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-navy-dark py-8">
        <div className="container mx-auto px-4 text-center">
          <img
            src={logo}
            alt="اللمسات الذهبية للأقمشة"
            className="h-20 w-auto mx-auto mb-4"
          />
          <p className="text-primary-foreground/70 text-sm">
            © {new Date().getFullYear()} اللمسات الذهبية للأقمشة - جميع الحقوق
            محفوظة
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
