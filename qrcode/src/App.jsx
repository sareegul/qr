import QRGenerator from "./components/QRGenerator";
import QRScanner from "./components/QRScanner";
import "./App.css";

function App() {
  return (
    <div className="app">
      <h1>QR Oluşturucu & Okuyucu</h1>
      <div className="grid">
        <QRGenerator />
        <QRScanner />
      </div>
    </div>
  );
}

export default App;
