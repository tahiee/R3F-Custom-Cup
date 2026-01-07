import * as THREE from "three";
import { useRef, useState, useEffect } from "react";

interface CupProps {
  imageUrl?: string;
  position?: [number, number, number];
  imageScale?: number;
  imageWidth?: number;
  imageHeight?: number;
  imageOffset?: { x: number; y: number };
  imageRotation?: number;
}

export function Cup({
  imageUrl,
  imageScale = 1,
  imageWidth = 1,
  imageHeight = 1,
  imageOffset = { x: 0, y: 0 },
  imageRotation = 0,
  ...props
}: CupProps) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const [cupTexture, setCupTexture] = useState<THREE.Texture | null>(null);
  const textureRef = useRef<THREE.Texture | null>(null);
  const cupTextureRef = useRef<THREE.Texture | null>(null);

  // Rotation removed - cup will not auto-rotate

  // Load base cup texture from public folder
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.load(
      "/cup.png",
      (loadedTexture) => {
        loadedTexture.flipY = true;
        loadedTexture.wrapS = THREE.RepeatWrapping;
        loadedTexture.wrapT = THREE.RepeatWrapping;
        if (cupTextureRef.current) {
          cupTextureRef.current.dispose();
        }
        cupTextureRef.current = loadedTexture;
        setCupTexture(loadedTexture);
      },
      undefined,
      (error) => {
        console.error("Error loading cup texture:", error);
      }
    );

    return () => {
      if (cupTextureRef.current) {
        cupTextureRef.current.dispose();
        cupTextureRef.current = null;
      }
    };
  }, []);

  // Load user uploaded image texture
  useEffect(() => {
    if (imageUrl) {
      const loader = new THREE.TextureLoader();
      loader.load(
        imageUrl,
        (loadedTexture) => {
          // Texture settings for proper display - flipY true to show image correctly
          loadedTexture.flipY = true;
          loadedTexture.wrapS = THREE.RepeatWrapping;
          loadedTexture.wrapT = THREE.RepeatWrapping;
          // Dispose old texture if exists
          if (textureRef.current) {
            textureRef.current.dispose();
          }
          textureRef.current = loadedTexture;
          setTexture(loadedTexture);
        },
        undefined,
        (error) => {
          console.error("Error loading texture:", error);
        }
      );
    } else {
      if (textureRef.current) {
        textureRef.current.dispose();
        textureRef.current = null;
      }
      setTexture(null);
    }

    // Cleanup: dispose texture when component unmounts
    return () => {
      if (textureRef.current) {
        textureRef.current.dispose();
        textureRef.current = null;
      }
    };
  }, [imageUrl]);

  // Update texture properties when controls change
  useEffect(() => {
    if (textureRef.current) {
      // Scale/zoom - smaller repeat = larger image
      const scale = Math.max(0.1, Math.min(5, imageScale));

      // Width and Height controls - for wrapping around cylinder
      // For cylinder: repeat.x controls horizontal (around), repeat.y controls vertical (up/down)
      // When imageWidth = 1, repeat.x = 0.5 means image wraps twice (both left and right sides)
      // When imageWidth = 2, repeat.x = 1 means image covers one full rotation
      const widthRepeat = 0.5 / imageWidth; // 0.5 base means both sides, divided by width for scaling
      const heightRepeat = 1 / imageHeight;

      textureRef.current.repeat.set(widthRepeat / scale, heightRepeat / scale);

      // Position/offset
      textureRef.current.offset.set(
        imageOffset.x / scale,
        imageOffset.y / scale
      );

      // Rotation
      textureRef.current.rotation = (imageRotation * Math.PI) / 180;
    }
  }, [imageScale, imageWidth, imageHeight, imageOffset, imageRotation]);

  return (
    <group {...props} ref={meshRef}>
      {/* Cup body - outer surface with texture/image (same image application method) */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.95, 0.8, 1.9, 64, 1, true]} />
        {texture ? (
          // User uploaded image on top - same method as before
          <meshBasicMaterial
            key={`texture-${texture.uuid}`}
            map={texture}
            side={THREE.FrontSide}
          />
        ) : cupTexture ? (
          // Base cup texture when no image uploaded
          <meshBasicMaterial map={cupTexture} side={THREE.FrontSide} />
        ) : (
          <meshStandardMaterial color="#e5e5e5" side={THREE.FrontSide} />
        )}
      </mesh>

      {/* Cup body - inner surface (white) */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.93, 0.78, 1.9, 64, 1, true]} />
        <meshStandardMaterial color="#ffffff" side={THREE.BackSide} />
      </mesh>

      {/* Cup rim - professional top edge */}
      {/* <mesh position={[0, 0.95, 0]}>
        <torusGeometry args={[0.95, 0.015, 16, 64]} />
        {cupTexture ? (
          <meshBasicMaterial map={cupTexture} />
        ) : (
          <meshStandardMaterial color="#e5e5e5" />
        )}
      </mesh> */}

      {/* Cup base - closed bottom (outer) */}
      <mesh position={[0, -0.95, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.8, 64]} />
        {texture ? (
          <meshBasicMaterial
            key={`base-texture-${texture.uuid}`}
            map={texture}
            side={THREE.FrontSide}
          />
        ) : cupTexture ? (
          <meshBasicMaterial map={cupTexture} side={THREE.FrontSide} />
        ) : (
          <meshStandardMaterial color="#e5e5e5" side={THREE.FrontSide} />
        )}
      </mesh>

      {/* Cup base - inner (white - no texture) */}
      <mesh position={[0, -0.94, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.78, 64]} />
        <meshStandardMaterial
          color="#ffffff"
          side={THREE.FrontSide}
          map={null}
        />
      </mesh>

      {/* Cup handle - professional curved handle (repository style) */}
      <group position={[1.0, 0.05, 0]}>
        {/* Main handle curve - smooth and elegant */}
        <mesh rotation={[0, 0, -Math.PI / 2]}>
          <torusGeometry args={[0.48, 0.065, 16, 64, Math.PI * 1.25]} />
          {cupTexture ? (
            <meshBasicMaterial map={cupTexture} />
          ) : (
            <meshStandardMaterial color="#e5e5e5" />
          )}
        </mesh>
        {/* Handle top connection - smooth blend */}
        <mesh position={[-0.2, 0.52, 0]} rotation={[0, 0, Math.PI / 4.5]}>
          <cylinderGeometry args={[0.065, 0.065, 0.18, 16]} />
          {cupTexture ? (
            <meshBasicMaterial map={cupTexture} />
          ) : (
            <meshStandardMaterial color="#e5e5e5" />
          )}
        </mesh>
        {/* Handle bottom connection - smooth blend */}
        <mesh position={[-0.2, -0.52, 0]} rotation={[0, 0, -Math.PI / 4.5]}>
          <cylinderGeometry args={[0.065, 0.065, 0.18, 16]} />
          {cupTexture ? (
            <meshBasicMaterial map={cupTexture} />
          ) : (
            <meshStandardMaterial color="#e5e5e5" />
          )}
        </mesh>
      </group>
    </group>
  );
}
