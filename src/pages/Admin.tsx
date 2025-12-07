import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { bannersApi, branchesApi, phoneNumbersApi, usersApi, aboutSectionsApi, siteSettingsApi, galleryImagesApi, inquiriesApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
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
  LayoutDashboard,
  Users,
  Shield,
  User,
  Settings,
  FileText,
  Globe,
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  Linkedin,
  MessageCircle,
  Send,
  Share2,
  Music,
  Video,
  Mail,
  Info,
  Building2,
  Link2,
  Images,
  Folder,
  Grid3x3,
  List,
  MessageSquare,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
} from "lucide-react";
import logo from "@/assets/logo.png";

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface Banner {
  id: string;
  image_url: string;
  title: string | null;
  description: string | null;
  link_url: string | null;
  display_order: number;
  is_active: boolean;
}

interface Branch {
  id: string;
  city: string;
  address: string;
  map_url?: string | null;
  map_image_url?: string | null;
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

interface UserData {
  id: string;
  email: string;
  role: string;
  created_at: string;
}

const Admin = () => {
  const navigate = useNavigate();
  const { user, isAdmin, isLoading, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<"banners" | "about" | "settings" | "users" | "gallery" | "inquiries">("banners");
  const [banners, setBanners] = useState<Banner[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [phoneNumbers, setPhoneNumbers] = useState<PhoneNumber[]>([]);
  const [users, setUsers] = useState<UserData[]>([]);
  const [aboutSections, setAboutSections] = useState<any[]>([]);
  const [siteSettings, setSiteSettings] = useState<any>({});
  const [galleryImages, setGalleryImages] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [selectedInquiryStatus, setSelectedInquiryStatus] = useState<string>("all");
  const [editingInquiry, setEditingInquiry] = useState<string | null>(null);
  const [editingBanner, setEditingBanner] = useState<string | null>(null);
  const [editingBranch, setEditingBranch] = useState<string | null>(null);
  const [editingPhone, setEditingPhone] = useState<string | null>(null);
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [editingAbout, setEditingAbout] = useState<string | null>(null);
  const [editingImage, setEditingImage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  // Draft states for all sections
  const [bannerDrafts, setBannerDrafts] = useState<Record<string, Partial<Banner>>>({});
  const [imageDrafts, setImageDrafts] = useState<Record<string, any>>({});
  const [branchDrafts, setBranchDrafts] = useState<Record<string, Partial<Branch>>>({});
  const [phoneDrafts, setPhoneDrafts] = useState<Record<string, Partial<PhoneNumber>>>({});
  const [userDrafts, setUserDrafts] = useState<Record<string, Partial<UserData>>>({});
  const [aboutDrafts, setAboutDrafts] = useState<Record<string, any>>({});
  const [siteSettingsDraft, setSiteSettingsDraft] = useState<any>(null);
  const [inquiryDrafts, setInquiryDrafts] = useState<Record<string, any>>({});
  const [showAddUser, setShowAddUser] = useState(false);
  const [showAddAbout, setShowAddAbout] = useState(false);
  const [showAddImage, setShowAddImage] = useState(false);
  const [newUser, setNewUser] = useState({ email: "", password: "", role: "user" });
  const [newAbout, setNewAbout] = useState({ title: "", content: "", image: null as File | null });
  const [newImage, setNewImage] = useState({ title: "", description: "", image: null as File | null });
  const [newBanner, setNewBanner] = useState({ title: "", description: "", link_url: "", image: null as File | null });
  const [showAddBanner, setShowAddBanner] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
      navigate("/auth");
      }
    }
  }, [user, isLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchData();
      if (activeTab === "users") {
        fetchUsers();
      }
      if (activeTab === "about") {
        fetchAboutSections();
      }
      if (activeTab === "settings") {
        fetchSiteSettings();
      }
      if (activeTab === "gallery") {
        fetchGalleryData();
      }
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      if (activeTab === "users") {
        fetchUsers();
      }
      if (activeTab === "about") {
        fetchAboutSections();
      }
      if (activeTab === "settings") {
        fetchSiteSettings();
      }
      if (activeTab === "gallery") {
        fetchGalleryData();
      }
      if (activeTab === "inquiries") {
        fetchInquiries();
      }
    }
  }, [activeTab, user]);

  const fetchData = async () => {
    try {
      const [bannersData, branchesData, phonesData] = await Promise.all([
        bannersApi.getAll(),
        branchesApi.getAll(),
        phoneNumbersApi.getAll(),
      ]);

      setBanners(bannersData);
      setBranches(branchesData);
      setPhoneNumbers(phonesData);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("فشل تحميل البيانات");
    }
  };

  const fetchUsers = async () => {
    try {
      const usersData = await usersApi.getAll();
      setUsers(usersData);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("فشل تحميل المستخدمين");
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const handleBannerUpload = async () => {
    if (!newBanner.image) {
      toast.error("الصورة مطلوبة");
      return;
    }

    setUploading(true);
    try {
      await bannersApi.create(
        newBanner.image,
        newBanner.title || undefined,
        newBanner.description || undefined,
        newBanner.link_url || undefined
      );
      toast.success("تم رفع البنر بنجاح");
      setNewBanner({ title: "", description: "", link_url: "", image: null });
      setShowAddBanner(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "فشل رفع البنر");
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const updateBanner = async (bannerId: string) => {
    const draft = bannerDrafts[bannerId];
    if (!draft) return;
    
    try {
      const banner = banners.find(b => b.id === bannerId);
      if (!banner) return;
      
      const updatedBanner = { ...banner, ...draft };
      await bannersApi.update(updatedBanner.id, updatedBanner.title || undefined, updatedBanner.description || undefined, updatedBanner.link_url || undefined);
      toast.success("تم حفظ البنر بنجاح");
      setEditingBanner(null);
      // Remove draft after save
      setBannerDrafts(prev => {
        const newDrafts = { ...prev };
        delete newDrafts[bannerId];
        return newDrafts;
      });
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "فشل حفظ البنر");
    }
  };

  const deleteBanner = async (id: string) => {
    if (!window.confirm("هل أنت متأكد من حذف هذا البنر؟")) {
      return;
    }
    try {
      await bannersApi.delete(id);
      toast.success("تم حذف البنر");
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "فشل حذف البنر");
    }
  };

  const updateBranch = async (branchId: string) => {
    const draft = branchDrafts[branchId];
    if (!draft) return;
    
    try {
      const branch = branches.find(b => b.id === branchId);
      if (!branch) return;
      
      const updatedBranch = { ...branch, ...draft };
      await branchesApi.update(updatedBranch.id, updatedBranch.city, updatedBranch.address, updatedBranch.map_url || undefined);
      toast.success("تم حفظ الفرع بنجاح");
      setEditingBranch(null);
      // Remove draft after save
      setBranchDrafts(prev => {
        const newDrafts = { ...prev };
        delete newDrafts[branchId];
        return newDrafts;
      });
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "فشل حفظ الفرع");
    }
  };

  const addBranch = async () => {
    try {
      await branchesApi.create("مدينة جديدة", "العنوان");
      toast.success("تم إضافة الفرع");
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "فشل إضافة الفرع");
    }
  };

  const deleteBranch = async (id: string) => {
    if (!window.confirm("هل أنت متأكد من حذف هذا الفرع؟")) {
      return;
    }
    try {
      await branchesApi.delete(id);
      toast.success("تم حذف الفرع");
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "فشل حذف الفرع");
    }
  };

  const updatePhone = async (phoneId: string) => {
    const draft = phoneDrafts[phoneId];
    if (!draft) return;
    
    try {
      const phone = phoneNumbers.find(p => p.id === phoneId);
      if (!phone) return;
      
      const updatedPhone = { ...phone, ...draft };
      await phoneNumbersApi.update(updatedPhone.id, updatedPhone.phone_number, updatedPhone.label || undefined);
      toast.success("تم حفظ رقم الهاتف بنجاح");
      setEditingPhone(null);
      // Remove draft after save
      setPhoneDrafts(prev => {
        const newDrafts = { ...prev };
        delete newDrafts[phoneId];
        return newDrafts;
      });
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "فشل حفظ رقم الهاتف");
    }
  };

  const addPhone = async () => {
    try {
      await phoneNumbersApi.create("0000000000");
      toast.success("تم إضافة رقم الهاتف");
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "فشل إضافة رقم الهاتف");
    }
  };

  const deletePhone = async (id: string) => {
    if (!window.confirm("هل أنت متأكد من حذف رقم الهاتف هذا؟")) {
      return;
    }
    try {
      await phoneNumbersApi.delete(id);
      toast.success("تم حذف رقم الهاتف");
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "فشل حذف رقم الهاتف");
    }
  };

  const addUser = async () => {
    try {
      if (!newUser.email || !newUser.password) {
        toast.error("البريد الإلكتروني وكلمة المرور مطلوبان");
        return;
      }
      await usersApi.create(newUser.email, newUser.password, newUser.role);
      toast.success("تم إضافة المستخدم");
      setNewUser({ email: "", password: "", role: "user" });
      setShowAddUser(false);
      fetchUsers();
    } catch (error: any) {
      toast.error(error.message || "فشل إضافة المستخدم");
    }
  };

  const updateUser = async (userId: string) => {
    const draft = userDrafts[userId];
    if (!draft) return;
    
    try {
      const userData = users.find(u => u.id === userId);
      if (!userData) return;
      
      const updatedUser = { ...userData, ...draft };
      await usersApi.update(updatedUser.id, updatedUser.email, undefined, updatedUser.role);
      toast.success("تم حفظ المستخدم بنجاح");
      setEditingUser(null);
      // Remove draft after save
      setUserDrafts(prev => {
        const newDrafts = { ...prev };
        delete newDrafts[userId];
        return newDrafts;
      });
      fetchUsers();
    } catch (error: any) {
      toast.error(error.message || "فشل حفظ المستخدم");
    }
  };

  const deleteUser = async (id: string) => {
    if (id === user?.id) {
      toast.error("لا يمكنك حذف حسابك الخاص");
      return;
    }
    if (!window.confirm("هل أنت متأكد من حذف هذا المستخدم؟")) {
      return;
    }
    try {
      await usersApi.delete(id);
      toast.success("تم حذف المستخدم");
      fetchUsers();
    } catch (error: any) {
      toast.error(error.message || "فشل حذف المستخدم");
    }
  };

  const fetchAboutSections = async () => {
    try {
      const data = await aboutSectionsApi.getAll();
      setAboutSections(data);
    } catch (error) {
      console.error("Error fetching about sections:", error);
      toast.error("فشل تحميل فقرات من نحن");
    }
  };

  const addAboutSection = async () => {
    try {
      if (!newAbout.content) {
        toast.error("المحتوى مطلوب");
        return;
      }
      await aboutSectionsApi.create(newAbout.title, newAbout.content, newAbout.image || undefined);
      toast.success("تم إضافة الفقرة");
      setNewAbout({ title: "", content: "", image: null });
      setShowAddAbout(false);
      fetchAboutSections();
    } catch (error: any) {
      toast.error(error.message || "فشل إضافة الفقرة");
    }
  };

  const updateAboutSection = async (sectionId: string) => {
    const draft = aboutDrafts[sectionId];
    if (!draft) return;
    
    try {
      const section = aboutSections.find(s => s.id === sectionId);
      if (!section) return;
      
      const updatedSection = { ...section, ...draft };
      await aboutSectionsApi.update(updatedSection.id, updatedSection.title, updatedSection.content, updatedSection.is_active, updatedSection.newImage);
      toast.success("تم حفظ الفقرة بنجاح");
      setEditingAbout(null);
      // Remove draft after save
      setAboutDrafts(prev => {
        const newDrafts = { ...prev };
        delete newDrafts[sectionId];
        return newDrafts;
      });
      fetchAboutSections();
    } catch (error: any) {
      toast.error(error.message || "فشل حفظ الفقرة");
    }
  };

  const deleteAboutSection = async (id: string) => {
    if (!window.confirm("هل أنت متأكد من حذف هذه الفقرة؟")) {
      return;
    }
    try {
      await aboutSectionsApi.delete(id);
      toast.success("تم حذف الفقرة");
      fetchAboutSections();
    } catch (error: any) {
      toast.error(error.message || "فشل حذف الفقرة");
    }
  };

  const fetchSiteSettings = async () => {
    try {
      const data = await siteSettingsApi.getAll();
      setSiteSettings(data);
      // Initialize draft with current settings
      setSiteSettingsDraft(data);
    } catch (error) {
      console.error("Error fetching site settings:", error);
      toast.error("فشل تحميل الإعدادات");
    }
  };

  const updateSiteSettings = async () => {
    if (!siteSettingsDraft) return;
    
    try {
      await siteSettingsApi.update(siteSettingsDraft);
      toast.success("تم حفظ الإعدادات بنجاح");
      setSiteSettingsDraft(null);
      fetchSiteSettings();
    } catch (error: any) {
      toast.error(error.message || "فشل حفظ الإعدادات");
    }
  };

  const fetchGalleryData = async () => {
    try {
      const imagesData = await galleryImagesApi.getAll(false);
      setGalleryImages(imagesData);
    } catch (error) {
      console.error("Error fetching gallery data:", error);
      toast.error("فشل تحميل معرض الصور");
    }
  };

  const addImage = async () => {
    try {
      if (!newImage.image) {
        toast.error("الصورة مطلوبة");
        return;
      }
      await galleryImagesApi.create(
        newImage.title,
        newImage.description,
        newImage.image
      );
      toast.success("تم إضافة الصورة");
      setNewImage({ title: "", description: "", image: null });
      setShowAddImage(false);
      fetchGalleryData();
    } catch (error: any) {
      toast.error(error.message || "فشل إضافة الصورة");
    }
  };

  const updateImage = async (imageId: string) => {
    const draft = imageDrafts[imageId];
    if (!draft) return;
    
    try {
      const image = galleryImages.find(img => img.id === imageId);
      if (!image) return;
      
      const updatedImage = { ...image, ...draft };
      await galleryImagesApi.update(
        updatedImage.id,
        updatedImage.title || "",
        updatedImage.description || "",
        updatedImage.is_active,
        updatedImage.newImage
      );
      toast.success("تم حفظ الصورة بنجاح");
      setEditingImage(null);
      // Remove draft after save
      setImageDrafts(prev => {
        const newDrafts = { ...prev };
        delete newDrafts[imageId];
        return newDrafts;
      });
      fetchGalleryData();
    } catch (error: any) {
      toast.error(error.message || "فشل حفظ الصورة");
    }
  };

  const deleteImage = async (id: string) => {
    if (!window.confirm("هل أنت متأكد من حذف هذه الصورة؟")) {
      return;
    }
    try {
      await galleryImagesApi.delete(id);
      toast.success("تم حذف الصورة");
      fetchGalleryData();
    } catch (error: any) {
      toast.error(error.message || "فشل حذف الصورة");
    }
  };

  const fetchInquiries = async () => {
    try {
      const status = selectedInquiryStatus === "all" ? undefined : selectedInquiryStatus;
      const data = await inquiriesApi.getAll(status);
      setInquiries(data);
    } catch (error) {
      console.error("Error fetching inquiries:", error);
      toast.error("فشل تحميل الطلبات");
    }
  };

  const updateInquiry = async (inquiryId: string) => {
    const draft = inquiryDrafts[inquiryId];
    if (!draft) return;
    
    try {
      const inquiry = inquiries.find(i => i.id === inquiryId);
      if (!inquiry) return;
      
      const updatedInquiry = { ...inquiry, ...draft };
      await inquiriesApi.update(updatedInquiry.id, updatedInquiry.status, updatedInquiry.notes);
      toast.success("تم حفظ الطلب بنجاح");
      setEditingInquiry(null);
      // Remove draft after save
      setInquiryDrafts(prev => {
        const newDrafts = { ...prev };
        delete newDrafts[inquiryId];
        return newDrafts;
      });
      fetchInquiries();
    } catch (error: any) {
      toast.error(error.message || "فشل حفظ الطلب");
    }
  };

  const deleteInquiry = async (id: string) => {
    if (!window.confirm("هل أنت متأكد من حذف هذا الطلب؟")) {
      return;
    }
    try {
      await inquiriesApi.delete(id);
      toast.success("تم حذف الطلب");
      fetchInquiries();
    } catch (error: any) {
      toast.error(error.message || "فشل حذف الطلب");
    }
  };

  // Check if there are unsaved changes in current tab
  const hasUnsavedChanges = () => {
    switch (activeTab) {
      case "banners":
        return Object.keys(bannerDrafts).length > 0;
      case "gallery":
        return Object.keys(imageDrafts).length > 0;
      case "settings":
        return siteSettingsDraft !== null || 
               Object.keys(branchDrafts).length > 0 || 
               Object.keys(phoneDrafts).length > 0;
      case "about":
        return Object.keys(aboutDrafts).length > 0;
      case "users":
        return Object.keys(userDrafts).length > 0;
      case "inquiries":
        return Object.keys(inquiryDrafts).length > 0;
      default:
        return false;
    }
  };

  // Save all changes in current tab
  const saveAllChanges = async () => {
    try {
      switch (activeTab) {
        case "banners":
          for (const bannerId of Object.keys(bannerDrafts)) {
            await updateBanner(bannerId);
          }
          break;
        case "gallery":
          for (const imageId of Object.keys(imageDrafts)) {
            await updateImage(imageId);
          }
          break;
        case "settings":
          if (siteSettingsDraft) {
            await updateSiteSettings();
          }
          for (const branchId of Object.keys(branchDrafts)) {
            await updateBranch(branchId);
          }
          for (const phoneId of Object.keys(phoneDrafts)) {
            await updatePhone(phoneId);
          }
          break;
        case "about":
          for (const sectionId of Object.keys(aboutDrafts)) {
            await updateAboutSection(sectionId);
          }
          break;
        case "users":
          for (const userId of Object.keys(userDrafts)) {
            await updateUser(userId);
          }
          break;
        case "inquiries":
          for (const inquiryId of Object.keys(inquiryDrafts)) {
            await updateInquiry(inquiryId);
          }
          break;
      }
      toast.success("تم حفظ جميع التغييرات بنجاح");
    } catch (error: any) {
      toast.error(error.message || "فشل حفظ بعض التغييرات");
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

  const menuItems = [
    {
      title: "البنرات",
      icon: Image,
      value: "banners" as const,
    },
    {
      title: "من نحن",
      icon: FileText,
      value: "about" as const,
    },
    {
      title: "إعدادات الموقع",
      icon: Globe,
      value: "settings" as const,
    },
    {
      title: "معرض الصور",
      icon: Images,
      value: "gallery" as const,
    },
    {
      title: "المستخدمون",
      icon: Users,
      value: "users" as const,
    },
    {
      title: "الطلبات والاستفسارات",
      icon: MessageSquare,
      value: "inquiries" as const,
    },
  ];

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <Sidebar side="right" variant="inset" className="border-l">
          <SidebarHeader className="border-b">
            <div className="flex items-center gap-2 p-2">
              <img src={logo} alt="Logo" className="h-8" />
              <div className="flex flex-col">
                <span className="font-bold text-sm">لوحة التحكم</span>
                <span className="text-xs text-muted-foreground">{user?.email}</span>
          </div>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>القائمة</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {menuItems.map((item) => (
                    <SidebarMenuItem key={item.value}>
                      <SidebarMenuButton
                        onClick={() => setActiveTab(item.value)}
                        isActive={activeTab === item.value}
                        className="w-full justify-start"
                      >
                        <item.icon className="ml-2 h-4 w-4" />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="border-t">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
              onClick={handleSignOut}
                  className="w-full justify-start text-destructive hover:text-destructive"
            >
              <LogOut className="ml-2 h-4 w-4" />
                  <span>تسجيل الخروج</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <main className="flex-1 flex flex-col">
          <header className="bg-primary shadow-navy sticky top-0 z-50 border-b">
            <div className="flex h-14 sm:h-16 items-center gap-2 sm:gap-4 px-3 sm:px-4">
              <SidebarTrigger />
              <div className="flex-1">
                <h1 className="text-base sm:text-lg md:text-xl font-bold text-primary-foreground">
                  {menuItems.find((item) => item.value === activeTab)?.title || "لوحة التحكم"}
            </h1>
          </div>
              {hasUnsavedChanges() && (
            <Button
                  onClick={saveAllChanges}
                  className="bg-green-600 hover:bg-green-700 text-white shadow-sm"
              size="sm"
            >
                  <Save className="ml-2 h-4 w-4" />
                  حفظ جميع التغييرات
            </Button>
              )}
        </div>
      </header>
          <div className="flex-1 overflow-auto p-4 sm:p-6">
          {/* Banners Tab */}
            {activeTab === "banners" && (
              <div className="space-y-6" dir="rtl">
                <div className="bg-card rounded-xl p-4 sm:p-6 shadow-sm border border-border">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                        <Image className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <h2 className="text-lg sm:text-xl font-bold text-primary">
                  إدارة البنرات
                </h2>
                        <p className="text-xs sm:text-sm text-muted-foreground hidden sm:block">
                          إدارة بنرات الصفحة الرئيسية
                        </p>
                      </div>
                    </div>
                    <Button 
                      onClick={() => setShowAddBanner(!showAddBanner)} 
                      className="w-full sm:w-auto shadow-sm"
                      variant={showAddBanner ? "outline" : "default"}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      {showAddBanner ? "إلغاء" : "إضافة بنر جديد"}
                    </Button>
              </div>

                  {showAddBanner && (
                    <div className="mt-6 p-4 border border-border rounded-lg bg-muted/30">
                      <h3 className="font-bold text-primary mb-4">إضافة بنر جديد</h3>
                      <div className="space-y-4">
                        <div>
                          <Label>الصورة *</Label>
                          <Input
                    type="file"
                    accept="image/*"
                            onChange={(e) => setNewBanner({ ...newBanner, image: e.target.files?.[0] || null })}
                            required
                          />
                        </div>
                        <div>
                          <Label>العنوان (اختياري)</Label>
                          <Input
                            value={newBanner.title}
                            onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })}
                            placeholder="عنوان البنر"
                          />
                        </div>
                        <div>
                          <Label>الوصف (اختياري)</Label>
                          <Textarea
                            value={newBanner.description}
                            onChange={(e) => setNewBanner({ ...newBanner, description: e.target.value })}
                            placeholder="وصف البنر"
                            className="min-h-[80px]"
                          />
                        </div>
                        <div>
                          <Label>رابط (اختياري)</Label>
                          <Input
                            value={newBanner.link_url}
                            onChange={(e) => setNewBanner({ ...newBanner, link_url: e.target.value })}
                            placeholder="https://example.com"
                            dir="ltr"
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            onClick={handleBannerUpload} 
                            disabled={!newBanner.image || uploading}
                            className="flex-1"
                          >
                            <Save className="ml-2 h-4 w-4" />
                            {uploading ? "جاري الرفع..." : "حفظ البنر"}
                  </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setShowAddBanner(false);
                              setNewBanner({ title: "", description: "", link_url: "", image: null });
                            }}
                            className="flex-1"
                          >
                            <X className="ml-2 h-4 w-4" />
                            إلغاء
                          </Button>
              </div>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {banners.map((banner) => (
                  <div
                    key={banner.id}
                        className="relative group rounded-xl overflow-hidden border border-border bg-card shadow-sm hover:shadow-md transition-all duration-300"
                  >
                        <div className="relative">
                    <img
                            src={`${API_URL}${banner.image_url}`}
                      alt={banner.title || "Banner"}
                            className="w-full h-48 sm:h-56 object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/800x400?text=Banner+Image';
                            }}
                    />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                          <div className="absolute top-2 left-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button
                              onClick={() => {
                                if (editingBanner === banner.id) {
                                  setEditingBanner(null);
                                  // Clear draft on cancel
                                  setBannerDrafts(prev => {
                                    const newDrafts = { ...prev };
                                    delete newDrafts[banner.id];
                                    return newDrafts;
                                  });
                                } else {
                                  setEditingBanner(banner.id);
                                  // Initialize draft with current values
                                  setBannerDrafts(prev => ({
                                    ...prev,
                                    [banner.id]: {
                                      title: banner.title,
                                      description: banner.description,
                                      link_url: banner.link_url
                                    }
                                  }));
                                }
                              }}
                              className="p-2 bg-primary/90 backdrop-blur-sm text-primary-foreground rounded-lg hover:bg-primary transition-colors"
                              title="تعديل"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                    <button
                      onClick={() => deleteBanner(banner.id)}
                              className="p-2 bg-destructive/90 backdrop-blur-sm text-destructive-foreground rounded-lg hover:bg-destructive transition-colors"
                              title="حذف"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                          </div>
                        </div>
                        
                        {editingBanner === banner.id ? (
                          <div className="p-4 space-y-4 bg-muted/50">
                            <div>
                              <Label className="text-sm font-semibold mb-2 block">العنوان</Label>
                              <Input
                                value={bannerDrafts[banner.id]?.title ?? banner.title ?? ""}
                                onChange={(e) =>
                                  setBannerDrafts(prev => ({
                                    ...prev,
                                    [banner.id]: {
                                      ...prev[banner.id],
                                      title: e.target.value
                                    }
                                  }))
                                }
                                placeholder="عنوان البنر"
                                className="text-sm"
                              />
                            </div>
                            <div>
                              <Label className="text-sm font-semibold mb-2 block">الوصف</Label>
                              <Textarea
                                value={bannerDrafts[banner.id]?.description ?? banner.description ?? ""}
                                onChange={(e) =>
                                  setBannerDrafts(prev => ({
                                    ...prev,
                                    [banner.id]: {
                                      ...prev[banner.id],
                                      description: e.target.value
                                    }
                                  }))
                                }
                                placeholder="وصف البنر"
                                className="text-sm min-h-[80px]"
                              />
                            </div>
                            <div>
                              <Label className="text-sm font-semibold mb-2 block">رابط (اختياري)</Label>
                              <Input
                                value={bannerDrafts[banner.id]?.link_url ?? banner.link_url ?? ""}
                                onChange={(e) =>
                                  setBannerDrafts(prev => ({
                                    ...prev,
                                    [banner.id]: {
                                      ...prev[banner.id],
                                      link_url: e.target.value
                                    }
                                  }))
                                }
                                placeholder="https://example.com"
                                dir="ltr"
                                className="text-sm"
                              />
                            </div>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => updateBanner(banner.id)}
                                className="flex-1"
                                disabled={!bannerDrafts[banner.id]}
                              >
                                <Save className="mr-2 h-4 w-4" />
                                حفظ
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setEditingBanner(null);
                                  // Clear draft on cancel
                                  setBannerDrafts(prev => {
                                    const newDrafts = { ...prev };
                                    delete newDrafts[banner.id];
                                    return newDrafts;
                                  });
                                  fetchData();
                                }}
                                className="flex-1"
                              >
                                <X className="mr-2 h-4 w-4" />
                                إلغاء
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="p-4">
                            {banner.title && (
                              <h3 className="font-bold text-base text-primary mb-1">{banner.title}</h3>
                            )}
                            {banner.description && (
                              <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{banner.description}</p>
                            )}
                            {banner.link_url && (
                              <a
                                href={banner.link_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs text-primary hover:underline flex items-center gap-1"
                                dir="ltr"
                              >
                                <Link2 className="h-3 w-3" />
                                {banner.link_url}
                              </a>
                            )}
                          </div>
                        )}
                  </div>
                ))}
              </div>

              {banners.length === 0 && (
                    <div className="text-center py-12 border border-dashed border-border rounded-lg">
                      <Image className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                      <p className="text-muted-foreground mb-2">لا توجد بنرات</p>
                      <p className="text-xs text-muted-foreground">قم برفع بنر جديد للبدء</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Page Info Tab (Branches & Phones) */}
            {/* About Sections Tab */}
            {activeTab === "about" && (
              <div className="space-y-6">
                {/* Preview Section */}
                {aboutSections.filter(s => s.is_active === 1).length > 0 && (
                  <div className="bg-gradient-to-br from-primary/5 to-background rounded-xl p-6 shadow-sm border border-border">
                    <h3 className="text-lg font-bold text-primary mb-4 flex items-center gap-2">
                      <Eye className="h-5 w-5" />
                      معاينة العرض في الصفحة الرئيسية
                    </h3>
                    <div className="bg-background rounded-lg p-4 border border-border/50">
                      <div className="max-w-3xl mx-auto">
                        <div className="text-center mb-6">
                          <h2 className="text-2xl font-bold text-primary mb-4">من نحن</h2>
                          <div className="w-24 h-1 bg-gradient-to-r from-gold to-gold/50 mx-auto rounded-full mb-4" />
                        </div>
                        <div className="space-y-6">
                          {aboutSections
                            .filter(s => s.is_active === 1)
                            .sort((a, b) => a.display_order - b.display_order)
                            .map((section) => (
                              <div
                                key={section.id}
                                className="bg-card/80 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-border/50 relative overflow-hidden"
                              >
                                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-gold/10 to-transparent rounded-bl-full"></div>
                                <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-primary/10 to-transparent rounded-tr-full"></div>
                                
                                {section.title && (
                                  <h3 className="text-xl font-bold text-primary mb-4 text-center relative z-10">
                                    {section.title}
                                  </h3>
                                )}
                                
                                {section.image_url && (
                                  <div className="mb-4 relative z-10">
                                    <img
                                      src={`${API_URL}${section.image_url}`}
                                      alt={section.title || "صورة"}
                                      className="w-full h-auto rounded-lg shadow-lg object-cover max-h-64"
                                      onError={(e) => {
                                        (e.target as HTMLImageElement).style.display = 'none';
                                      }}
                                    />
                                  </div>
                                )}
                                
                                <p className="text-sm text-muted-foreground leading-relaxed text-center relative z-10 whitespace-pre-line">
                                  {section.content}
                                </p>
                              </div>
                            ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-primary">إدارة محتوى "من نحن"</h2>
                    <Button onClick={() => setShowAddAbout(true)}>
                      <Plus className="ml-2 h-4 w-4" />
                      إضافة فقرة
                    </Button>
                  </div>

                  {/* Add About Section Form */}
                  {showAddAbout && (
                    <div className="mb-6 p-4 border border-border rounded-lg bg-muted">
                      <h3 className="font-bold text-primary mb-4">إضافة فقرة جديدة</h3>
                      <div className="space-y-4">
                        <div>
                          <Label>العنوان (اختياري)</Label>
                          <Input
                            value={newAbout.title}
                            onChange={(e) => setNewAbout({ ...newAbout, title: e.target.value })}
                            placeholder="عنوان الفقرة"
                          />
                        </div>
                        <div>
                          <Label>المحتوى</Label>
                          <Textarea
                            value={newAbout.content}
                            onChange={(e) => setNewAbout({ ...newAbout, content: e.target.value })}
                            placeholder="محتوى الفقرة..."
                            className="min-h-[120px]"
                            required
                          />
                        </div>
                        <div>
                          <Label>صورة (اختياري)</Label>
                          <Input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setNewAbout({ ...newAbout, image: e.target.files?.[0] || null })}
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" onClick={addAboutSection}>
                            <Save className="ml-2 h-4 w-4" />
                            حفظ
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setShowAddAbout(false);
                              setNewAbout({ title: "", content: "", image: null });
                            }}
                          >
                            <X className="ml-2 h-4 w-4" />
                            إلغاء
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="space-y-4">
                    {aboutSections.map((section) => (
                      <div
                        key={section.id}
                        className="p-4 border border-border rounded-lg"
                      >
                        {editingAbout === section.id ? (
                          <div className="space-y-4">
                            <div>
                              <Label>العنوان</Label>
                              <Input
                                value={aboutDrafts[section.id]?.title ?? section.title ?? ""}
                                onChange={(e) =>
                                  setAboutDrafts(prev => ({
                                    ...prev,
                                    [section.id]: {
                                      ...prev[section.id],
                                      title: e.target.value
                                    }
                                  }))
                                }
                              />
                            </div>
                            <div>
                              <Label>المحتوى</Label>
                              <Textarea
                                value={aboutDrafts[section.id]?.content ?? section.content ?? ""}
                                onChange={(e) =>
                                  setAboutDrafts(prev => ({
                                    ...prev,
                                    [section.id]: {
                                      ...prev[section.id],
                                      content: e.target.value
                                    }
                                  }))
                                }
                                className="min-h-[120px]"
                                required
                              />
                            </div>
                            <div>
                              <Label>تغيير الصورة (اختياري)</Label>
                              <Input
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                  setAboutDrafts(prev => ({
                                    ...prev,
                                    [section.id]: {
                                      ...prev[section.id],
                                      newImage: e.target.files?.[0] || null
                                    }
                                  }))
                                }
                              />
                              {section.image_url && (
                                <div className="mt-2">
                                  <img
                                    src={`${API_URL}${section.image_url}`}
                                    alt={section.title || "صورة"}
                                    className="h-32 w-auto rounded-lg"
                                  />
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                id={`active-${section.id}`}
                                checked={(aboutDrafts[section.id]?.is_active ?? section.is_active) === 1}
                                onChange={(e) =>
                                  setAboutDrafts(prev => ({
                                    ...prev,
                                    [section.id]: {
                                      ...prev[section.id],
                                      is_active: e.target.checked ? 1 : 0
                                    }
                                  }))
                                }
                                className="h-4 w-4"
                              />
                              <Label htmlFor={`active-${section.id}`}>نشط</Label>
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                onClick={() => updateAboutSection(section.id)}
                                disabled={!aboutDrafts[section.id]}
                              >
                                <Save className="ml-2 h-4 w-4" />
                                حفظ
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setEditingAbout(null);
                                  // Clear draft on cancel
                                  setAboutDrafts(prev => {
                                    const newDrafts = { ...prev };
                                    delete newDrafts[section.id];
                                    return newDrafts;
                                  });
                                  fetchAboutSections();
                                }}
                              >
                                <X className="ml-2 h-4 w-4" />
                                إلغاء
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {section.image_url && (
                              <img
                                src={`${API_URL}${section.image_url}`}
                                alt={section.title || "صورة"}
                                className="w-full h-48 object-cover rounded-lg"
                              />
                            )}
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                {section.title && (
                                  <h3 className="font-bold text-primary mb-2">{section.title}</h3>
                                )}
                                <p className="text-muted-foreground whitespace-pre-line">
                                  {section.content}
                                </p>
                                <span className={`text-xs mt-2 inline-block px-2 py-1 rounded-full ${
                                  section.is_active === 1
                                    ? "bg-green-100 text-green-800"
                                    : "bg-gray-100 text-gray-800"
                                }`}>
                                  {section.is_active === 1 ? "نشط" : "غير نشط"}
                                </span>
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    if (editingAbout === section.id) {
                                      setEditingAbout(null);
                                      // Clear draft on cancel
                                      setAboutDrafts(prev => {
                                        const newDrafts = { ...prev };
                                        delete newDrafts[section.id];
                                        return newDrafts;
                                      });
                                    } else {
                                      setEditingAbout(section.id);
                                      // Initialize draft with current values
                                      setAboutDrafts(prev => ({
                                        ...prev,
                                        [section.id]: {
                                          title: section.title,
                                          content: section.content,
                                          is_active: section.is_active,
                                          newImage: null
                                        }
                                      }));
                                    }
                                  }}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => deleteAboutSection(section.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {aboutSections.length === 0 && (
                <p className="text-center text-muted-foreground py-8">
                      لا توجد فقرات. قم بإضافة فقرة جديدة.
                </p>
              )}
                </div>
              </div>
            )}

            {/* Site Settings Tab */}
            {activeTab === "settings" && (
              <div className="space-y-6" dir="rtl">
                <div className="bg-gradient-to-r from-primary/5 to-background rounded-xl p-4 sm:p-6 border border-border shadow-sm">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Globe className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                      </div>
                      <div>
                        <h2 className="text-xl sm:text-2xl font-bold text-primary">إعدادات الموقع</h2>
                        <p className="text-xs sm:text-sm text-muted-foreground hidden sm:block">إدارة جميع إعدادات الموقع من مكان واحد</p>
                      </div>
                    </div>
                    <Button 
                      onClick={updateSiteSettings} 
                      size="lg" 
                      className="shadow-md w-full sm:w-auto"
                      disabled={!siteSettingsDraft && Object.keys(branchDrafts).length === 0 && Object.keys(phoneDrafts).length === 0}
                    >
                      <Save className="mr-2 h-4 w-4" />
                      حفظ جميع الإعدادات
                    </Button>
                  </div>

                  <Tabs defaultValue="general" className="w-full" dir="rtl">
                    <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 mb-6 bg-muted/50 h-auto">
                      <TabsTrigger value="general" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm py-2 sm:py-3">
                        <Info className="h-3 w-3 sm:h-4 sm:w-4 ml-1" />
                        <span className="hidden sm:inline">عام</span>
                      </TabsTrigger>
                      <TabsTrigger value="contact" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm py-2 sm:py-3">
                        <Building2 className="h-3 w-3 sm:h-4 sm:w-4 ml-1" />
                        <span className="hidden sm:inline">التواصل</span>
                      </TabsTrigger>
                      <TabsTrigger value="branches" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm py-2 sm:py-3">
                        <MapPin className="h-3 w-3 sm:h-4 sm:w-4 ml-1" />
                        <span className="hidden sm:inline">الفروع</span>
                      </TabsTrigger>
                      <TabsTrigger value="social" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm py-2 sm:py-3">
                        <Link2 className="h-3 w-3 sm:h-4 sm:w-4 ml-1" />
                        <span className="hidden sm:inline">وسائل التواصل</span>
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="general" className="space-y-6 mt-0">
                      <div className="bg-card rounded-lg p-6 border border-border shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                          <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                            <Info className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                          </div>
                          <h3 className="text-xl font-bold text-primary">الإعدادات العامة</h3>
                        </div>
                        <div className="space-y-4">

                          <div>
                            <Label className="text-base font-semibold mb-2 block">عنوان الموقع</Label>
                            <Input
                              value={siteSettingsDraft?.site_title ?? siteSettings.site_title ?? ""}
                              onChange={(e) => setSiteSettingsDraft(prev => ({ ...(prev || siteSettings), site_title: e.target.value }))}
                              placeholder="اللمسات الذهبية للأقمشة"
                              className="text-base"
                            />
                          </div>
                          <div>
                            <Label className="text-base font-semibold mb-2 block">وصف الموقع</Label>
                            <Textarea
                              value={siteSettingsDraft?.site_description ?? siteSettings.site_description ?? ""}
                              onChange={(e) => setSiteSettingsDraft(prev => ({ ...(prev || siteSettings), site_description: e.target.value }))}
                              placeholder="وصف الموقع..."
                              className="min-h-[120px] text-base"
                            />
                            <p className="text-xs text-muted-foreground mt-1">يستخدم هذا الوصف في محركات البحث</p>
                          </div>
                          <div>
                            <Label className="text-base font-semibold mb-2 block">الكلمات المفتاحية</Label>
                            <Input
                              value={siteSettingsDraft?.site_keywords ?? siteSettings.site_keywords ?? ""}
                              onChange={(e) => setSiteSettingsDraft(prev => ({ ...(prev || siteSettings), site_keywords: e.target.value }))}
                              placeholder="أقمشة، أقمشة ليبيا، أقمشة عالية الجودة"
                              className="text-base"
                            />
                            <p className="text-xs text-muted-foreground mt-1">افصل الكلمات بفواصل</p>
                          </div>
                        </div>
            </div>
          </TabsContent>

                    <TabsContent value="contact" className="space-y-6 mt-0">
                      <div className="bg-card rounded-lg p-6 border border-border shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                          <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                            <Building2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                          </div>
                          <h3 className="text-xl font-bold text-primary">معلومات التواصل</h3>
                        </div>
                        <div className="space-y-4">
                          <div>
                            <Label className="text-base font-semibold mb-2 flex items-center gap-2">
                              <MessageCircle className="h-4 w-4 text-green-600" />
                              رقم الواتساب (للويدجت)
                            </Label>
                            <Input
                              type="text"
                              value={siteSettingsDraft?.whatsapp_number ?? siteSettings.whatsapp_number ?? ""}
                              onChange={(e) => setSiteSettingsDraft(prev => ({ ...(prev || siteSettings), whatsapp_number: e.target.value }))}
                              placeholder="+218XXXXXXXXX"
                              dir="ltr"
                              className="text-base"
                            />
                            <p className="text-xs text-muted-foreground mt-1">سيظهر ويدجت الواتساب في الزاوية السفلية للموقع</p>
                          </div>
                          <div>
                            <Label className="text-base font-semibold mb-2 block">البريد الإلكتروني العام</Label>
                            <Input
                              type="email"
                              value={siteSettingsDraft?.contact_email ?? siteSettings.contact_email ?? ""}
                              onChange={(e) => setSiteSettingsDraft(prev => ({ ...(prev || siteSettings), contact_email: e.target.value }))}
                              placeholder="info@example.com"
                              dir="ltr"
                              className="text-base"
                            />
                          </div>
                          <div>
                            <Label className="text-base font-semibold mb-2 block">العنوان العام</Label>
                            <Input
                              value={siteSettingsDraft?.contact_address ?? siteSettings.contact_address ?? ""}
                              onChange={(e) => setSiteSettingsDraft(prev => ({ ...(prev || siteSettings), contact_address: e.target.value }))}
                              placeholder="العنوان العام للشركة"
                              className="text-base"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Phone Numbers Section */}
                      <div className="bg-card rounded-lg p-6 border border-border shadow-sm">
              <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                              <Phone className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                            </div>
                            <div>
                              <h3 className="text-xl font-bold text-primary">أرقام الهاتف</h3>
                              <p className="text-sm text-muted-foreground">إدارة أرقام الهاتف المعروضة في الموقع</p>
                            </div>
                          </div>
                          <Button onClick={addPhone} size="sm" className="shadow-sm">
                            <Plus className="mr-2 h-4 w-4" />
                            إضافة رقم
                </Button>
              </div>

                        <div className="space-y-3">
                          {phoneNumbers.map((phone) => (
                            <div
                              key={phone.id}
                              className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                            >
                              {editingPhone === phone.id ? (
              <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <Label>رقم الهاتف</Label>
                                      <Input
                                        value={phoneDrafts[phone.id]?.phone_number ?? phone.phone_number}
                                        onChange={(e) =>
                                          setPhoneDrafts(prev => ({
                                            ...prev,
                                            [phone.id]: {
                                              ...prev[phone.id],
                                              phone_number: e.target.value
                                            }
                                          }))
                                        }
                                        dir="ltr"
                                      />
                                    </div>
                                    <div>
                                      <Label>التسمية (اختياري)</Label>
                                      <Input
                                        value={phoneDrafts[phone.id]?.label ?? phone.label ?? ""}
                                        onChange={(e) =>
                                          setPhoneDrafts(prev => ({
                                            ...prev,
                                            [phone.id]: {
                                              ...prev[phone.id],
                                              label: e.target.value
                                            }
                                          }))
                                        }
                                      />
                                    </div>
                                  </div>
                                  <div className="flex gap-2">
                                    <Button 
                                      size="sm" 
                                      onClick={() => updatePhone(phone.id)}
                                      disabled={!phoneDrafts[phone.id]}
                                    >
                                      <Save className="mr-2 h-4 w-4" />
                                      حفظ
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => {
                                        setEditingPhone(null);
                                        // Clear draft on cancel
                                        setPhoneDrafts(prev => {
                                          const newDrafts = { ...prev };
                                          delete newDrafts[phone.id];
                                          return newDrafts;
                                        });
                                        fetchData();
                                      }}
                                    >
                                      <X className="mr-2 h-4 w-4" />
                                      إلغاء
                                    </Button>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-full bg-purple-100 dark:bg-purple-900/30">
                                      <Phone className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                                    </div>
                                    <div>
                                      <span className="font-semibold text-base" dir="ltr">
                                        {phone.phone_number}
                                      </span>
                                      {phone.label && (
                                        <p className="text-sm text-muted-foreground">{phone.label}</p>
                                      )}
                                    </div>
                                  </div>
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

                        {phoneNumbers.length === 0 && (
                          <div className="text-center py-8 border border-dashed border-border rounded-lg">
                            <Phone className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                            <p className="text-muted-foreground">لا توجد أرقام هواتف. قم بإضافة رقم جديد.</p>
                          </div>
                        )}
                      </div>
                    </TabsContent>

                    <TabsContent value="branches" className="space-y-6 mt-0">
                      <div className="bg-card rounded-lg p-4 sm:p-6 border border-border shadow-sm">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/30">
                              <MapPin className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                            </div>
                            <div>
                              <h3 className="text-lg sm:text-xl font-bold text-primary">إدارة الفروع</h3>
                              <p className="text-xs sm:text-sm text-muted-foreground hidden sm:block">إضافة وتعديل فروع الشركة</p>
                            </div>
                          </div>
                          <Button onClick={addBranch} size="sm" className="shadow-sm w-full sm:w-auto">
                            <Plus className="mr-2 h-4 w-4" />
                            إضافة فرع
                          </Button>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2">
                {branches.map((branch) => (
                  <div
                    key={branch.id}
                              className="p-4 sm:p-5 border border-border rounded-lg hover:shadow-md transition-shadow bg-gradient-to-br from-background to-muted/20"
                  >
                    {editingBranch === branch.id ? (
                      <div className="space-y-4">
                        <div>
                          <Label>المدينة</Label>
                          <Input
                            value={branchDrafts[branch.id]?.city ?? branch.city}
                            onChange={(e) =>
                              setBranchDrafts(prev => ({
                                ...prev,
                                [branch.id]: {
                                  ...prev[branch.id],
                                  city: e.target.value
                                }
                              }))
                            }
                          />
                        </div>
                        <div>
                          <Label>العنوان</Label>
                          <Input
                            value={branchDrafts[branch.id]?.address ?? branch.address}
                            onChange={(e) =>
                              setBranchDrafts(prev => ({
                                ...prev,
                                [branch.id]: {
                                  ...prev[branch.id],
                                  address: e.target.value
                                }
                              }))
                            }
                          />
                        </div>
                                  <div>
                                    <Label>رابط الخريطة (اختياري)</Label>
                                    <Input
                                      value={branchDrafts[branch.id]?.map_url ?? branch.map_url ?? ""}
                                      onChange={(e) =>
                                        setBranchDrafts(prev => ({
                                          ...prev,
                                          [branch.id]: {
                                            ...prev[branch.id],
                                            map_url: e.target.value
                                          }
                                        }))
                                      }
                                      placeholder="https://maps.app.goo.gl/..."
                                      dir="ltr"
                                    />
                                    <p className="text-xs text-muted-foreground mt-1">
                                      سيتم توليد صورة الخريطة تلقائياً من رابط Google Maps
                                    </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                                      onClick={() => updateBranch(branch.id)}
                                      disabled={!branchDrafts[branch.id]}
                          >
                                      <Save className="mr-2 h-4 w-4" />
                            حفظ
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditingBranch(null);
                              // Clear draft on cancel
                              setBranchDrafts(prev => {
                                const newDrafts = { ...prev };
                                delete newDrafts[branch.id];
                                return newDrafts;
                              });
                              fetchData();
                            }}
                          >
                                      <X className="mr-2 h-4 w-4" />
                            إلغاء
                          </Button>
                        </div>
                      </div>
                    ) : (
                                <div className="space-y-3">
                      <div className="flex items-start justify-between">
                                    <div className="flex items-start gap-3 flex-1">
                                      <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/30 mt-1">
                                        <MapPin className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                                      </div>
                                      <div className="flex-1">
                                        <h4 className="font-bold text-lg text-primary mb-1">
                                          {branch.city}
                                        </h4>
                                        <p className="text-sm text-muted-foreground mb-2">
                            {branch.address}
                          </p>
                                        {(branch.map_url || branch.map_image_url) && (
                                          <div className="mt-3">
                                            {branch.map_image_url ? (
                                              <a
                                                href={branch.map_url || "#"}
                                                target={branch.map_url ? "_blank" : undefined}
                                                rel={branch.map_url ? "noopener noreferrer" : undefined}
                                                className="block rounded-lg overflow-hidden border border-border hover:border-primary transition-colors"
                                                style={{ width: "100%", maxWidth: "300px" }}
                                              >
                                                <img
                                                  src={branch.map_image_url}
                                                  alt={`خريطة ${branch.city}`}
                                                  style={{ maxWidth: "100%", height: "auto" }}
                                                  className="w-full h-auto"
                                                />
                                              </a>
                                            ) : branch.map_url ? (
                                              <a
                                                href={branch.map_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-xs text-primary hover:underline flex items-center gap-1"
                                              >
                                                <MapPin className="h-3 w-3" />
                                                عرض على الخريطة
                                              </a>
                                            ) : null}
                                          </div>
                                        )}
                                      </div>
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
                      </div>
                    )}
                  </div>
                ))}
              </div>

                        {branches.length === 0 && (
                          <div className="text-center py-8 border border-dashed border-border rounded-lg">
                            <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                            <p className="text-muted-foreground">لا توجد فروع. قم بإضافة فرع جديد.</p>
                          </div>
                        )}
            </div>
          </TabsContent>

                    <TabsContent value="social" className="space-y-6 mt-0">
                      <div className="bg-card rounded-lg p-6 border border-border shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                          <div className="p-2 rounded-lg bg-pink-100 dark:bg-pink-900/30">
                            <Link2 className="h-5 w-5 text-pink-600 dark:text-pink-400" />
                          </div>
                          <h3 className="text-xl font-bold text-primary">روابط وسائل التواصل الاجتماعي</h3>
                        </div>
                        <div className="grid gap-3 sm:gap-4 sm:grid-cols-1 md:grid-cols-2">
                          <div className="p-3 sm:p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors">
                            <Label className="flex items-center gap-2 mb-2 font-semibold">
                              <Facebook className="h-4 w-4 text-blue-600" />
                              Facebook
                            </Label>
                            <Input
                              type="url"
                              value={siteSettingsDraft?.social_facebook ?? siteSettings.social_facebook ?? ""}
                              onChange={(e) => setSiteSettingsDraft(prev => ({ ...(prev || siteSettings), social_facebook: e.target.value }))}
                              placeholder="https://facebook.com/..."
                              dir="ltr"
                            />
                          </div>
                          <div className="p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors">
                            <Label className="flex items-center gap-2 mb-2 font-semibold">
                              <Instagram className="h-4 w-4 text-pink-600" />
                              Instagram
                            </Label>
                            <Input
                              type="url"
                              value={siteSettingsDraft?.social_instagram ?? siteSettings.social_instagram ?? ""}
                              onChange={(e) => setSiteSettingsDraft(prev => ({ ...(prev || siteSettings), social_instagram: e.target.value }))}
                              placeholder="https://instagram.com/..."
                              dir="ltr"
                            />
                          </div>
                          <div className="p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors">
                            <Label className="flex items-center gap-2 mb-2 font-semibold">
                              <Twitter className="h-4 w-4 text-blue-400" />
                              Twitter
                            </Label>
                            <Input
                              type="url"
                              value={siteSettingsDraft?.social_twitter ?? siteSettings.social_twitter ?? ""}
                              onChange={(e) => setSiteSettingsDraft(prev => ({ ...(prev || siteSettings), social_twitter: e.target.value }))}
                              placeholder="https://twitter.com/..."
                              dir="ltr"
                            />
                          </div>
                          <div className="p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors">
                            <Label className="flex items-center gap-2 mb-2 font-semibold">
                              <Youtube className="h-4 w-4 text-red-600" />
                              YouTube
                            </Label>
                            <Input
                              type="url"
                              value={siteSettingsDraft?.social_youtube ?? siteSettings.social_youtube ?? ""}
                              onChange={(e) => setSiteSettingsDraft(prev => ({ ...(prev || siteSettings), social_youtube: e.target.value }))}
                              placeholder="https://youtube.com/..."
                              dir="ltr"
                            />
                          </div>
                          <div className="p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors">
                            <Label className="flex items-center gap-2 mb-2 font-semibold">
                              <Linkedin className="h-4 w-4 text-blue-700" />
                              LinkedIn
                            </Label>
                            <Input
                              type="url"
                              value={siteSettingsDraft?.social_linkedin ?? siteSettings.social_linkedin ?? ""}
                              onChange={(e) => setSiteSettingsDraft(prev => ({ ...(prev || siteSettings), social_linkedin: e.target.value }))}
                              placeholder="https://linkedin.com/..."
                              dir="ltr"
                            />
                          </div>
                          <div className="p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors">
                            <Label className="flex items-center gap-2 mb-2 font-semibold">
                              <Music className="h-4 w-4 text-black dark:text-white" />
                              TikTok
                            </Label>
                            <Input
                              type="url"
                              value={siteSettingsDraft?.social_tiktok ?? siteSettings.social_tiktok ?? ""}
                              onChange={(e) => setSiteSettingsDraft(prev => ({ ...(prev || siteSettings), social_tiktok: e.target.value }))}
                              placeholder="https://tiktok.com/@..."
                              dir="ltr"
                            />
                          </div>
                          <div className="p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors">
                            <Label className="flex items-center gap-2 mb-2 font-semibold">
                              <Video className="h-4 w-4 text-yellow-500" />
                              Snapchat
                            </Label>
                            <Input
                              type="url"
                              value={siteSettingsDraft?.social_snapchat ?? siteSettings.social_snapchat ?? ""}
                              onChange={(e) => setSiteSettingsDraft(prev => ({ ...(prev || siteSettings), social_snapchat: e.target.value }))}
                              placeholder="https://snapchat.com/add/..."
                              dir="ltr"
                            />
                          </div>
                          <div className="p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors">
                            <Label className="flex items-center gap-2 mb-2 font-semibold">
                              <MessageCircle className="h-4 w-4 text-green-600" />
                              WhatsApp
                            </Label>
                            <Input
                              type="text"
                              value={siteSettingsDraft?.social_whatsapp ?? siteSettings.social_whatsapp ?? ""}
                              onChange={(e) => setSiteSettingsDraft(prev => ({ ...(prev || siteSettings), social_whatsapp: e.target.value }))}
                              placeholder="+218XXXXXXXXX"
                              dir="ltr"
                            />
                          </div>
                          <div className="p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors">
                            <Label className="flex items-center gap-2 mb-2 font-semibold">
                              <Send className="h-4 w-4 text-blue-500" />
                              Telegram
                            </Label>
                            <Input
                              type="text"
                              value={siteSettingsDraft?.social_telegram ?? siteSettings.social_telegram ?? ""}
                              onChange={(e) => setSiteSettingsDraft(prev => ({ ...(prev || siteSettings), social_telegram: e.target.value }))}
                              placeholder="@username"
                              dir="ltr"
                            />
                          </div>
                          <div className="p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors">
                            <Label className="flex items-center gap-2 mb-2 font-semibold">
                              <Share2 className="h-4 w-4 text-red-700" />
                              Pinterest
                            </Label>
                            <Input
                              type="url"
                              value={siteSettingsDraft?.social_pinterest ?? siteSettings.social_pinterest ?? ""}
                              onChange={(e) => setSiteSettingsDraft(prev => ({ ...(prev || siteSettings), social_pinterest: e.target.value }))}
                              placeholder="https://pinterest.com/..."
                              dir="ltr"
                            />
                          </div>
                          <div className="p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors">
                            <Label className="flex items-center gap-2 mb-2 font-semibold">
                              <Mail className="h-4 w-4 text-gray-600" />
                              Email للتواصل
                            </Label>
                            <Input
                              type="email"
                              value={siteSettingsDraft?.social_email ?? siteSettings.social_email ?? ""}
                              onChange={(e) => setSiteSettingsDraft(prev => ({ ...(prev || siteSettings), social_email: e.target.value }))}
                              placeholder="contact@example.com"
                              dir="ltr"
                            />
                          </div>
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                </div>
              </div>
            )}

            {/* Gallery Tab */}
            {activeTab === "gallery" && (
              <div className="space-y-6">
                {/* Images Section */}
                <div className="bg-card rounded-xl p-4 sm:p-6 shadow-sm border border-border">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                        <Images className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <h2 className="text-lg sm:text-xl font-bold text-primary">صور المعرض</h2>
                        <p className="text-xs sm:text-sm text-muted-foreground hidden sm:block">إدارة صور المعرض</p>
                      </div>
                    </div>
                    <Button onClick={() => setShowAddImage(true)} size="sm" className="w-full sm:w-auto">
                      <Plus className="ml-2 h-4 w-4" />
                      إضافة صورة
                    </Button>
                  </div>

                  {showAddImage && (
                    <div className="mb-6 p-4 border border-border rounded-lg bg-muted">
                      <h3 className="font-bold text-primary mb-4">إضافة صورة جديدة</h3>
                      <div className="space-y-4">
                        <div>
                          <Label>العنوان (اختياري)</Label>
                          <Input
                            value={newImage.title}
                            onChange={(e) => setNewImage({ ...newImage, title: e.target.value })}
                            placeholder="عنوان الصورة"
                          />
                        </div>
                        <div>
                          <Label>الوصف (اختياري)</Label>
                          <Textarea
                            value={newImage.description}
                            onChange={(e) => setNewImage({ ...newImage, description: e.target.value })}
                            placeholder="وصف الصورة..."
                            className="min-h-[80px]"
                          />
                        </div>
                        <div>
                          <Label>الصورة</Label>
                          <Input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setNewImage({ ...newImage, image: e.target.files?.[0] || null })}
                            required
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" onClick={addImage} disabled={!newImage.image}>
                            <Save className="ml-2 h-4 w-4" />
                            حفظ
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setShowAddImage(false);
                              setNewImage({ title: "", description: "", image: null });
                            }}
                          >
                            <X className="ml-2 h-4 w-4" />
                            إلغاء
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
                    {galleryImages.map((image) => (
                      <div
                        key={image.id}
                        className="relative group rounded-lg overflow-hidden border border-border hover:shadow-lg transition-all"
                      >
                        <img
                          src={`${API_URL}${image.image_url}`}
                          alt={image.title || "صورة"}
                          className="w-full h-32 sm:h-40 object-cover"
                        />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          {editingImage === image.id ? (
                            <div className="absolute inset-0 bg-black/90 p-3 overflow-y-auto">
                              <div className="space-y-3">
                                <div>
                                  <Label className="text-white text-xs">العنوان</Label>
                                  <Input
                                    value={imageDrafts[image.id]?.title ?? image.title ?? ""}
                                    onChange={(e) =>
                                      setImageDrafts(prev => ({
                                        ...prev,
                                        [image.id]: {
                                          ...prev[image.id],
                                          title: e.target.value
                                        }
                                      }))
                                    }
                                    className="h-8 text-xs"
                                    placeholder="عنوان الصورة"
                                  />
                                </div>
                                <div>
                                  <Label className="text-white text-xs">الوصف</Label>
                                  <Textarea
                                    value={imageDrafts[image.id]?.description ?? image.description ?? ""}
                                    onChange={(e) =>
                                      setImageDrafts(prev => ({
                                        ...prev,
                                        [image.id]: {
                                          ...prev[image.id],
                                          description: e.target.value
                                        }
                                      }))
                                    }
                                    className="min-h-[60px] text-xs"
                                    placeholder="وصف الصورة"
                                  />
                                </div>
                                <div>
                                  <Label className="text-white text-xs">تغيير الصورة</Label>
                                  <Input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) =>
                                      setImageDrafts(prev => ({
                                        ...prev,
                                        [image.id]: {
                                          ...prev[image.id],
                                          newImage: e.target.files?.[0] || null
                                        }
                                      }))
                                    }
                                    className="h-8 text-xs"
                                  />
                                </div>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="checkbox"
                                    id={`active-img-${image.id}`}
                                    checked={(imageDrafts[image.id]?.is_active ?? image.is_active) === 1}
                                    onChange={(e) =>
                                      setImageDrafts(prev => ({
                                        ...prev,
                                        [image.id]: {
                                          ...prev[image.id],
                                          is_active: e.target.checked ? 1 : 0
                                        }
                                      }))
                                    }
                                    className="h-3 w-3"
                                  />
                                  <Label htmlFor={`active-img-${image.id}`} className="text-white text-xs">نشط</Label>
                                </div>
                                <div className="flex gap-2">
                                  <Button 
                                    size="sm" 
                                    onClick={() => updateImage(image.id)} 
                                    className="text-xs h-7"
                                    disabled={!imageDrafts[image.id]}
                                  >
                                    <Save className="ml-1 h-3 w-3" />
                                    حفظ
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      setEditingImage(null);
                                      // Clear draft on cancel
                                      setImageDrafts(prev => {
                                        const newDrafts = { ...prev };
                                        delete newDrafts[image.id];
                                        return newDrafts;
                                      });
                                      fetchGalleryData();
                                    }}
                                    className="text-xs h-7"
                                  >
                                    <X className="ml-1 h-3 w-3" />
                                    إلغاء
                                  </Button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  if (editingImage === image.id) {
                                    setEditingImage(null);
                                    // Clear draft on cancel
                                    setImageDrafts(prev => {
                                      const newDrafts = { ...prev };
                                      delete newDrafts[image.id];
                                      return newDrafts;
                                    });
                                  } else {
                                    setEditingImage(image.id);
                                    // Initialize draft with current values
                                    setImageDrafts(prev => ({
                                      ...prev,
                                      [image.id]: {
                                        title: image.title,
                                        description: image.description,
                                        is_active: image.is_active,
                                        newImage: null
                                      }
                                    }));
                                  }
                                }}
                                className="bg-white/90 hover:bg-white"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => deleteImage(image.id)}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                        </div>
                        {image.title && (
                          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2">
                            <p className="text-white text-xs font-medium truncate">{image.title}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {galleryImages.length === 0 && (
                    <div className="text-center py-8 border border-dashed border-border rounded-lg">
                      <Images className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                      <p className="text-muted-foreground">لا توجد صور. قم بإضافة صورة جديدة.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Inquiries Tab */}
            {activeTab === "inquiries" && (
              <div className="space-y-6">
                <div className="bg-card rounded-xl p-4 sm:p-6 shadow-sm border border-border">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                        <MessageSquare className="h-5 w-5 sm:h-6 sm:w-6 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <h2 className="text-lg sm:text-xl font-bold text-primary">الطلبات والاستفسارات</h2>
                        <p className="text-xs sm:text-sm text-muted-foreground hidden sm:block">إدارة طلبات واستفسارات العملاء</p>
                      </div>
                    </div>
                    <select
                      value={selectedInquiryStatus}
                      onChange={(e) => {
                        setSelectedInquiryStatus(e.target.value);
                        fetchInquiries();
                      }}
                      className="flex h-10 w-full sm:w-auto rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="all">جميع الطلبات</option>
                      <option value="pending">قيد الانتظار</option>
                      <option value="in_progress">قيد المعالجة</option>
                      <option value="completed">مكتملة</option>
                      <option value="cancelled">ملغاة</option>
                    </select>
                  </div>

                  <div className="space-y-4">
                    {inquiries.map((inquiry) => (
                      <div
                        key={inquiry.id}
                        className="p-4 sm:p-6 border border-border rounded-lg hover:shadow-md transition-shadow"
                      >
                        {editingInquiry === inquiry.id ? (
                          <div className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <Label>الاسم</Label>
                                <Input value={inquiry.name} disabled className="bg-muted" />
                              </div>
                              <div>
                                <Label>البريد الإلكتروني</Label>
                                <Input value={inquiry.email} disabled className="bg-muted" dir="ltr" />
                              </div>
                              <div>
                                <Label>الهاتف</Label>
                                <Input value={inquiry.phone || ""} disabled className="bg-muted" dir="ltr" />
                              </div>
                              <div>
                                <Label>الموضوع</Label>
                                <Input value={inquiry.subject || ""} disabled className="bg-muted" />
                              </div>
                            </div>
                            <div>
                              <Label>الرسالة</Label>
                              <Textarea value={inquiry.message} disabled className="bg-muted min-h-[100px]" />
                            </div>
                            <div>
                              <Label>الحالة</Label>
                              <select
                                value={inquiryDrafts[inquiry.id]?.status ?? inquiry.status}
                                onChange={(e) =>
                                  setInquiryDrafts(prev => ({
                                    ...prev,
                                    [inquiry.id]: {
                                      ...prev[inquiry.id],
                                      status: e.target.value
                                    }
                                  }))
                                }
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                              >
                                <option value="pending">قيد الانتظار</option>
                                <option value="in_progress">قيد المعالجة</option>
                                <option value="completed">مكتملة</option>
                                <option value="cancelled">ملغاة</option>
                              </select>
                            </div>
                            <div>
                              <Label>ملاحظات (اختياري)</Label>
                              <Textarea
                                value={inquiryDrafts[inquiry.id]?.notes ?? inquiry.notes ?? ""}
                                onChange={(e) =>
                                  setInquiryDrafts(prev => ({
                                    ...prev,
                                    [inquiry.id]: {
                                      ...prev[inquiry.id],
                                      notes: e.target.value
                                    }
                                  }))
                                }
                                placeholder="ملاحظات إضافية..."
                                className="min-h-[80px]"
                              />
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                onClick={() => updateInquiry(inquiry.id)}
                                disabled={!inquiryDrafts[inquiry.id]}
                              >
                                <Save className="ml-2 h-4 w-4" />
                                حفظ
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setEditingInquiry(null);
                                  // Clear draft on cancel
                                  setInquiryDrafts(prev => {
                                    const newDrafts = { ...prev };
                                    delete newDrafts[inquiry.id];
                                    return newDrafts;
                                  });
                                  fetchInquiries();
                                }}
                              >
                                <X className="ml-2 h-4 w-4" />
                                إلغاء
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2 flex-wrap">
                                  {inquiry.status === "pending" && <Clock className="h-4 w-4 text-yellow-600" />}
                                  {inquiry.status === "in_progress" && <AlertCircle className="h-4 w-4 text-blue-600" />}
                                  {inquiry.status === "completed" && <CheckCircle className="h-4 w-4 text-green-600" />}
                                  {inquiry.status === "cancelled" && <XCircle className="h-4 w-4 text-red-600" />}
                                  <h3 className="font-bold text-lg text-primary">{inquiry.name}</h3>
                                  <span className={`text-xs px-2 py-1 rounded-full ${
                                    inquiry.status === "pending"
                                      ? "bg-yellow-100 text-yellow-800"
                                      : inquiry.status === "in_progress"
                                      ? "bg-blue-100 text-blue-800"
                                      : inquiry.status === "completed"
                                      ? "bg-green-100 text-green-800"
                                      : "bg-red-100 text-red-800"
                                  }`}>
                                    {inquiry.status === "pending"
                                      ? "قيد الانتظار"
                                      : inquiry.status === "in_progress"
                                      ? "قيد المعالجة"
                                      : inquiry.status === "completed"
                                      ? "مكتملة"
                                      : "ملغاة"}
                                  </span>
                                </div>
                                {inquiry.subject && (
                                  <p className="font-semibold text-primary mb-2">{inquiry.subject}</p>
                                )}
                                <p className="text-muted-foreground mb-3 whitespace-pre-line">{inquiry.message}</p>
                                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                                  <div className="flex items-center gap-1">
                                    <Mail className="h-4 w-4" />
                                    <span dir="ltr">{inquiry.email}</span>
                                  </div>
                                  {inquiry.phone && (
                                    <div className="flex items-center gap-1">
                                      <Phone className="h-4 w-4" />
                                      <span dir="ltr">{inquiry.phone}</span>
                                    </div>
                                  )}
                                  <div className="flex items-center gap-1">
                                    <Clock className="h-4 w-4" />
                                    <span>{new Date(inquiry.created_at).toLocaleDateString("ar")}</span>
                                  </div>
                                </div>
                                {inquiry.notes && (
                                  <div className="mt-3 p-3 bg-muted rounded-lg">
                                    <Label className="text-xs text-muted-foreground mb-1">ملاحظات:</Label>
                                    <p className="text-sm whitespace-pre-line">{inquiry.notes}</p>
                                  </div>
                                )}
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    if (editingInquiry === inquiry.id) {
                                      setEditingInquiry(null);
                                      // Clear draft on cancel
                                      setInquiryDrafts(prev => {
                                        const newDrafts = { ...prev };
                                        delete newDrafts[inquiry.id];
                                        return newDrafts;
                                      });
                                    } else {
                                      setEditingInquiry(inquiry.id);
                                      // Initialize draft with current values
                                      setInquiryDrafts(prev => ({
                                        ...prev,
                                        [inquiry.id]: {
                                          status: inquiry.status,
                                          notes: inquiry.notes
                                        }
                                      }));
                                    }
                                  }}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => deleteInquiry(inquiry.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {inquiries.length === 0 && (
                    <div className="text-center py-8 border border-dashed border-border rounded-lg">
                      <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                      <p className="text-muted-foreground">لا توجد طلبات أو استفسارات.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Users Tab */}
            {activeTab === "users" && (
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-primary">إدارة المستخدمين</h2>
                  <Button onClick={() => setShowAddUser(true)}>
                  <Plus className="ml-2 h-4 w-4" />
                    إضافة مستخدم
                </Button>
              </div>

                {/* Add User Form */}
                {showAddUser && (
                  <div className="mb-6 p-4 border border-border rounded-lg bg-muted">
                    <h3 className="font-bold text-primary mb-4">إضافة مستخدم جديد</h3>
              <div className="space-y-4">
                      <div>
                        <Label>البريد الإلكتروني</Label>
                        <Input
                          type="email"
                          value={newUser.email}
                          onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                          placeholder="user@example.com"
                          dir="ltr"
                        />
                      </div>
                      <div>
                        <Label>كلمة المرور</Label>
                        <Input
                          type="password"
                          value={newUser.password}
                          onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                          placeholder="••••••••"
                          dir="ltr"
                        />
                      </div>
                      <div>
                        <Label>الدور</Label>
                        <select
                          value={newUser.role}
                          onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                        >
                          <option value="user">مستخدم</option>
                          <option value="moderator">مشرف</option>
                          <option value="admin">مدير</option>
                        </select>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={addUser}>
                          <Save className="ml-2 h-4 w-4" />
                          حفظ
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setShowAddUser(false);
                            setNewUser({ email: "", password: "", role: "user" });
                          }}
                        >
                          <X className="ml-2 h-4 w-4" />
                          إلغاء
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  {users.map((userData) => (
                    <div
                      key={userData.id}
                    className="p-4 border border-border rounded-lg"
                  >
                      {editingUser === userData.id ? (
                      <div className="space-y-4">
                        <div>
                            <Label>البريد الإلكتروني</Label>
                          <Input
                              value={userData.email}
                            onChange={(e) =>
                                setUsers((prev) =>
                                  prev.map((u) =>
                                    u.id === userData.id
                                      ? { ...u, email: e.target.value }
                                      : u
                                )
                              )
                            }
                            dir="ltr"
                          />
                        </div>
                          <div>
                            <Label>الدور</Label>
                            <select
                              value={userData.role}
                              onChange={(e) =>
                                setUsers((prev) =>
                                  prev.map((u) =>
                                    u.id === userData.id
                                      ? { ...u, role: e.target.value }
                                      : u
                                  )
                                )
                              }
                              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                            >
                              <option value="user">مستخدم</option>
                              <option value="moderator">مشرف</option>
                              <option value="admin">مدير</option>
                            </select>
                        </div>
                        <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              onClick={() => updateUser(userData.id)}
                              disabled={!userDrafts[userData.id]}
                            >
                            <Save className="ml-2 h-4 w-4" />
                            حفظ
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                                setEditingUser(null);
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
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-full bg-primary/10">
                              {userData.role === "admin" ? (
                                <Shield className="h-5 w-5 text-primary" />
                              ) : (
                                <User className="h-5 w-5 text-muted-foreground" />
                              )}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-primary">{userData.email}</span>
                                <span className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground">
                                  {userData.role === "admin"
                                    ? "مدير"
                                    : userData.role === "moderator"
                                    ? "مشرف"
                                    : "مستخدم"}
                        </span>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                تم الإنشاء: {new Date(userData.created_at).toLocaleDateString("ar")}
                              </p>
                            </div>
                          </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                              onClick={() => setEditingUser(userData.id)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                              onClick={() => deleteUser(userData.id)}
                              disabled={userData.id === user?.id}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

                {users.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    لا يوجد مستخدمون. قم بإضافة مستخدم جديد.
                  </p>
                )}
            </div>
            )}
          </div>
      </main>
    </div>
    </SidebarProvider>
  );
};

export default Admin;
