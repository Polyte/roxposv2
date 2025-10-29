import { useState, useEffect, useRef } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Alert, AlertDescription } from "./ui/alert";
import { Progress } from "./ui/progress";
import { AppHeader } from "./AppHeader";
import { BarcodeScanner } from "./BarcodeScanner";
import { useNotifications } from "./NotificationSystem";
import { inventoryAPI, type InventoryItem } from "../utils/inventory-api";
import { cashierAPI } from "../utils/cashier-api";
import { type AppState, type SystemStatus } from "../utils/app-constants";
import { 
  PackageIcon, 
  PlusIcon, 
  EditIcon, 
  TrashIcon, 
  SearchIcon,
  ScanIcon,
  AlertTriangleIcon,
  RefreshCwIcon,
  DownloadIcon,
  BarChart3Icon,
  DollarSignIcon,
  CheckCircleIcon,
  XCircleIcon,
  LoaderIcon,
  Package2,
  Coffee,
  Sandwich,
  Droplets,
  Zap,
  Heart,
  GlassWater,
  Dumbbell,
  Croissant,
  Milk
} from "lucide-react";

interface StockInterfaceProps {
  onLogout: () => void;
  showHeader?: boolean;
}

interface NewItemForm {
  name: string;
  category: string;
  barcode: string;
  price: number;
  minStock: number;
  maxStock: number;
  currentStock: number;
  reorderLevel: number;
  supplier: string;
  description: string;
  icon: string;
  isActive: boolean;
}

const iconOptions = [
  { name: 'Package2', component: Package2 },
  { name: 'Coffee', component: Coffee },
  { name: 'Sandwich', component: Sandwich },
  { name: 'Droplets', component: Droplets },
  { name: 'Zap', component: Zap },
  { name: 'Heart', component: Heart },
  { name: 'GlassWater', component: GlassWater },
  { name: 'Dumbbell', component: Dumbbell },
  { name: 'Croissant', component: Croissant },
  { name: 'Milk', component: Milk }
];

const categories = [
  'Beverages',
  'Food',
  'Snacks',
  'Household',
  'Personal Care',
  'Electronics',
  'Office Supplies',
  'Health & Beauty',
  'Automotive',
  'General'
];

export function StockInterface({ onLogout, showHeader = true }: StockInterfaceProps) {
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<InventoryItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [isLoading, setIsLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showBarcodeScanner, setShowBarcodeScanner] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [inventoryStats, setInventoryStats] = useState({
    totalItems: 0,
    totalValue: 0,
    lowStockCount: 0,
    outOfStockCount: 0
  });

  const [newItem, setNewItem] = useState<NewItemForm>({
    name: "",
    category: "General",
    barcode: "",
    price: 0,
    minStock: 10,
    maxStock: 100,
    currentStock: 0,
    reorderLevel: 20,
    supplier: "",
    description: "",
    icon: "Package2",
    isActive: true
  });

  const barcodeInputRef = useRef<HTMLInputElement>(null);
  const { addNotification } = useNotifications();

  // Create app state for header
  const appState: AppState = {
    currentRole: 'stock',
    isLoading: false,
    user: {
      id: 'stock-1',
      name: localStorage.getItem('roxton-pos-user') ? JSON.parse(localStorage.getItem('roxton-pos-user')!).name || 'Stock Manager' : 'Stock Manager',
      role: 'stock',
      email: 'stock@roxtonpos.co.za',
      permissions: ['inventory_management', 'stock_control'],
      isActive: true
    }
  };

  const systemStatus: SystemStatus = {
    isOnline: true,
    serverHealth: 'excellent',
    systemLoad: Math.floor(Math.random() * 15) + 5,
    lastSync: new Date(),
    activeSessions: 1,
    pendingTasks: 3
  };

  // Load inventory items using the inventory API
  const loadInventoryItems = async () => {
    try {
      setIsLoading(true);
      console.log('Loading inventory items...');
      
      const response = await inventoryAPI.getInventoryItems();
      
      if (response.success && response.data) {
        setInventoryItems(response.data);
        
        // Calculate stats
        const stats = {
          totalItems: response.data.length,
          totalValue: response.data.reduce((sum, item) => sum + (item.currentStock * (item.unitPrice || 0)), 0),
          lowStockCount: response.data.filter(item => item.currentStock <= item.minStock).length,
          outOfStockCount: response.data.filter(item => item.currentStock === 0).length
        };
        setInventoryStats(stats);
        
        addNotification({
          type: 'success',
          title: 'Inventory Loaded',
          message: `${response.data.length} items synchronized successfully`,
          duration: 3000
        });
      } else {
        throw new Error(response.error || 'Failed to load inventory');
      }
    } catch (error) {
      console.error('Error loading inventory items:', error);
      addNotification({
        type: 'error',
        title: 'Loading Failed',
        message: 'Unable to load inventory. Please try again.',
        duration: 5000
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Add new inventory item using the inventory API
  const addInventoryItem = async () => {
    if (!newItem.name || !newItem.category || newItem.price <= 0) {
      addNotification({
        type: 'error',
        title: 'Invalid Item',
        message: 'Please fill in all required fields with valid values',
        duration: 4000
      });
      return;
    }

    try {
      console.log('Creating new inventory item:', newItem);
      
      const response = await inventoryAPI.createInventoryItem({
        name: newItem.name,
        category: newItem.category,
        barcode: newItem.barcode,
        price: newItem.price,
        minStock: newItem.minStock,
        maxStock: newItem.maxStock,
        currentStock: newItem.currentStock,
        reorderLevel: newItem.reorderLevel,
        supplier: newItem.supplier,
        description: newItem.description,
        icon: newItem.icon,
        isActive: newItem.isActive
      });
      
      if (response.success) {
        await loadInventoryItems();
        setShowAddDialog(false);
        setNewItem({
          name: "",
          category: "General",
          barcode: "",
          price: 0,
          minStock: 10,
          maxStock: 100,
          currentStock: 0,
          reorderLevel: 20,
          supplier: "",
          description: "",
          icon: "Package2",
          isActive: true
        });
        
        addNotification({
          type: 'success',
          title: 'Item Added',
          message: `${newItem.name} has been added to inventory`,
          duration: 4000
        });
      } else {
        throw new Error(response.error || 'Failed to create item');
      }
    } catch (error) {
      console.error('Error adding inventory item:', error);
      addNotification({
        type: 'error',
        title: 'Add Failed',
        message: 'Unable to add item. Please try again.',
        duration: 5000
      });
    }
  };

  // Handle barcode scanning
  const handleBarcodeScanning = async (barcode: string) => {
    if (!barcode.trim()) return;

    try {
      setIsScanning(true);
      
      // Check if item already exists
      const existingItem = inventoryItems.find(item => item.barcode === barcode);
      if (existingItem) {
        addNotification({
          type: 'warning',
          title: 'Item Already Exists',
          message: `${existingItem.name} is already in inventory`,
          duration: 4000
        });
        setShowBarcodeScanner(false);
        return;
      }

      // Try to get product info from barcode using cashier API
      const response = await cashierAPI.getProductByBarcode(barcode);
      
      if (response.success && response.data) {
        setNewItem({
          ...newItem,
          name: response.data.name,
          barcode: barcode,
          price: response.data.price,
          category: response.data.category,
          description: response.data.description,
          icon: response.data.icon || "Package2"
        });
        setShowBarcodeScanner(false);
        setShowAddDialog(true);
        
        addNotification({
          type: 'success',
          title: 'Product Found',
          message: 'Product details loaded from barcode scan',
          duration: 3000
        });
      } else {
        // New product - just set barcode
        setNewItem({ ...newItem, barcode: barcode });
        setShowBarcodeScanner(false);
        setShowAddDialog(true);
        
        addNotification({
          type: 'info',
          title: 'New Product',
          message: 'Please fill in the product details',
          duration: 3000
        });
      }
    } catch (error) {
      console.error('Error processing barcode scan:', error);
      addNotification({
        type: 'error',
        title: 'Scan Failed',
        message: 'Unable to process barcode scan',
        duration: 4000
      });
    } finally {
      setIsScanning(false);
    }
  };

  // Filter and sort items
  useEffect(() => {
    let filtered = inventoryItems;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.barcode && item.barcode.includes(searchTerm))
      );
    }

    // Filter by category
    if (selectedCategory !== "all") {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }

    // Sort items
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "category":
          return a.category.localeCompare(b.category);
        case "stock":
          return b.currentStock - a.currentStock;
        case "value":
          return (b.currentStock * (b.unitPrice || 0)) - (a.currentStock * (a.unitPrice || 0));
        default:
          return 0;
      }
    });

    setFilteredItems(filtered);
  }, [inventoryItems, searchTerm, selectedCategory, sortBy]);

  // Load data on mount
  useEffect(() => {
    loadInventoryItems();
  }, []);

  // Update time
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    
    return () => clearInterval(interval);
  }, []);

  const getIconComponent = (iconName: string) => {
    const iconOption = iconOptions.find(opt => opt.name === iconName);
    return iconOption ? iconOption.component : Package2;
  };

  const getStockStatus = (item: InventoryItem) => {
    if (item.currentStock === 0) {
      return { status: 'out-of-stock', color: 'text-red-600', bg: 'bg-red-100', label: 'Out of Stock' };
    } else if (item.currentStock <= item.minStock) {
      return { status: 'low-stock', color: 'text-orange-600', bg: 'bg-orange-100', label: 'Low Stock' };
    } else if (item.currentStock <= item.reorderLevel) {
      return { status: 'reorder', color: 'text-yellow-600', bg: 'bg-yellow-100', label: 'Reorder Soon' };
    } else {
      return { status: 'in-stock', color: 'text-green-600', bg: 'bg-green-100', label: 'In Stock' };
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="container-optimized px-6 py-8">
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-6 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
              <LoaderIcon className="w-10 h-10 text-blue-600 dark:text-blue-400 animate-spin" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Loading Inventory System</h3>
            <p className="text-gray-600 dark:text-gray-400">Synchronizing stock data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="relative z-10">
        {/* Conditional Header */}
        {showHeader && (
          <AppHeader 
            appState={appState}
            systemStatus={systemStatus}
            currentTime={currentTime}
            onLogout={onLogout}
          />
        )}

        <div className="container-optimized px-6 py-8">
          <Tabs defaultValue="inventory" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4 bg-white dark:bg-gray-800 shadow-sm p-1 h-14">
              <TabsTrigger value="inventory" className="flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                <PackageIcon className="w-4 h-4" />
                Inventory
              </TabsTrigger>
              <TabsTrigger value="add-items" className="flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                <PlusIcon className="w-4 h-4" />
                Add Items
              </TabsTrigger>
              <TabsTrigger value="analytics" className="flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                <BarChart3Icon className="w-4 h-4" />
                Analytics
              </TabsTrigger>
              <TabsTrigger value="reports" className="flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                <DownloadIcon className="w-4 h-4" />
                Reports
              </TabsTrigger>
            </TabsList>

            {/* Inventory Tab */}
            <TabsContent value="inventory" className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="border shadow-sm">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Items</p>
                        <p className="text-3xl font-bold text-gray-900 dark:text-white">{inventoryStats.totalItems}</p>
                      </div>
                      <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                        <PackageIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border shadow-sm">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Inventory Value</p>
                        <p className="text-3xl font-bold text-gray-900 dark:text-white">R{inventoryStats.totalValue.toFixed(2)}</p>
                      </div>
                      <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                        <DollarSignIcon className="w-6 h-6 text-green-600 dark:text-green-400" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border shadow-sm">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Low Stock</p>
                        <p className="text-3xl font-bold text-gray-900 dark:text-white">{inventoryStats.lowStockCount}</p>
                      </div>
                      <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-lg">
                        <AlertTriangleIcon className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border shadow-sm">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Out of Stock</p>
                        <p className="text-3xl font-bold text-gray-900 dark:text-white">{inventoryStats.outOfStockCount}</p>
                      </div>
                      <div className="p-3 bg-red-100 dark:bg-red-900 rounded-lg">
                        <XCircleIcon className="w-6 h-6 text-red-600 dark:text-red-400" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Controls */}
              <Card className="border shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <SearchIcon className="w-5 h-5" />
                    Inventory Management
                    <Button
                      onClick={loadInventoryItems}
                      variant="outline"
                      size="sm"
                      className="ml-auto"
                    >
                      <RefreshCwIcon className="w-4 h-4 mr-2" />
                      Refresh
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col lg:flex-row gap-4">
                    <div className="flex-1">
                      <Input
                        placeholder="Search inventory items..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="h-10"
                      />
                    </div>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger className="lg:w-48 h-10">
                        <SelectValue placeholder="All Categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories.map(category => (
                          <SelectItem key={category} value={category}>{category}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger className="lg:w-48 h-10">
                        <SelectValue placeholder="Sort By" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="name">Name</SelectItem>
                        <SelectItem value="category">Category</SelectItem>
                        <SelectItem value="stock">Stock Level</SelectItem>
                        <SelectItem value="value">Value</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* Inventory Table */}
              <Card className="border shadow-sm">
                <CardHeader className="bg-gray-50 dark:bg-gray-800">
                  <CardTitle className="flex items-center gap-2">
                    <PackageIcon className="w-5 h-5" />
                    Inventory Items ({filteredItems.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50 dark:bg-gray-800">
                          <TableHead className="py-3">Product</TableHead>
                          <TableHead className="py-3">Category</TableHead>
                          <TableHead className="py-3">Stock Level</TableHead>
                          <TableHead className="py-3">Status</TableHead>
                          <TableHead className="py-3">Value</TableHead>
                          <TableHead className="py-3">Last Updated</TableHead>
                          <TableHead className="py-3">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredItems.map((item) => {
                          const IconComponent = getIconComponent(item.icon || 'Package2');
                          const stockStatus = getStockStatus(item);
                          
                          return (
                            <TableRow key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 border-b">
                              <TableCell className="py-4">
                                <div className="flex items-center gap-3">
                                  <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                                    <IconComponent className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                  </div>
                                  <div>
                                    <p className="font-semibold text-gray-900 dark:text-white">{item.name}</p>
                                    <p className="text-sm text-gray-500">{item.barcode}</p>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell className="py-4">
                                <Badge variant="secondary" className="bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                                  {item.category}
                                </Badge>
                              </TableCell>
                              <TableCell className="py-4">
                                <div className="space-y-1">
                                  <div className="flex items-center justify-between">
                                    <span className="text-lg font-bold text-gray-900 dark:text-white">
                                      {item.currentStock}
                                    </span>
                                    <span className="text-sm text-gray-500">
                                      / {item.maxStock}
                                    </span>
                                  </div>
                                  <Progress 
                                    value={(item.currentStock / item.maxStock) * 100} 
                                    className="h-2"
                                  />
                                </div>
                              </TableCell>
                              <TableCell className="py-4">
                                <Badge className={`${stockStatus.bg} ${stockStatus.color}`}>
                                  {stockStatus.label}
                                </Badge>
                              </TableCell>
                              <TableCell className="py-4">
                                <div className="space-y-1">
                                  <p className="font-bold text-green-600">
                                    R{((item.unitPrice || 0) * item.currentStock).toFixed(2)}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    @ R{(item.unitPrice || 0).toFixed(2)} each
                                  </p>
                                </div>
                              </TableCell>
                              <TableCell className="py-4 text-gray-600 dark:text-gray-400">
                                {item.lastUpdated}
                              </TableCell>
                              <TableCell className="py-4">
                                <div className="flex gap-2">
                                  <Button size="sm" variant="outline" className="hover:bg-blue-50">
                                    <EditIcon className="w-4 h-4" />
                                  </Button>
                                  <Button size="sm" variant="outline" className="text-red-600 hover:bg-red-50">
                                    <TrashIcon className="w-4 h-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Add Items Tab */}
            <TabsContent value="add-items" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Barcode Scanner */}
                <Card className="border shadow-sm">
                  <CardHeader className="bg-gray-50 dark:bg-gray-800">
                    <CardTitle className="flex items-center gap-2">
                      <ScanIcon className="w-5 h-5" />
                      Barcode Scanner
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Scan product barcodes to automatically add items to inventory
                    </p>
                    
                    <Button
                      onClick={() => setShowBarcodeScanner(true)}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white h-12"
                      disabled={isScanning}
                    >
                      <ScanIcon className="w-5 h-5 mr-2" />
                      Start Camera Scanner
                    </Button>

                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-gray-300 dark:border-gray-700" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-white dark:bg-gray-900 px-2 text-gray-500">Or</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Input
                        ref={barcodeInputRef}
                        placeholder="Enter barcode manually..."
                        className="flex-1 h-10"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            const value = (e.target as HTMLInputElement).value;
                            if (value) {
                              handleBarcodeScanning(value);
                              (e.target as HTMLInputElement).value = '';
                            }
                          }
                        }}
                      />
                      <Button
                        variant="outline"
                        className="h-10"
                        onClick={() => {
                          const value = barcodeInputRef.current?.value;
                          if (value) {
                            handleBarcodeScanning(value);
                            if (barcodeInputRef.current) {
                              barcodeInputRef.current.value = '';
                            }
                          }
                        }}
                      >
                        <CheckCircleIcon className="w-5 h-5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Quick Add Form */}
                <Card className="border shadow-sm">
                  <CardHeader className="bg-gray-50 dark:bg-gray-800">
                    <CardTitle className="flex items-center gap-2">
                      <PlusIcon className="w-5 h-5" />
                      Quick Add Item
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="quickName">Product Name *</Label>
                        <Input
                          id="quickName"
                          placeholder="Enter product name"
                          value={newItem.name}
                          onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                          className="h-10"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="quickCategory">Category</Label>
                        <Select value={newItem.category} onValueChange={(value) => setNewItem({ ...newItem, category: value })}>
                          <SelectTrigger className="h-10">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map(category => (
                              <SelectItem key={category} value={category}>{category}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="quickBarcode">Barcode *</Label>
                        <Input
                          id="quickBarcode"
                          placeholder="Product barcode"
                          value={newItem.barcode}
                          onChange={(e) => setNewItem({ ...newItem, barcode: e.target.value })}
                          className="h-10"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="quickPrice">Unit Price *</Label>
                        <Input
                          id="quickPrice"
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          value={newItem.price || ''}
                          onChange={(e) => setNewItem({ ...newItem, price: parseFloat(e.target.value) || 0 })}
                          className="h-10"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="quickStock">Current Stock</Label>
                        <Input
                          id="quickStock"
                          type="number"
                          min="0"
                          placeholder="0"
                          value={newItem.currentStock || ''}
                          onChange={(e) => setNewItem({ ...newItem, currentStock: parseInt(e.target.value) || 0 })}
                          className="h-10"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="quickMinStock">Min Stock</Label>
                        <Input
                          id="quickMinStock"
                          type="number"
                          min="0"
                          placeholder="10"
                          value={newItem.minStock || ''}
                          onChange={(e) => setNewItem({ ...newItem, minStock: parseInt(e.target.value) || 10 })}
                          className="h-10"
                        />
                      </div>
                    </div>
                    
                    <Button
                      onClick={addInventoryItem}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white h-10"
                    >
                      <PlusIcon className="w-5 h-5 mr-2" />
                      Add to Inventory
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Analytics Tab */}
            <TabsContent value="analytics" className="space-y-6">
              <Card className="border shadow-sm">
                <CardHeader className="bg-gray-50 dark:bg-gray-800">
                  <CardTitle>Inventory Analytics</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <p className="text-gray-600 dark:text-gray-400">Analytics features coming soon...</p>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Reports Tab */}
            <TabsContent value="reports" className="space-y-6">
              <Card className="border shadow-sm">
                <CardHeader className="bg-gray-50 dark:bg-gray-800">
                  <CardTitle>Inventory Reports</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <p className="text-gray-600 dark:text-gray-400">Reporting features coming soon...</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Barcode Scanner Dialog */}
      <Dialog open={showBarcodeScanner} onOpenChange={setShowBarcodeScanner}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Scan Barcode</DialogTitle>
            <DialogDescription>
              Use your camera to scan product barcodes
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <BarcodeScanner
              onScan={(barcode) => {
                handleBarcodeScanning(barcode);
                setShowBarcodeScanner(false);
              }}
              onClose={() => setShowBarcodeScanner(false)}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Item Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Add Inventory Item</DialogTitle>
            <DialogDescription>
              Add a new item to your inventory
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Product Name *</Label>
              <Input
                id="name"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select value={newItem.category} onValueChange={(value) => setNewItem({ ...newItem, category: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(category => (
                    <SelectItem key={category} value={category}>{category}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="barcode">Barcode</Label>
              <Input
                id="barcode"
                value={newItem.barcode}
                onChange={(e) => setNewItem({ ...newItem, barcode: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="price">Unit Price *</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={newItem.price || ''}
                onChange={(e) => setNewItem({ ...newItem, price: parseFloat(e.target.value) || 0 })}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="currentStock">Current Stock</Label>
              <Input
                id="currentStock"
                type="number"
                min="0"
                value={newItem.currentStock || ''}
                onChange={(e) => setNewItem({ ...newItem, currentStock: parseInt(e.target.value) || 0 })}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="minStock">Min Stock</Label>
              <Input
                id="minStock"
                type="number"
                min="0"
                value={newItem.minStock || ''}
                onChange={(e) => setNewItem({ ...newItem, minStock: parseInt(e.target.value) || 10 })}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="maxStock">Max Stock</Label>
              <Input
                id="maxStock"
                type="number"
                min="0"
                value={newItem.maxStock || ''}
                onChange={(e) => setNewItem({ ...newItem, maxStock: parseInt(e.target.value) || 100 })}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="reorderLevel">Reorder Level</Label>
              <Input
                id="reorderLevel"
                type="number"
                min="0"
                value={newItem.reorderLevel || ''}
                onChange={(e) => setNewItem({ ...newItem, reorderLevel: parseInt(e.target.value) || 20 })}
              />
            </div>
          </div>
          
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              Cancel
            </Button>
            <Button onClick={addInventoryItem} className="bg-blue-600 hover:bg-blue-700 text-white">
              Add Item
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
