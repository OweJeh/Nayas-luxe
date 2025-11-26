import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Plus,
  Edit,
  Trash2,
  Image as ImageIcon,
  DollarSign,
  Clock,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { serviceCategories } from "@/config/serviceCategories";
import { useToast } from "@/hooks/use-toast";

interface Service {
  id: string;
  name: string;
  description?: string | null;
  category: string;
  price_min: number;
  price_max: number;
  duration_minutes: number;
  image_url?: string | null;
  is_active: boolean;
  discount_percentage?: number | null;
  promotion_tag?: string | null;
  is_featured?: boolean | null;
  created_at?: string | null;
}

const ServicesManager: React.FC = () => {
  const { toast } = useToast();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    price_min: "",
    price_max: "",
    duration_minutes: "",
    image_url: "",
    discount_percentage: "",
    promotion_tag: "",
    is_featured: false,
    booking_policy: "",
  });
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  // Build category options from config (fallback to a small set if config missing)
  const extraCats = ["skincare", "massage", "waxing", "facial_treatments"];
  const categoryOptions = [
    ...(serviceCategories || []).map((c: any) => ({ key: c.key, title: c.title })),
    ...extraCats
      .filter((k) => !(serviceCategories || []).find((c: any) => c.key === k))
      .map((k) => ({ key: k, title: k.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()) })),
  ];
  const categories = categoryOptions.map((c) => c.key);

  useEffect(() => {
    fetchServices();

    // Subscribe to realtime changes so admin list stays in sync when prices/records change
    const channel = supabase
      .channel('admin_services_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'services' },
        () => {
          fetchServices();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchServices = async () => {
    try {
      const { data, error } = await supabase.from("services").select("*").order("created_at", { ascending: false });
      if (error) {
        console.error("Error fetching services:", error);
        return;
      }
      setServices((data as Service[]) || []);
    } catch (err) {
      console.error("Error fetching services:", err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      category: "",
      price_min: "",
      price_max: "",
      duration_minutes: "",
      image_url: "",
      discount_percentage: "",
      promotion_tag: "",
      is_featured: false,
      booking_policy: "",
    });
    setEditingService(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const serviceData = {
      name: formData.name,
      description: formData.description || null,
      category: formData.category,
      price_min: parseInt(formData.price_min || "0", 10),
      price_max: parseInt(formData.price_max || "0", 10),
      duration_minutes: parseInt(formData.duration_minutes || "0", 10),
      image_url: formData.image_url || null,
      discount_percentage: formData.discount_percentage ? parseInt(formData.discount_percentage, 10) : 0,
      promotion_tag: formData.promotion_tag || null,
      is_featured: formData.is_featured,
      is_active: true,
    };

    try {
      if (editingService) {
        const { error } = await supabase.from("services").update(serviceData).eq("id", editingService.id);
        if (error) throw error;
        // save per-service booking policy to settings
        try {
          const key = `booking_policy:service:${editingService.id}`;
          const { error: upsertErr } = await supabase.from('settings').upsert({ key, value: formData.booking_policy || '', updated_at: new Date().toISOString() }, { onConflict: 'key' });
          if (upsertErr) console.error('Error upserting per-service booking policy:', upsertErr);
        } catch (e) {
          console.error('Error saving per-service booking policy:', e);
        }
        toast({ title: "Service Updated", description: "Service has been updated successfully." });
      } else {
        const { data: insertData, error } = await supabase.from("services").insert([serviceData]).select('id');
        if (error) throw error;
        try {
          const newId = insertData && insertData[0] && (insertData[0] as any).id;
          if (newId) {
            const key = `booking_policy:service:${newId}`;
            const { error: upsertErr } = await supabase.from('settings').upsert({ key, value: formData.booking_policy || '', updated_at: new Date().toISOString() }, { onConflict: 'key' });
            if (upsertErr) console.error('Error upserting booking policy for new service:', upsertErr);
          }
        } catch (e) {
          console.error('Error saving booking policy for new service:', e);
        }
        toast({ title: "Service Created", description: "New service has been created successfully." });
      }

      await fetchServices();
      setShowCreateDialog(false);
      resetForm();
    } catch (err) {
      console.error("Error saving service:", err);
      toast({ title: "Error", description: "Failed to save service. Please try again.", variant: "destructive" });
    }
  };

  const handleEdit = (service: Service) => {
    setEditingService(service);
    // Load per-service booking policy then open dialog
    (async () => {
      try {
        const { data: settingData } = await supabase.from('settings').select('value').eq('key', `booking_policy:service:${service.id}`).single();
        const bookingPolicyValue = (settingData && (settingData as any).value) || '';
        setFormData({
          name: service.name,
          description: service.description || "",
          category: service.category,
          price_min: service.price_min?.toString() || "",
          price_max: service.price_max?.toString() || "",
          duration_minutes: service.duration_minutes?.toString() || "",
          image_url: service.image_url || "",
          discount_percentage: service.discount_percentage?.toString() || "",
          promotion_tag: service.promotion_tag || "",
          is_featured: service.is_featured || false,
          booking_policy: bookingPolicyValue,
        });
      } catch (e) {
        setFormData({
          name: service.name,
          description: service.description || "",
          category: service.category,
          price_min: service.price_min?.toString() || "",
          price_max: service.price_max?.toString() || "",
          duration_minutes: service.duration_minutes?.toString() || "",
          image_url: service.image_url || "",
          discount_percentage: service.discount_percentage?.toString() || "",
          promotion_tag: service.promotion_tag || "",
          is_featured: service.is_featured || false,
          booking_policy: "",
        });
      }
      setShowCreateDialog(true);
    })();
  };

  useEffect(() => {
    // Build preview URL for image path or absolute URL
    const buildPreview = async () => {
      if (!formData.image_url) {
        setImagePreviewUrl(null);
        return;
      }

      // If it's already an absolute URL, use it
      if (/^https?:\/\//.test(formData.image_url)) {
        setImagePreviewUrl(formData.image_url);
        return;
      }

      try {
        // Try to get public URL from storage bucket 'service-images' then 'services' as fallback
        const { data } = supabase.storage.from('service-images').getPublicUrl(formData.image_url);
        if (data?.publicUrl) {
          setImagePreviewUrl(data.publicUrl);
          return;
        }

        const { data: data2 } = supabase.storage.from('services').getPublicUrl(formData.image_url);
        setImagePreviewUrl(data2?.publicUrl || null);
      } catch (e) {
        setImagePreviewUrl(null);
      }
    };

    buildPreview();
  }, [formData.image_url]);

  const handleDelete = async (serviceId: string) => {
    if (!confirm("Are you sure you want to delete this service?")) return;
    try {
      const { error } = await supabase.from("services").delete().eq("id", serviceId);
      if (error) throw error;
      toast({ title: "Service Deleted", description: "Service has been deleted successfully." });
      await fetchServices();
    } catch (err) {
      console.error("Error deleting service:", err);
      toast({ title: "Error", description: "Failed to delete service. Please try again.", variant: "destructive" });
    }
  };

  const handleImageFile = async (file?: File) => {
    if (!file) return;
    try {
      setUploadingImage(true);

      // Create a unique path - place under a 'services' folder
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
      const path = `services/${fileName}`;

      const { error: uploadError } = await supabase.storage.from('service-images').upload(path, file, { upsert: true });
      if (uploadError) throw uploadError;

      // set path in formData (we store the storage path, resolveImageUrl will later map it)
      setFormData((prev) => ({ ...prev, image_url: path }));

      // If editing an existing service, persist immediately
      if (editingService) {
        const { error: updateError } = await supabase.from('services').update({ image_url: path }).eq('id', editingService.id);
        if (updateError) throw updateError;
        toast({ title: 'Image Uploaded', description: 'Image uploaded and saved.' });
        await fetchServices();
      } else {
        toast({ title: 'Image Uploaded', description: 'Image uploaded. It will be saved when you create the service.' });
      }
    } catch (err) {
      console.error('Error uploading image:', err);
      toast({ title: 'Upload Failed', description: 'Failed to upload image.', variant: 'destructive' });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDeleteImage = async () => {
    const img = formData.image_url;
    if (!img) return;

    // If absolute URL, just clear it from DB (cannot reliably delete)
    const isAbsolute = /^https?:\/\//.test(img);

    try {
      if (!isAbsolute) {
        const { error: removeError } = await supabase.storage.from('service-images').remove([img]);
        if (removeError) console.warn('Error removing image from storage:', removeError);
      }

      setFormData((prev) => ({ ...prev, image_url: '' }));
      setImagePreviewUrl(null);

      if (editingService) {
        const { error } = await supabase.from('services').update({ image_url: null }).eq('id', editingService.id);
        if (error) throw error;
        toast({ title: 'Image Removed', description: 'Image deleted for this service.' });
        await fetchServices();
      }
    } catch (err) {
      console.error('Error deleting image:', err);
      toast({ title: 'Delete Failed', description: 'Failed to delete image.', variant: 'destructive' });
    }
  };

  const toggleActiveStatus = async (service: Service) => {
    try {
      const { error } = await supabase.from("services").update({ is_active: !service.is_active }).eq("id", service.id);
      if (error) throw error;
      toast({ title: "Status Updated", description: `Service has been ${!service.is_active ? "activated" : "deactivated"}.` });
      await fetchServices();
    } catch (err) {
      console.error("Error updating service status:", err);
      toast({ title: "Error", description: "Failed to update service status.", variant: "destructive" });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-luxury-gold"></div>
      </div>
    );
  }

  return (
    <Card className="card-luxury">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="font-playfair text-luxury-black">Services Management</CardTitle>
            <CardDescription className="font-inter">Create, edit and manage your beauty services</CardDescription>
          </div>

          <Dialog
            open={showCreateDialog}
            onOpenChange={(open) => {
              setShowCreateDialog(open);
              if (!open) resetForm();
            }}
          >
            <DialogTrigger asChild>
              <Button className="btn-luxury">
                <Plus className="h-4 w-4 mr-2" />
                Add Service
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="font-playfair">{editingService ? "Edit Service" : "Create New Service"}</DialogTitle>
                <DialogDescription className="font-inter">{editingService ? "Update service details" : "Add a new service to your offerings"}</DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name" className="font-inter font-medium">
                      Service Name
                    </Label>
                    <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="e.g., Premium Facial" required />
                  </div>

                  <div>
                    <Label htmlFor="category" className="font-inter font-medium">
                      Category
                    </Label>
                    <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categoryOptions.map((c) => (
                          <SelectItem key={c.key} value={c.key}>
                            {c.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="description" className="font-inter font-medium">
                    Description
                  </Label>
                  <Textarea id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Describe the service..." rows={3} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="price_min" className="font-inter font-medium">
                      Min Price (₵)
                    </Label>
                    <Input id="price_min" type="number" value={formData.price_min} onChange={(e) => setFormData({ ...formData, price_min: e.target.value })} placeholder="50" min="0" required />
                  </div>

                  <div>
                    <Label htmlFor="price_max" className="font-inter font-medium">
                      Max Price (₵)
                    </Label>
                    <Input id="price_max" type="number" value={formData.price_max} onChange={(e) => setFormData({ ...formData, price_max: e.target.value })} placeholder="100" min="0" required />
                  </div>

                  <div>
                    <Label htmlFor="duration_minutes" className="font-inter font-medium">
                      Duration (min)
                    </Label>
                    <Input id="duration_minutes" type="number" value={formData.duration_minutes} onChange={(e) => setFormData({ ...formData, duration_minutes: e.target.value })} placeholder="60" min="15" step="15" required />
                  </div>
                </div>

                <div>
                  <Label htmlFor="image_url" className="font-inter font-medium">
                    Service Image URL (Optional)
                  </Label>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <Input id="image_url" type="url" value={formData.image_url} onChange={(e) => setFormData({ ...formData, image_url: e.target.value })} placeholder="https://example.com/image.jpg or storage path" />

                    <div className="flex items-center space-x-2">
                      <label className="inline-flex items-center px-3 py-2 bg-luxury-cream rounded-md cursor-pointer border border-luxury-gold/20">
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleImageFile(e.target.files ? e.target.files[0] : undefined)}
                          disabled={uploadingImage}
                        />
                        <ImageIcon className="h-4 w-4 mr-2 text-luxury-gold" />
                        <span className="text-sm">{uploadingImage ? 'Uploading...' : 'Upload'}</span>
                      </label>

                      {formData.image_url && (
                        <button type="button" onClick={handleDeleteImage} className="inline-flex items-center px-3 py-2 bg-red-50 text-red-600 rounded-md border border-red-100">
                          <Trash2 className="h-4 w-4 mr-2" />
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  {imagePreviewUrl && (
                    <div className="mt-3">
                      <img src={imagePreviewUrl} alt="Preview" className="w-40 h-28 object-cover rounded-md shadow-sm" />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="discount_percentage" className="font-inter font-medium">
                      Discount % (Optional)
                    </Label>
                    <Input id="discount_percentage" type="number" value={formData.discount_percentage} onChange={(e) => setFormData({ ...formData, discount_percentage: e.target.value })} placeholder="0" min="0" max="100" />
                  </div>

                  <div>
                    <Label htmlFor="promotion_tag" className="font-inter font-medium">
                      Promotion Tag (Optional)
                    </Label>
                    <Input id="promotion_tag" value={formData.promotion_tag} onChange={(e) => setFormData({ ...formData, promotion_tag: e.target.value })} placeholder="e.g., LIMITED TIME, NEW, BESTSELLER" />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <input type="checkbox" id="is_featured" checked={formData.is_featured} onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })} className="w-4 h-4 text-luxury-gold border-luxury-gold/30 rounded focus:ring-luxury-gold" />
                  <Label htmlFor="is_featured" className="font-inter font-medium">
                    Feature this service (displays prominently)
                  </Label>
                </div>

                <div>
                  <Label htmlFor="booking_policy" className="font-inter font-medium">Booking Policy (Optional)</Label>
                  <Textarea id="booking_policy" value={formData.booking_policy} onChange={(e) => setFormData({ ...formData, booking_policy: e.target.value })} placeholder="Per-service booking policy or special rules" rows={3} />
                  <p className="text-sm text-luxury-black/70 mt-1">Leave blank to use the site-wide booking policy.</p>
                </div>

                <div className="flex justify-end space-x-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" className="btn-luxury">
                    {editingService ? "Update Service" : "Create Service"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>

      <CardContent>
        <div className="overflow-x-auto">
          {categories.map((cat) => {
            // Show featured services first within each category
            const servicesForCat = services
              .filter((s) => s.category === cat)
              .sort((a, b) => Number(!!b.is_featured) - Number(!!a.is_featured));
            if (servicesForCat.length === 0) return null;

            return (
              <div key={cat} className="mb-8">
                <h3 className="font-playfair text-xl text-luxury-black mb-3 capitalize">{cat.replace("_", " ")}</h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Service</TableHead>
                      <TableHead>Price Range</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {servicesForCat.map((service) => (
                      <TableRow key={service.id} className={service.is_featured ? 'bg-luxury-cream/40 ring-1 ring-luxury-gold/30' : ''}>
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 bg-luxury-gold/20 rounded-lg flex items-center justify-center">
                              <ImageIcon className="h-6 w-6 text-luxury-gold" />
                            </div>
                            <div>
                              <div className="font-medium font-inter">{service.name}</div>
                              {service.description && <div className="text-sm text-luxury-black/70 max-w-xs truncate">{service.description}</div>}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center text-luxury-gold font-semibold">
                            <DollarSign className="h-4 w-4 mr-1" />₵{service.price_min} - ₵{service.price_max}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <Clock className="h-4 w-4 mr-1 text-luxury-black/70" />{service.duration_minutes}min
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" onClick={() => toggleActiveStatus(service)} className={service.is_active ? "text-green-600" : "text-red-600"}>
                            <Badge variant={service.is_active ? "default" : "destructive"}>{service.is_active ? "Active" : "Inactive"}</Badge>
                          </Button>
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button variant="ghost" size="sm" onClick={() => handleEdit(service)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDelete(service.id)} className="text-red-600 hover:text-red-700">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            );
          })}

          {services.length === 0 && (
            <div className="text-center py-12">
              <ImageIcon className="h-12 w-12 text-luxury-gold/50 mx-auto mb-4" />
              <h3 className="font-playfair text-xl font-semibold text-luxury-black mb-2">No Services Yet</h3>
              <p className="font-inter text-luxury-black/70 mb-4">Start by creating your first service offering</p>
              <Button onClick={() => setShowCreateDialog(true)} className="btn-luxury">
                <Plus className="h-4 w-4 mr-2" />Create First Service
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ServicesManager;