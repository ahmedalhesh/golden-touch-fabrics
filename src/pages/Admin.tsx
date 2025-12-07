import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  Image,
  MapPin,
  Phone,
  LogOut,
  Plus,
  Trash2,
  Edit,
  Save,
  X,
  Upload,
} from "lucide-react";
import logo from "@/assets/logo.png";

interface Banner {
  id: string;
  image_url: string;
  title: string | null;
  display_order: number;
  is_active: boolean;
}

interface Branch {
  id: string;
  city: string;
  address: string;
  display_order: number;
  is_active: boolean;
}

interface PhoneNumber {
  id: string;
  phone_number: string;
  label: string | null;
  display_order: number;
  is_active: boolean;
}

const Admin = () => {
  const navigate = useNavigate();
  const { user, isAdmin, isLoading, signOut } = useAuth();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [phoneNumbers, setPhoneNumbers] = useState<PhoneNumber[]>([]);
  const [editingBranch, setEditingBranch] = useState<string | null>(null);
  const [editingPhone, setEditingPhone] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      navigate("/auth");
    }
  }, [user, isLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    const [bannersRes, branchesRes, phonesRes] = await Promise.all([
      supabase.from("banners").select("*").order("display_order"),
      supabase.from("branches").select("*").order("display_order"),
      supabase.from("phone_numbers").select("*").order("display_order"),
    ]);

    if (bannersRes.data) setBanners(bannersRes.data);
    if (branchesRes.data) setBranches(branchesRes.data);
    if (phonesRes.data) setPhoneNumbers(phonesRes.data);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("banners")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("banners")
        .getPublicUrl(fileName);

      const { error: insertError } = await supabase.from("banners").insert({
        image_url: urlData.publicUrl,
        display_order: banners.length,
      });

      if (insertError) throw insertError;

      toast.success("تم رفع البنر بنجاح");
      fetchData();
    } catch (error) {
      toast.error("فشل رفع البنر");
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const deleteBanner = async (id: string) => {
    const { error } = await supabase.from("banners").delete().eq("id", id);
    if (error) {
      toast.error("فشل حذف البنر");
    } else {
      toast.success("تم حذف البنر");
      fetchData();
    }
  };

  const updateBranch = async (branch: Branch) => {
    const { error } = await supabase
      .from("branches")
      .update({ city: branch.city, address: branch.address })
      .eq("id", branch.id);

    if (error) {
      toast.error("فشل تحديث الفرع");
    } else {
      toast.success("تم تحديث الفرع");
      setEditingBranch(null);
      fetchData();
    }
  };

  const addBranch = async () => {
    const { error } = await supabase.from("branches").insert({
      city: "مدينة جديدة",
      address: "العنوان",
      display_order: branches.length,
    });

    if (error) {
      toast.error("فشل إضافة الفرع");
    } else {
      toast.success("تم إضافة الفرع");
      fetchData();
    }
  };

  const deleteBranch = async (id: string) => {
    const { error } = await supabase.from("branches").delete().eq("id", id);
    if (error) {
      toast.error("فشل حذف الفرع");
    } else {
      toast.success("تم حذف الفرع");
      fetchData();
    }
  };

  const updatePhone = async (phone: PhoneNumber) => {
    const { error } = await supabase
      .from("phone_numbers")
      .update({ phone_number: phone.phone_number, label: phone.label })
      .eq("id", phone.id);

    if (error) {
      toast.error("فشل تحديث رقم الهاتف");
    } else {
      toast.success("تم تحديث رقم الهاتف");
      setEditingPhone(null);
      fetchData();
    }
  };

  const addPhone = async () => {
    const { error } = await supabase.from("phone_numbers").insert({
      phone_number: "0000000000",
      display_order: phoneNumbers.length,
    });

    if (error) {
      toast.error("فشل إضافة رقم الهاتف");
    } else {
      toast.success("تم إضافة رقم الهاتف");
      fetchData();
    }
  };

  const deletePhone = async (id: string) => {
    const { error } = await supabase
      .from("phone_numbers")
      .delete()
      .eq("id", id);
    if (error) {
      toast.error("فشل حذف رقم الهاتف");
    } else {
      toast.success("تم حذف رقم الهاتف");
      fetchData();
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!isAdmin && user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
        <img src={logo} alt="Logo" className="h-24 mb-6" />
        <h1 className="text-2xl font-bold text-primary mb-4">غير مصرح</h1>
        <p className="text-muted-foreground mb-6 text-center">
          ليس لديك صلاحيات للوصول إلى لوحة التحكم.
          <br />
          تواصل مع المسؤول لإضافتك كمدير.
        </p>
        <Button onClick={handleSignOut} variant="outline">
          <LogOut className="ml-2 h-4 w-4" />
          تسجيل الخروج
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted">
      {/* Header */}
      <header className="bg-primary shadow-navy sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src={logo} alt="Logo" className="h-12" />
            <h1 className="text-xl font-bold text-primary-foreground">
              لوحة التحكم
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-primary-foreground/70 text-sm hidden md:block">
              {user?.email}
            </span>
            <Button
              onClick={handleSignOut}
              variant="ghost"
              size="sm"
              className="text-primary-foreground hover:bg-primary-foreground/10"
            >
              <LogOut className="ml-2 h-4 w-4" />
              خروج
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="banners" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="banners" className="gap-2">
              <Image className="h-4 w-4" />
              البنرات
            </TabsTrigger>
            <TabsTrigger value="branches" className="gap-2">
              <MapPin className="h-4 w-4" />
              الفروع
            </TabsTrigger>
            <TabsTrigger value="phones" className="gap-2">
              <Phone className="h-4 w-4" />
              الهواتف
            </TabsTrigger>
          </TabsList>

          {/* Banners Tab */}
          <TabsContent value="banners">
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-primary">
                  إدارة البنرات
                </h2>
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleBannerUpload}
                    className="hidden"
                    disabled={uploading}
                  />
                  <Button disabled={uploading} asChild>
                    <span>
                      <Upload className="ml-2 h-4 w-4" />
                      {uploading ? "جاري الرفع..." : "رفع بنر جديد"}
                    </span>
                  </Button>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {banners.map((banner) => (
                  <div
                    key={banner.id}
                    className="relative group rounded-lg overflow-hidden border border-border"
                  >
                    <img
                      src={banner.image_url}
                      alt={banner.title || "Banner"}
                      className="w-full h-40 object-cover"
                    />
                    <button
                      onClick={() => deleteBanner(banner.id)}
                      className="absolute top-2 left-2 p-2 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              {banners.length === 0 && (
                <p className="text-center text-muted-foreground py-8">
                  لا توجد بنرات. قم برفع بنر جديد.
                </p>
              )}
            </div>
          </TabsContent>

          {/* Branches Tab */}
          <TabsContent value="branches">
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-primary">إدارة الفروع</h2>
                <Button onClick={addBranch}>
                  <Plus className="ml-2 h-4 w-4" />
                  إضافة فرع
                </Button>
              </div>

              <div className="space-y-4">
                {branches.map((branch) => (
                  <div
                    key={branch.id}
                    className="p-4 border border-border rounded-lg"
                  >
                    {editingBranch === branch.id ? (
                      <div className="space-y-4">
                        <div>
                          <Label>المدينة</Label>
                          <Input
                            value={branch.city}
                            onChange={(e) =>
                              setBranches((prev) =>
                                prev.map((b) =>
                                  b.id === branch.id
                                    ? { ...b, city: e.target.value }
                                    : b
                                )
                              )
                            }
                          />
                        </div>
                        <div>
                          <Label>العنوان</Label>
                          <Input
                            value={branch.address}
                            onChange={(e) =>
                              setBranches((prev) =>
                                prev.map((b) =>
                                  b.id === branch.id
                                    ? { ...b, address: e.target.value }
                                    : b
                                )
                              )
                            }
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => updateBranch(branch)}
                          >
                            <Save className="ml-2 h-4 w-4" />
                            حفظ
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditingBranch(null);
                              fetchData();
                            }}
                          >
                            <X className="ml-2 h-4 w-4" />
                            إلغاء
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-bold text-primary">
                            فرع {branch.city}
                          </h3>
                          <p className="text-muted-foreground text-sm">
                            {branch.address}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setEditingBranch(branch.id)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => deleteBranch(branch.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Phones Tab */}
          <TabsContent value="phones">
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-primary">
                  إدارة أرقام الهاتف
                </h2>
                <Button onClick={addPhone}>
                  <Plus className="ml-2 h-4 w-4" />
                  إضافة رقم
                </Button>
              </div>

              <div className="space-y-4">
                {phoneNumbers.map((phone) => (
                  <div
                    key={phone.id}
                    className="p-4 border border-border rounded-lg"
                  >
                    {editingPhone === phone.id ? (
                      <div className="space-y-4">
                        <div>
                          <Label>رقم الهاتف</Label>
                          <Input
                            value={phone.phone_number}
                            onChange={(e) =>
                              setPhoneNumbers((prev) =>
                                prev.map((p) =>
                                  p.id === phone.id
                                    ? { ...p, phone_number: e.target.value }
                                    : p
                                )
                              )
                            }
                            dir="ltr"
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => updatePhone(phone)}>
                            <Save className="ml-2 h-4 w-4" />
                            حفظ
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditingPhone(null);
                              fetchData();
                            }}
                          >
                            <X className="ml-2 h-4 w-4" />
                            إلغاء
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <span className="font-medium" dir="ltr">
                          {phone.phone_number}
                        </span>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setEditingPhone(phone.id)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => deletePhone(phone.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Admin;
