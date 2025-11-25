import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Edit, Trash2, Image as ImageIcon, DollarSign, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Service {
  id: string;
  name: string;
  description: string;
  category: string;
  price_min: number;
  price_max: number;
  duration_minutes: number;
  image_url?: string;
  is_active: boolean;
  discount_percentage?: number;
  promotion_tag?: string;
  is_featured?: boolean;
  created_at: string;
}

const ServicesManager = () => {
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
  });

  const categories = [
    'makeup',
    'lashes', 
    'nails',
    'hair',
    'skincare',
    'massage',
    'waxing',
    'facial_treatments'
  ];

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching services:', error);
        return;
      }

      setServices(data || []);
    } catch (error) {
      console.error('Error fetching services:', error);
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
    });
    setEditingService(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const serviceData = {
      name: formData.name,
      description: formData.description,
      category: formData.category,
      price_min: parseInt(formData.price_min),
      price_max: parseInt(formData.price_max),
      duration_minutes: parseInt(formData.duration_minutes),
      image_url: formData.image_url || null,
      discount_percentage: formData.discount_percentage ? parseInt(formData.discount_percentage) : 0,
      promotion_tag: formData.promotion_tag || null,
      is_featured: formData.is_featured,
      is_active: true
    };

    try {
      if (editingService) {
        const { error } = await supabase
          .from('services')
          .update(serviceData)
          .eq('id', editingService.id);

        if (error) throw error;

        toast({
          title: "Service Updated",
          description: "Service has been updated successfully."
        });
      } else {
        const { error } = await supabase
          .from('services')
          .insert([serviceData]);

        if (error) throw error;

        toast({
          title: "Service Created",
          description: "New service has been created successfully."
        });
      }

      fetchServices();
      setShowCreateDialog(false);
      resetForm();
    } catch (error) {
      console.error('Error saving service:', error);
      toast({
        title: "Error",
        description: "Failed to save service. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleEdit = (service: Service) => {
    setEditingService(service);
    setFormData({
      name: service.name,
      description: service.description || "",
      category: service.category,
      price_min: service.price_min.toString(),
      price_max: service.price_max.toString(),
      duration_minutes: service.duration_minutes.toString(),
      image_url: service.image_url || "",
      discount_percentage: service.discount_percentage?.toString() || "",
      promotion_tag: service.promotion_tag || "",
      is_featured: service.is_featured || false,
    });
    setShowCreateDialog(true);
  };

  const handleDelete = async (serviceId: string) => {
    if (!confirm('Are you sure you want to delete this service?')) return;

    try {
      const { error } = await supabase
        .from('services')
        .delete()
        .eq('id', serviceId);

      if (error) throw error;

      toast({
        title: "Service Deleted",
        description: "Service has been deleted successfully."
      });

      fetchServices();
    } catch (error) {
      console.error('Error deleting service:', error);
      toast({
        title: "Error",
        description: "Failed to delete service. Please try again.",
        variant: "destructive"
      });
    }
  };

  const toggleActiveStatus = async (service: Service) => {
    try {
      const { error } = await supabase
        .from('services')
        .update({ is_active: !service.is_active })
        .eq('id', service.id);

      if (error) throw error;

      toast({
        title: "Status Updated",
        description: `Service has been ${!service.is_active ? 'activated' : 'deactivated'}.`
      });

      fetchServices();
    } catch (error) {
      console.error('Error updating service status:', error);
      toast({
        title: "Error",
        description: "Failed to update service status.",
        variant: "destructive"
      });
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
            <CardDescription className="font-inter">
              Create, edit and manage your beauty services
            </CardDescription>
          </div>
          <Dialog open={showCreateDialog} onOpenChange={(open) => {
            setShowCreateDialog(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button className="btn-luxury">
                <Plus className="h-4 w-4 mr-2" />
                Add Service
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="font-playfair">
                  {editingService ? 'Edit Service' : 'Create New Service'}
                </DialogTitle>
                <DialogDescription className="font-inter">
                  {editingService ? 'Update service details' : 'Add a new service to your offerings'}
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name" className="font-inter font-medium">Service Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Premium Facial"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="category" className="font-inter font-medium">Category</Label>
                    <Select 
                      value={formData.category} 
                      onValueChange={(value) => setFormData({ ...formData, category: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="description" className="font-inter font-medium">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe the service..."
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="price_min" className="font-inter font-medium">Min Price (₵)</Label>
                    <Input
                      id="price_min"
                      type="number"
                      value={formData.price_min}
                      onChange={(e) => setFormData({ ...formData, price_min: e.target.value })}
                      placeholder="50"
                      min="0"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="price_max" className="font-inter font-medium">Max Price (₵)</Label>
                    <Input
                      id="price_max"
                      type="number"
                      value={formData.price_max}
                      onChange={(e) => setFormData({ ...formData, price_max: e.target.value })}
                      placeholder="100"
                      min="0"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="duration_minutes" className="font-inter font-medium">Duration (min)</Label>
                    <Input
                      id="duration_minutes"
                      type="number"
                      value={formData.duration_minutes}
                      onChange={(e) => setFormData({ ...formData, duration_minutes: e.target.value })}
                      placeholder="60"
                      min="15"
                      step="15"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="image_url" className="font-inter font-medium">Service Image URL (Optional)</Label>
                  <Input
                    id="image_url"
                    type="url"
                    value={formData.image_url}
                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="discount_percentage" className="font-inter font-medium">Discount % (Optional)</Label>
                    <Input
                      id="discount_percentage"
                      type="number"
                      value={formData.discount_percentage}
                      onChange={(e) => setFormData({ ...formData, discount_percentage: e.target.value })}
                      placeholder="0"
                      min="0"
                      max="100"
                    />
                  </div>

                  <div>
                    <Label htmlFor="promotion_tag" className="font-inter font-medium">Promotion Tag (Optional)</Label>
                    <Input
                      id="promotion_tag"
                      value={formData.promotion_tag}
                      onChange={(e) => setFormData({ ...formData, promotion_tag: e.target.value })}
                      placeholder="e.g., LIMITED TIME, NEW, BESTSELLER"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="is_featured"
                    checked={formData.is_featured}
                    onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                    className="w-4 h-4 text-luxury-gold border-luxury-gold/30 rounded focus:ring-luxury-gold"
                  />
                  <Label htmlFor="is_featured" className="font-inter font-medium">
                    Feature this service (displays prominently)
                  </Label>
                </div>

                <div className="flex justify-end space-x-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" className="btn-luxury">
                    {editingService ? 'Update Service' : 'Create Service'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Service</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price Range</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {services.map((service) => (
                <TableRow key={service.id}>
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      {service.image_url ? (
                        <img 
                          src={service.image_url} 
                          alt={service.name}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-luxury-gold/20 rounded-lg flex items-center justify-center">
                          <ImageIcon className="h-6 w-6 text-luxury-gold" />
                        </div>
                      )}
                      <div>
                        <div className="font-medium font-inter">{service.name}</div>
                        {service.description && (
                          <div className="text-sm text-luxury-black/70 max-w-xs truncate">
                            {service.description}
                          </div>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {service.category.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center text-luxury-gold font-semibold">
                      <DollarSign className="h-4 w-4 mr-1" />
                      ₵{service.price_min} - ₵{service.price_max}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1 text-luxury-black/70" />
                      {service.duration_minutes}min
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleActiveStatus(service)}
                      className={service.is_active ? 'text-green-600' : 'text-red-600'}
                    >
                      <Badge variant={service.is_active ? "default" : "destructive"}>
                        {service.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </Button>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(service)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(service.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {services.length === 0 && (
            <div className="text-center py-12">
              <ImageIcon className="h-12 w-12 text-luxury-gold/50 mx-auto mb-4" />
              <h3 className="font-playfair text-xl font-semibold text-luxury-black mb-2">
                No Services Yet
              </h3>
              <p className="font-inter text-luxury-black/70 mb-4">
                Start by creating your first service offering
              </p>
              <Button 
                onClick={() => setShowCreateDialog(true)}
                className="btn-luxury"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create First Service
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ServicesManager;