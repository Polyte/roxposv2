import * as kv from './kv_store.tsx';

// Face descriptor is a 128-dimensional array
type FaceDescriptor = number[];

interface FaceData {
  userId: string;
  name: string;
  role: string;
  descriptor: FaceDescriptor;
  createdAt: string;
  updatedAt: string;
}

// Calculate Euclidean distance between two face descriptors
function euclideanDistance(descriptor1: FaceDescriptor, descriptor2: FaceDescriptor): number {
  if (descriptor1.length !== descriptor2.length) {
    throw new Error('Descriptors must have the same length');
  }

  let sum = 0;
  for (let i = 0; i < descriptor1.length; i++) {
    const diff = descriptor1[i] - descriptor2[i];
    sum += diff * diff;
  }

  return Math.sqrt(sum);
}

export class FaceAuthService {
  private static readonly FACE_PREFIX = 'face_auth:';
  private static readonly THRESHOLD = 0.6; // Distance threshold for face matching

  // Register a new face
  static async registerFace(userId: string, role: string, descriptor: FaceDescriptor, name?: string): Promise<{ success: boolean; data?: FaceData; error?: string }> {
    try {
      // Check if descriptor is valid
      if (!descriptor || descriptor.length !== 128) {
        return { success: false, error: 'Invalid face descriptor' };
      }

      // Check if user already has a face registered
      const existingKey = `${this.FACE_PREFIX}${userId}`;
      const existing = await kv.get(existingKey);
      
      const faceData: FaceData = {
        userId,
        name: name || `User ${userId}`,
        role,
        descriptor,
        createdAt: existing?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await kv.set(existingKey, faceData);

      console.log(`Face registered for user: ${userId}`);
      return { success: true, data: faceData };
    } catch (error) {
      console.error('Error registering face:', error);
      return { success: false, error: 'Failed to register face' };
    }
  }

  // Verify face and return matching user
  static async verifyFace(descriptor: FaceDescriptor): Promise<{ success: boolean; data?: { id: string; role: string; name: string; distance: number }; error?: string }> {
    try {
      // Check if descriptor is valid
      if (!descriptor || descriptor.length !== 128) {
        return { success: false, error: 'Invalid face descriptor' };
      }

      // Get all registered faces
      const allFaces = await kv.getByPrefix(this.FACE_PREFIX);

      if (!allFaces || allFaces.length === 0) {
        return { success: false, error: 'No registered faces found' };
      }

      // Find the best match
      let bestMatch: { userId: string; role: string; name: string; distance: number } | null = null;
      let minDistance = Infinity;

      for (const faceData of allFaces as FaceData[]) {
        if (!faceData.descriptor) continue;

        const distance = euclideanDistance(descriptor, faceData.descriptor);
        
        if (distance < minDistance && distance < this.THRESHOLD) {
          minDistance = distance;
          bestMatch = {
            userId: faceData.userId,
            role: faceData.role,
            name: faceData.name,
            distance
          };
        }
      }

      if (!bestMatch) {
        return { success: false, error: 'No matching face found' };
      }

      console.log(`Face verified for user: ${bestMatch.userId}, distance: ${bestMatch.distance}`);
      return {
        success: true,
        data: {
          id: bestMatch.userId,
          role: bestMatch.role,
          name: bestMatch.name,
          distance: bestMatch.distance
        }
      };
    } catch (error) {
      console.error('Error verifying face:', error);
      return { success: false, error: 'Failed to verify face' };
    }
  }

  // Delete registered face
  static async deleteFace(userId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const key = `${this.FACE_PREFIX}${userId}`;
      await kv.del(key);
      console.log(`Face deleted for user: ${userId}`);
      return { success: true };
    } catch (error) {
      console.error('Error deleting face:', error);
      return { success: false, error: 'Failed to delete face' };
    }
  }

  // Get face data for a user
  static async getFaceData(userId: string): Promise<{ success: boolean; data?: FaceData; error?: string }> {
    try {
      const key = `${this.FACE_PREFIX}${userId}`;
      const faceData = await kv.get(key);

      if (!faceData) {
        return { success: false, error: 'Face not found' };
      }

      return { success: true, data: faceData as FaceData };
    } catch (error) {
      console.error('Error getting face data:', error);
      return { success: false, error: 'Failed to get face data' };
    }
  }

  // Get all registered faces (for admin purposes)
  static async getAllFaces(): Promise<{ success: boolean; data?: FaceData[]; error?: string }> {
    try {
      const allFaces = await kv.getByPrefix(this.FACE_PREFIX);
      return { success: true, data: allFaces as FaceData[] };
    } catch (error) {
      console.error('Error getting all faces:', error);
      return { success: false, error: 'Failed to get faces' };
    }
  }
}

// Initialize demo face data
export async function initializeDemoFaceData() {
  try {
    const existingFaces = await kv.getByPrefix('face_auth:');
    
    if (existingFaces && existingFaces.length > 0) {
      console.log('Demo face data already exists, skipping initialization');
      return;
    }

    console.log('Initializing demo face data...');
    
    // Note: In production, these would be real face descriptors
    // For demo purposes, we'll create placeholder entries
    const demoFaces = [
      {
        userId: 'cashier_001',
        name: 'John Doe',
        role: 'cashier',
        descriptor: new Array(128).fill(0).map(() => Math.random()),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        userId: 'admin_001',
        name: 'Jane Smith',
        role: 'admin',
        descriptor: new Array(128).fill(0).map(() => Math.random()),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    for (const face of demoFaces) {
      await kv.set(`face_auth:${face.userId}`, face);
    }

    console.log('Demo face data initialized');
  } catch (error) {
    console.error('Error initializing demo face data:', error);
  }
}
