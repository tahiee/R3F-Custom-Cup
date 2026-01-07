import { useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Cup } from "./components/index";

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageScale, setImageScale] = useState(1);
  const [imageWidth, setImageWidth] = useState(1);
  const [imageHeight, setImageHeight] = useState(1);
  const [imageOffset, setImageOffset] = useState({ x: 0, y: 0 });
  const [imageRotation, setImageRotation] = useState(0);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setImageUrl(result);
        // Reset controls when new image is uploaded
        setImageScale(1);
        setImageWidth(1);
        setImageHeight(1);
        setImageOffset({ x: 0, y: 0 });
        setImageRotation(0);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePrint = () => {
    if (!canvasRef.current) return;

    // Get the canvas from Three.js
    const canvas = document.querySelector("canvas");
    if (!canvas) return;

    // Create a new window for printing
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Print Cup</title>
          <style>
            body {
              margin: 0;
              padding: 20px;
              display: flex;
              justify-content: center;
              align-items: center;
              background: white;
            }
            img {
              max-width: 100%;
              height: auto;
            }
          </style>
        </head>
        <body>
          <img src="${canvas.toDataURL()}" alt="Cup Design" />
          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 50 }}
        style={{ background: "#1a1a1a" }}
      >
        <ambientLight intensity={1} />
        <directionalLight position={[5, 5, 5]} intensity={1.5} />
        <pointLight position={[-5, -5, -5]} intensity={0.8} />
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={3}
          maxDistance={10}
        />
        <Cup
          imageUrl={imageUrl || undefined}
          position={[0, 0, 0]}
          imageScale={imageScale}
          imageWidth={imageWidth}
          imageHeight={imageHeight}
          imageOffset={imageOffset}
          imageRotation={imageRotation}
        />
      </Canvas>

      {/* Image Controls Panel */}
      {imageUrl && (
        <div
          style={{
            position: "absolute",
            top: "20px",
            right: "20px",
            backgroundColor: "rgba(0, 0, 0, 0.8)",
            padding: "20px",
            borderRadius: "12px",
            color: "white",
            minWidth: "250px",
            zIndex: 10,
          }}
        >
          <h3 style={{ margin: "0 0 15px 0", fontSize: "18px" }}>
            Image Controls
          </h3>

          {/* Zoom/Scale Control */}
          <div style={{ marginBottom: "15px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontSize: "14px",
              }}
            >
              Zoom: {imageScale.toFixed(2)}x
            </label>
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <button
                onClick={() =>
                  setImageScale((prev) => Math.max(0.1, prev - 0.1))
                }
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#2f74c0",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "18px",
                }}
              >
                -
              </button>
              <input
                type="range"
                min="0.1"
                max="3"
                step="0.1"
                value={imageScale}
                onChange={(e) => setImageScale(parseFloat(e.target.value))}
                style={{ flex: 1 }}
              />
              <button
                onClick={() => setImageScale((prev) => Math.min(3, prev + 0.1))}
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#2f74c0",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "18px",
                }}
              >
                +
              </button>
            </div>
          </div>

          {/* Width Control - Controls horizontal size (around cup) */}
          <div style={{ marginBottom: "15px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontSize: "14px",
              }}
            >
              Width (Around Cup): {imageWidth.toFixed(2)}x
            </label>
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <button
                onClick={() =>
                  setImageWidth((prev) => Math.max(0.1, prev - 0.1))
                }
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#10b981",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "18px",
                }}
              >
                -
              </button>
              <input
                type="range"
                min="0.1"
                max="3"
                step="0.1"
                value={imageWidth}
                onChange={(e) => setImageWidth(parseFloat(e.target.value))}
                style={{ flex: 1 }}
              />
              <button
                onClick={() => setImageWidth((prev) => Math.min(3, prev + 0.1))}
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#10b981",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "18px",
                }}
              >
                +
              </button>
            </div>
            <div style={{ fontSize: "11px", color: "#aaa", marginTop: "4px" }}>
              Smaller = Image wraps both sides
            </div>
          </div>

          {/* Height Control - Controls vertical size (up/down) */}
          <div style={{ marginBottom: "15px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontSize: "14px",
              }}
            >
              Height (Up/Down): {imageHeight.toFixed(2)}x
            </label>
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <button
                onClick={() =>
                  setImageHeight((prev) => Math.max(0.1, prev - 0.1))
                }
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#f59e0b",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "18px",
                }}
              >
                -
              </button>
              <input
                type="range"
                min="0.1"
                max="3"
                step="0.1"
                value={imageHeight}
                onChange={(e) => setImageHeight(parseFloat(e.target.value))}
                style={{ flex: 1 }}
              />
              <button
                onClick={() =>
                  setImageHeight((prev) => Math.min(3, prev + 0.1))
                }
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#f59e0b",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "18px",
                }}
              >
                +
              </button>
            </div>
          </div>

          {/* Position Controls */}
          <div style={{ marginBottom: "15px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontSize: "14px",
              }}
            >
              Position
            </label>
            <div style={{ display: "flex", gap: "10px" }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: "12px", display: "block" }}>X:</label>
                <input
                  type="number"
                  value={imageOffset.x.toFixed(2)}
                  onChange={(e) =>
                    setImageOffset((prev) => ({
                      ...prev,
                      x: parseFloat(e.target.value) || 0,
                    }))
                  }
                  step="0.1"
                  style={{
                    width: "100%",
                    padding: "6px",
                    borderRadius: "4px",
                    border: "1px solid #444",
                    backgroundColor: "#1a1a1a",
                    color: "white",
                  }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: "12px", display: "block" }}>Y:</label>
                <input
                  type="number"
                  value={imageOffset.y.toFixed(2)}
                  onChange={(e) =>
                    setImageOffset((prev) => ({
                      ...prev,
                      y: parseFloat(e.target.value) || 0,
                    }))
                  }
                  step="0.1"
                  style={{
                    width: "100%",
                    padding: "6px",
                    borderRadius: "4px",
                    border: "1px solid #444",
                    backgroundColor: "#1a1a1a",
                    color: "white",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Rotation Control */}
          <div style={{ marginBottom: "15px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontSize: "14px",
              }}
            >
              Rotation: {imageRotation}°
            </label>
            <input
              type="range"
              min="-180"
              max="180"
              step="1"
              value={imageRotation}
              onChange={(e) => setImageRotation(parseInt(e.target.value))}
              style={{ width: "100%" }}
            />
            <button
              onClick={() => setImageRotation(0)}
              style={{
                marginTop: "8px",
                padding: "6px 12px",
                backgroundColor: "#6b7280",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "12px",
                width: "100%",
              }}
            >
              Reset Rotation
            </button>
          </div>
        </div>
      )}

      {/* Upload and Print Controls */}
      <div
        style={{
          position: "absolute",
          bottom: "30px",
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          gap: "15px",
          zIndex: 10,
        }}
      >
        <label
          style={{
            padding: "12px 24px",
            backgroundColor: "#2f74c0",
            color: "white",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "16px",
            fontWeight: "500",
            display: "inline-block",
          }}
        >
          Upload Image
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            style={{ display: "none" }}
          />
        </label>
        <button
          onClick={handlePrint}
          disabled={!imageUrl}
          style={{
            padding: "12px 24px",
            backgroundColor: imageUrl ? "#10b981" : "#6b7280",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: imageUrl ? "pointer" : "not-allowed",
            fontSize: "16px",
            fontWeight: "500",
          }}
        >
          Print
        </button>
      </div>
    </div>
  );
}

export default App;
