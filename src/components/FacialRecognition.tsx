import { useEffect, useRef, useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Camera, CheckCircle, XCircle, Loader2, UserCheck } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

// Face-api.js types
declare global {
  interface Window {
    faceapi: any;
  }
}

interface FacialRecognitionProps {
  mode: 'register' | 'login';
  userId?: string;
  userRole?: string;
  onSuccess: (userData?: { id: string; role: string; name: string }) => void;
  onCancel: () => void;
}

export function FacialRecognition({ mode, userId, userRole, onSuccess, onCancel }: FacialRecognitionProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [detectionStatus, setDetectionStatus] = useState<'idle' | 'detecting' | 'success' | 'error'>('idle');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const detectionIntervalRef = useRef<number | null>(null);

  // Load face-api models
  useEffect(() => {
    const loadModels = async () => {
      try {
        const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model';
        
        if (!window.faceapi) {
          // Dynamically load face-api.js library
          const script = document.createElement('script');
          script.src = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/dist/face-api.min.js';
          script.async = true;
          
          await new Promise((resolve, reject) => {
            script.onload = resolve;
            script.onerror = reject;
            document.body.appendChild(script);
          });
        }

        // Load optimized models for performance
        await Promise.all([
          window.faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          window.faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODEL_URL),
          window.faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
        ]);

        setIsModelLoaded(true);
        console.log('Face recognition models loaded successfully');
      } catch (error) {
        console.error('Error loading face recognition models:', error);
        toast.error('Failed to load face recognition models');
      }
    };

    loadModels();

    return () => {
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current);
      }
    };
  }, []);

  // Start camera
  useEffect(() => {
    if (!isModelLoaded) return;

    const startCamera = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: 'user'
          }
        });

        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          setStream(mediaStream);
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        toast.error('Failed to access camera. Please ensure camera permissions are granted.');
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isModelLoaded]);

  // Detect and process face
  const detectFace = async () => {
    if (!videoRef.current || !canvasRef.current || !window.faceapi) return null;

    const options = new window.faceapi.TinyFaceDetectorOptions({
      inputSize: 224,
      scoreThreshold: 0.5
    });

    const detection = await window.faceapi
      .detectSingleFace(videoRef.current, options)
      .withFaceLandmarks(true)
      .withFaceDescriptor();

    // Draw detection on canvas
    if (detection && canvasRef.current) {
      const dims = window.faceapi.matchDimensions(canvasRef.current, videoRef.current, true);
      const resizedDetection = window.faceapi.resizeResults(detection, dims);
      
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        window.faceapi.draw.drawDetections(canvasRef.current, resizedDetection);
        window.faceapi.draw.drawFaceLandmarks(canvasRef.current, resizedDetection);
      }
    }

    return detection;
  };

  // Register face
  const handleRegister = async () => {
    setIsProcessing(true);
    setDetectionStatus('detecting');

    try {
      const detection = await detectFace();

      if (!detection) {
        setDetectionStatus('error');
        toast.error('No face detected. Please ensure your face is clearly visible.');
        setIsProcessing(false);
        return;
      }

      // Store face descriptor
      const descriptor = Array.from(detection.descriptor);
      
      // Save to backend
      const response = await fetch(
        `https://${import.meta.env.VITE_SUPABASE_PROJECT_ID || 'your-project'}.supabase.co/functions/v1/make-server-ca72a349/face-auth/register`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY || ''}`
          },
          body: JSON.stringify({
            userId: userId || `user_${Date.now()}`,
            role: userRole || 'cashier',
            descriptor
          })
        }
      );

      const result = await response.json();

      if (result.success) {
        setDetectionStatus('success');
        toast.success('Face registered successfully!');
        setTimeout(() => {
          onSuccess();
        }, 1500);
      } else {
        throw new Error(result.error || 'Failed to register face');
      }
    } catch (error) {
      console.error('Error registering face:', error);
      setDetectionStatus('error');
      toast.error('Failed to register face. Please try again.');
      setIsProcessing(false);
    }
  };

  // Login with face
  const handleLogin = async () => {
    setIsProcessing(true);
    setDetectionStatus('detecting');

    try {
      const detection = await detectFace();

      if (!detection) {
        setDetectionStatus('error');
        toast.error('No face detected. Please ensure your face is clearly visible.');
        setIsProcessing(false);
        return;
      }

      // Get face descriptor
      const descriptor = Array.from(detection.descriptor);

      // Verify with backend
      const response = await fetch(
        `https://${import.meta.env.VITE_SUPABASE_PROJECT_ID || 'your-project'}.supabase.co/functions/v1/make-server-ca72a349/face-auth/verify`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY || ''}`
          },
          body: JSON.stringify({ descriptor })
        }
      );

      const result = await response.json();

      if (result.success && result.data) {
        setDetectionStatus('success');
        toast.success(`Welcome back, ${result.data.name || 'User'}!`);
        setTimeout(() => {
          onSuccess(result.data);
        }, 1500);
      } else {
        throw new Error('Face not recognized');
      }
    } catch (error) {
      console.error('Error verifying face:', error);
      setDetectionStatus('error');
      toast.error('Face not recognized. Please try again or use role selection.');
      setIsProcessing(false);
    }
  };

  // Auto-detect for visual feedback
  useEffect(() => {
    if (!isModelLoaded || isProcessing) return;

    detectionIntervalRef.current = window.setInterval(async () => {
      await detectFace();
    }, 500);

    return () => {
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current);
      }
    };
  }, [isModelLoaded, isProcessing]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl glass-card border-0">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="p-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full">
              <Camera className="w-12 h-12 text-white" />
            </div>
          </div>
          <CardTitle className="text-3xl">
            {mode === 'register' ? 'Register Your Face' : 'Face Recognition Login'}
          </CardTitle>
          <CardDescription className="text-base">
            {mode === 'register'
              ? 'Position your face in the center of the frame to register'
              : 'Look at the camera to authenticate'}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Camera View */}
          <div className="relative bg-black rounded-xl overflow-hidden aspect-video">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full"
            />

            {/* Loading Overlay */}
            {!isModelLoaded && (
              <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                <div className="text-center text-white">
                  <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4" />
                  <p>Loading face recognition models...</p>
                </div>
              </div>
            )}

            {/* Status Indicator */}
            {detectionStatus !== 'idle' && (
              <div className="absolute top-4 right-4">
                {detectionStatus === 'detecting' && (
                  <div className="bg-blue-500 text-white px-4 py-2 rounded-full flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Detecting...</span>
                  </div>
                )}
                {detectionStatus === 'success' && (
                  <div className="bg-green-500 text-white px-4 py-2 rounded-full flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    <span>Success!</span>
                  </div>
                )}
                {detectionStatus === 'error' && (
                  <div className="bg-red-500 text-white px-4 py-2 rounded-full flex items-center gap-2">
                    <XCircle className="w-4 h-4" />
                    <span>Not Detected</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <Button
              onClick={onCancel}
              variant="outline"
              className="flex-1"
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              onClick={mode === 'register' ? handleRegister : handleLogin}
              className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white"
              disabled={!isModelLoaded || isProcessing}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <UserCheck className="w-4 h-4 mr-2" />
                  {mode === 'register' ? 'Register Face' : 'Authenticate'}
                </>
              )}
            </Button>
          </div>

          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">Tips for best results:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Ensure good lighting on your face</li>
              <li>• Look directly at the camera</li>
              <li>• Remove glasses or masks if possible</li>
              <li>• Keep your face centered in the frame</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
