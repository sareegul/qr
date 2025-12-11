import { useState } from "react";
import QRCode from "qrcode";
import { downloadDataUrl } from "../utils/download";

export default function QRGenerator() {
  const [text, setText] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");

  const handleGenerate = async () => {
    if (!text) return alert("Lütfen metin ya da link girin.");
    try {
      const url = await QRCode.toDataURL(text, { margin: 2, width: 300 });
      setQrDataUrl(url);
    } catch (err) {
      console.error("QR oluşturma hatası:", err);
      alert("QR oluştururken hata oluştu.");
    }
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;
    downloadDataUrl(qrDataUrl, "qrcode.png");
  };

  return (
    <div className="card">
      <h2>QR Kod Oluşturucu</h2>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Metin veya URL girin"
      />
      <div className="row">
        <button onClick={handleGenerate}>Oluştur</button>
        <button onClick={() => { setText(""); setQrDataUrl(""); }}>Temizle</button>
        <button onClick={handleDownload} disabled={!qrDataUrl}>İndir</button>
      </div>

      {qrDataUrl && (
        <div className="preview">
          <img src={qrDataUrl} alt="qr" />
        </div>
      )}
    </div>
  );
}
