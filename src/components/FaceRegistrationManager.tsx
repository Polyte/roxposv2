import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { ScanFace, Trash2, UserPlus, CheckCircle } from 'lucide-react';
import { FacialRecognition } from './FacialRecognition';
import { toast } from 'sonner@2.0.3';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface RegisteredFace {
  userId: string;
  name: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export function FaceRegistrationManager() {
  const [registeredFaces, setRegisteredFaces] = useState<RegisteredFace[]>([]);
  const [showRegistration, setShowRegistration] = useState(false);
  const [newUser, setNewUser] = useState({
    userId: '',
    name: '',
    role: 'cashier'
  });
  const [isLoading, setIsLoading] = useState(false);

  // Load registered faces
  useEffect(() => {
    loadRegisteredFaces();
  }, []);

  const loadRegisteredFaces = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-ca72a349/face-auth`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      const result = await response.json();
      
      if (result.success) {
        setRegisteredFaces(result.data || []);
      }
    } catch (error) {
      console.error('Error loading registered faces:', error);
      toast.error('Failed to load registered faces');
    }
  };

  const handleRegistrationSuccess = () => {
    setShowRegistration(false);
    setNewUser({ userId: '', name: '', role: 'cashier' });
    loadRegisteredFaces();
    toast.success('Face registered successfully!');
  };

  const handleDeleteFace = async (userId: string) => {
    if (!confirm(`Are you sure you want to delete face registration for user ${userId}?`)) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-ca72a349/face-auth/${userId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      const result = await response.json();

      if (result.success) {
        toast.success('Face registration deleted');
        loadRegisteredFaces();
      } else {
        toast.error('Failed to delete face registration');
      }
    } catch (error) {
      console.error('Error deleting face:', error);
      toast.error('Failed to delete face registration');
    } finally {
      setIsLoading(false);
    }
  };

  const canStartRegistration = newUser.userId && newUser.name && newUser.role;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ScanFace className="w-6 h-6 text-purple-600" />
            Face Registration Management
          </CardTitle>
          <CardDescription>
            Register and manage facial recognition for enhanced cashier security
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* New Registration Form */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 space-y-4">
            <h3 className="font-semibold text-blue-900">Register New User</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="userId">User ID</Label>
                <Input
                  id="userId"
                  placeholder="e.g., cashier_001"
                  value={newUser.userId}
                  onChange={(e) => setNewUser({ ...newUser, userId: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., John Doe"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Select value={newUser.role} onValueChange={(value) => setNewUser({ ...newUser, role: value })}>
                  <SelectTrigger id="role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cashier">Cashier</SelectItem>
                    <SelectItem value="admin">Administrator</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="supervisor">Supervisor</SelectItem>
                    <SelectItem value="stock">Stock Controller</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button
              onClick={() => setShowRegistration(true)}
              disabled={!canStartRegistration}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              Start Face Registration
            </Button>
          </div>

          {/* Registered Faces List */}
          <div>
            <h3 className="font-semibold mb-4">Registered Users ({registeredFaces.length})</h3>
            
            {registeredFaces.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
                <ScanFace className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No users registered yet</p>
                <p className="text-sm text-gray-500 mt-2">Register a user above to get started</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {registeredFaces.map((face) => (
                  <Card key={face.userId} className="border border-gray-200">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            <h4 className="font-semibold">{face.name}</h4>
                          </div>
                          <p className="text-sm text-gray-600">ID: {face.userId}</p>
                          <p className="text-sm text-gray-600 capitalize">Role: {face.role}</p>
                          <p className="text-xs text-gray-500 mt-2">
                            Registered: {new Date(face.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteFace(face.userId)}
                          disabled={isLoading}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Registration Dialog */}
      <Dialog open={showRegistration} onOpenChange={setShowRegistration}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden">
          <DialogHeader className="sr-only">
            <DialogTitle>Face Registration</DialogTitle>
            <DialogDescription>Register facial recognition for {newUser.name}</DialogDescription>
          </DialogHeader>
          <FacialRecognition
            mode="register"
            userId={newUser.userId}
            userRole={newUser.role}
            onSuccess={handleRegistrationSuccess}
            onCancel={() => setShowRegistration(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
