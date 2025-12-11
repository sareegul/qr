import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";

export default function QRScanner() {
  const [result, setResult] = useState("");
  const [permissionStatus, setPermissionStatus] = useState("checking");
  const qrRef = useRef(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    let scanner = null;

    // Kamera izni kontrol et
    const checkPermission = async () => {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const cameras = devices.filter(d => d.kind === "videoinput");
        
        if (cameras.length === 0) {
          setPermissionStatus("no-camera");
          console.warn("Cihazda kamera bulunamadı");
          return false;
        }

        console.log("Bulunan kameralar:", cameras);
        setPermissionStatus("granted");
        return true;
      } catch (err) {
        console.error("İzin kontrol hatası:", err);
        setPermissionStatus("error");
        return false;
      }
    };

    const startScanner = async () => {
      const hasPermission = await checkPermission();
      if (!hasPermission || !mountedRef.current) return;

      const html5QrCode = new Html5Qrcode("qr-reader");
      scanner = html5QrCode;
      qrRef.current = scanner;

      scanner
        .start(
          { facingMode: "environment" },
          { fps: 10, qrbox: 250 },
          (decodedText) => {
            if (mountedRef.current) {
              setResult(decodedText);
            }
          },
          () => {}
        )
        .catch((err) => {
          console.error("Kamera açılamadı:", err.message);
          
          // İzin reddi kontrolü
          if (err.name === "NotAllowedError" || err.message.includes("Permission")) {
            setPermissionStatus("denied");
          } else {
            setPermissionStatus("error");
          }
        });
    };

    startScanner();

    return () => {
      mountedRef.current = false;

      if (scanner && scanner.getState() === Html5Qrcode.STATE_SCANNING) {
        scanner
          .stop()
          .then(() => {
            scanner.clear();
          })
          .catch((err) => {
            console.warn("Stop hatası:", err);
          });
      }
    };
  }, []);

  return (
    <div className="card">
      <h2>QR Kod Okuyucu</h2>

      {permissionStatus === "denied" && (
        <div className="error" style={{ padding: "10px", marginBottom: "10px", backgroundColor: "#ffebee", borderRadius: "8px" }}>
          ❌ <strong>Kamera izni reddedildi.</strong> Tarayıcı ayarlarından izin verin.
        </div>
      )}

      {permissionStatus === "no-camera" && (
        <div className="error" style={{ padding: "10px", marginBottom: "10px", backgroundColor: "#ffebee", borderRadius: "8px" }}>
          ❌ <strong>Cihazda kamera bulunamadı.</strong>
        </div>
      )}

      {permissionStatus === "error" && (
        <div className="error" style={{ padding: "10px", marginBottom: "10px", backgroundColor: "#ffebee", borderRadius: "8px" }}>
          ❌ <strong>Kamera erişim hatası.</strong> Konsolu kontrol edin.
        </div>
      )}

      {permissionStatus === "granted" && (
        <div style={{ padding: "10px", marginBottom: "10px", backgroundColor: "#e8f5e9", borderRadius: "8px", color: "#2e7d32" }}>
          ✅ <strong>Kamera izni var — okumaya hazır</strong>
        </div>
      )}

      <div
        id="qr-reader"
        style={{
          width: "100%",
          maxWidth: "400px",
          margin: "0 auto",
          borderRadius: "12px",
          overflow: "hidden"
        }}
      />

      <p style={{ marginTop: "20px" }}>
        <strong>Sonuç:</strong> {result || "Henüz okutulmadı"}
      </p>
    </div>
  );
}
