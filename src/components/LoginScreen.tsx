import { useState } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { UserIcon, ShieldIcon, CrownIcon, PackageIcon, SparklesIcon, StoreIcon, ClipboardCheckIcon, ServerIcon, ScanFace } from "lucide-react";
import { FacialRecognition } from './FacialRecognition';

interface LoginScreenProps {
  onRoleSelect: (role: string) => void;
}

export function LoginScreen({ onRoleSelect }: LoginScreenProps) {
  const [showFaceLogin, setShowFaceLogin] = useState(false);

  // Handle face login success
  const handleFaceLoginSuccess = (userData?: { id: string; role: string; name: string }) => {
    if (userData) {
      console.log('Face login successful:', userData);
      onRoleSelect(userData.role);
    }
  };

  // Show facial recognition screen
  if (showFaceLogin) {
    return (
      <FacialRecognition
        mode="login"
        onSuccess={handleFaceLoginSuccess}
        onCancel={() => setShowFaceLogin(false)}
      />
    );
  }

  const roles = [
    {
      id: 'cashier',
      title: 'Cashier',
      description: 'Process sales transactions and customer payments',
      icon: UserIcon,
      gradient: 'gradient-primary',
      shadowColor: 'shadow-blue-500/30',
      delay: 100
    },
    {
      id: 'admin',
      title: 'Administrator',
      description: 'Manage users, settings and system configuration',
      icon: ShieldIcon,
      gradient: 'gradient-danger',
      shadowColor: 'shadow-red-500/30',
      delay: 200
    },
    {
      id: 'manager',
      title: 'Manager',
      description: 'Access reports, analytics and business insights',
      icon: CrownIcon,
      gradient: 'gradient-accent',
      shadowColor: 'shadow-purple-500/30',
      delay: 300
    },
    {
      id: 'supervisor',
      title: 'Supervisor',
      description: 'Oversee staff performance and stock operations',
      icon: ClipboardCheckIcon,
      gradient: 'gradient-warning',
      shadowColor: 'shadow-orange-500/30',
      delay: 400
    },
    {
      id: 'multitenant_manager',
      title: 'System Manager',
      description: 'Oversee all tenants, vendors, and system operations',
      icon: ServerIcon,
      gradient: 'gradient-danger',
      shadowColor: 'shadow-red-500/30',
      delay: 500
    },
    {
      id: 'stock',
      title: 'Stock Controller',
      description: 'Manage inventory, stock levels and warehouse operations',
      icon: PackageIcon,
      gradient: 'gradient-secondary',
      shadowColor: 'shadow-green-500/30',
      delay: 600
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4 relative">
      <div className="container-optimized relative z-10 max-w-6xl">
        {/* Header Section */}
        <div className="text-center mb-16 animate-slide-up">
          <div className="flex items-center justify-center mb-8">
            <div className="relative">
              <div className="p-6 bg-white rounded-3xl shadow-lg">
                <StoreIcon className="w-16 h-16 text-blue-600" />
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            <h1 className="text-6xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 bg-clip-text text-transparent">
              Roxton POS Pro
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed animate-fade-in">
              Welcome to your comprehensive Point of Sale solution. Choose your role to access your personalized dashboard and begin managing your business with ease.
            </p>
            <div className="flex items-center justify-center gap-2 text-sm text-gray-500 animate-fade-in">
              <SparklesIcon className="w-4 h-4" />
              <span>Powered by Advanced Technology</span>
              <SparklesIcon className="w-4 h-4" />
            </div>
          </div>
        </div>
        
        {/* Role Selection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-6">
          {roles.map((role) => {
            const IconComponent = role.icon;
            return (
              <Card 
                key={role.id} 
                className="group cursor-pointer glass-card border-0 hover-lift relative overflow-hidden"
                onClick={() => onRoleSelect(role.id)}
              >
                {/* Animated background gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-gray-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <CardHeader className="text-center pb-4 relative z-10">
                  <div className={`w-24 h-24 rounded-2xl ${role.gradient} flex items-center justify-center mx-auto mb-6 shadow-luxury group-hover:scale-110 transition-all duration-500 relative overflow-hidden`}>
                    <IconComponent className="w-12 h-12 text-white relative z-10" />
                    <div className="absolute inset-0 bg-white/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </div>
                  
                  <CardTitle className="text-2xl mb-3 group-hover:text-blue-600 transition-colors duration-300 font-semibold">
                    {role.title}
                  </CardTitle>
                  <CardDescription className="text-base leading-relaxed text-gray-600 group-hover:text-gray-700 transition-colors duration-300">
                    {role.description}
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="pt-0 relative z-10 m-[10px] mx-[10px] my-[20px]">
                  <Button 
                    className={`w-full ${role.gradient} text-white shadow-luxury hover:shadow-premium transition-all duration-500 px-6 py-5 text-base font-medium relative overflow-hidden group/button`}
                  >
                    <span className="relative z-10">Access {role.title} Portal</span>
                    <div className="absolute inset-0 bg-white/20 transform scale-x-0 group-hover/button:scale-x-100 transition-transform duration-500 origin-left"></div>
                  </Button>
                </CardContent>
                
                {/* Hover effect overlay */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/10 to-transparent rounded-full transform translate-x-16 -translate-y-16 group-hover:translate-x-8 group-hover:-translate-y-8 transition-transform duration-700"></div>
              </Card>
            );
          })}
        </div>
        
        {/* Facial Recognition Option */}
        <div className="mt-12 text-center">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 text-gray-600">
                Or use enhanced security
              </span>
            </div>
          </div>

          <div className="mt-6">
            <Button
              onClick={() => setShowFaceLogin(true)}
              className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-6 text-lg shadow-luxury hover:shadow-premium transition-all duration-500"
            >
              <ScanFace className="w-6 h-6 mr-3" />
              Login with Face Recognition
            </Button>
            <p className="text-sm text-gray-500 mt-3">
              Fast and secure cashier authentication
            </p>
          </div>
        </div>

        {/* Footer Section */}
        <div className="text-center mt-16 space-y-4 animate-fade-in" style={{ animationDelay: '1s' }}>
          <div className="flex items-center justify-center gap-6 text-gray-500 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>Secure</span>
            </div>
            <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
              <span>Reliable</span>
            </div>
            <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
              <span>Professional</span>
            </div>
          </div>
          
          <p className="text-gray-400 text-sm max-w-md mx-auto">
            Optimized for South African businesses • ZAR Currency Support • VAT Compliant
          </p>
        </div>
      </div>
    </div>
  );
}