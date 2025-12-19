// src/components/CameraMonitor.tsx
import { useEffect, useRef, useState } from 'react';
import { Button } from './ui/button';
import { Video, VideoOff, AlertCircle } from 'lucide-react';

interface CameraMonitorProps {
  isActive: boolean;
  onAnalysisUpdate?: (data: {
    movements: number;
    fidgeting: number;
    eyeTracking: number;
    posture: string;
  }) => void;
}

export function CameraMonitor({ isActive, onAnalysisUpdate }: CameraMonitorProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isActive) {
      startCamera();
    } else {
      stopCamera();
    }

    // Fonction de nettoyage pour s'assurer que la caméra est bien éteinte quand le composant est démonté
    return () => {
      stopCamera();
    };
  }, [isActive]);

  const startCamera = async () => {
    setError(null);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 640 },
          height: { ideal: 480 }
        }, 
        audio: false 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        // C'est l'étape la plus importante pour éviter le carré noir
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: any) {
      setError("Impossible d'accéder à la caméra. Veuillez vérifier les permissions de votre navigateur.");
      console.error("Erreur d'accès à la caméra:", err);
    }
  };

  const stopCamera = () => {
    if (stream) {
      // Arrêter toutes les pistes (vidéo/audio) du flux
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    if (videoRef.current) {
      // Détacher le flux de l'élément vidéo
      videoRef.current.srcObject = null;
    }
  };

  if (!isActive) {
    return null; // Ne rien afficher si la caméra n'est pas active
  }

  return (
    <div className="relative w-full h-64 md:h-80 bg-black rounded-lg overflow-hidden">
      <video
        ref={videoRef}
        // Attributs cruciaux pour que la vidéo se lance automatiquement
        autoPlay 
        playsInline 
        muted
        className="w-full h-full object-cover"
      />
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900 bg-opacity-90 text-white p-4">
          <AlertCircle className="size-8 mb-2" />
          <p className="text-center text-sm">{error}</p>
        </div>
      )}
    </div>
  );
}