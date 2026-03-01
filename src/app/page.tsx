"use client";

import { useState, useRef, useEffect } from "react";

// Vehicle types
type VehicleType = "sepeda" | "mobil" | "bus" | "truk";

interface VehicleData {
  licensePlate: string;
  vehicleType: VehicleType;
  entryTime: Date;
  hourlyRate: number;
}

interface PaymentData {
  vehicle: VehicleData;
  duration: number;
  totalPayment: number;
}

// Vehicle type detection based on license plate pattern (Indonesian format)
function detectVehicleType(plate: string): VehicleType {
  const cleanPlate = plate.toUpperCase().replace(/[\s-]/g, "");
  
  // Truck/Diesel detection - starts with "D", "T", "BK", "BA", "BB" followed by digits
  if (/^(D|T|BK|BA|BB|BD)\d/.test(cleanPlate) || cleanPlate.includes("DIESEL")) {
    return "truk";
  }
  
  // Bus detection - contains "BUS"
  if (cleanPlate.includes("BUS")) {
    return "bus";
  }
  
  // Motorcycle detection - typically shorter plates (4-5 characters) or specific patterns
  // Indonesian motorcycle plates often have fewer digits
  if (/^[A-Z]{1,2}\d{1,4}$/.test(cleanPlate) && cleanPlate.length <= 6) {
    return "sepeda";
  }
  
  // Default to car for standard plates
  return "mobil";
}

// Get hourly rate based on vehicle type
function getHourlyRate(vehicleType: VehicleType): number {
  switch (vehicleType) {
    case "sepeda":
      return 2000;
    case "mobil":
      return 5000;
    case "bus":
      return 15000;
    case "truk":
      return 10000;
    default:
      return 5000;
  }
}

// Get vehicle type label in Indonesian
function getVehicleLabel(type: VehicleType): string {
  switch (type) {
    case "sepeda":
      return "Sepeda Motor";
    case "mobil":
      return "Mobil";
    case "bus":
      return "Bus";
    case "truk":
      return "Truk/Diesel";
    default:
      return "Unknown";
  }
}

// Get vehicle icon
function getVehicleIcon(type: VehicleType): string {
  switch (type) {
    case "sepeda":
      return "🏍️";
    case "mobil":
      return "🚗";
    case "bus":
      return "🚌";
    case "truk":
      return "🚛";
    default:
      return "🚙";
  }
}

export default function Home() {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [capturedPlate, setCapturedPlate] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [vehicleData, setVehicleData] = useState<VehicleData | null>(null);
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);
  const [manualInput, setManualInput] = useState("");
  const [showManualInput, setShowManualInput] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Start camera
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setShowManualInput(true);
    }
  };

  // Stop camera
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  // Simulate license plate detection from camera
  const captureLicensePlate = () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    setIsProcessing(true);
    
    // Draw video frame to canvas
    const ctx = canvasRef.current.getContext("2d");
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
    }

    // Simulate AI detection with random plate (in real app, this would use OCR/AI)
    setTimeout(() => {
      const plates = [
        "B 1234 ABC", "D 9876 XYZ", "T 4567 JK", "BK 1234 TT",
        "L 8765 SS", "F 2341 MM", "BG 5432 R", "BUS 01",
        "BA 1111 Q", "G 7777 WW", "AE 8888 UU", "H 5555 NN"
      ];
      const randomPlate = plates[Math.floor(Math.random() * plates.length)];
      setCapturedPlate(randomPlate);
      processLicensePlate(randomPlate);
      stopCamera();
      setIsProcessing(false);
    }, 2000);
  };

  // Process the license plate and detect vehicle type
  const processLicensePlate = (plate: string) => {
    const vehicleType = detectVehicleType(plate);
    const hourlyRate = getHourlyRate(vehicleType);
    
    const data: VehicleData = {
      licensePlate: plate,
      vehicleType,
      entryTime: new Date(),
      hourlyRate
    };
    
    setVehicleData(data);
    
    // Calculate payment (simulating 1 hour parking)
    const duration = 1;
    const totalPayment = hourlyRate * duration;
    
    setPaymentData({
      vehicle: data,
      duration,
      totalPayment
    });
  };

  // Handle manual input submission
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualInput.trim()) {
      processLicensePlate(manualInput.toUpperCase());
      setShowManualInput(false);
    }
  };

  // Reset and start over
  const resetParking = () => {
    setCapturedPlate("");
    setVehicleData(null);
    setPaymentData(null);
    setManualInput("");
    setShowManualInput(false);
  };

  // Update payment when time changes (simulating longer duration)
  useEffect(() => {
    if (vehicleData) {
      const interval = setInterval(() => {
        const now = new Date();
        const diffMs = now.getTime() - vehicleData.entryTime.getTime();
        const diffHours = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60)));
        const totalPayment = vehicleData.hourlyRate * diffHours;
        
        setPaymentData({
          vehicle: vehicleData,
          duration: diffHours,
          totalPayment
        });
      }, 60000); // Update every minute

      return () => clearInterval(interval);
    }
  }, [vehicleData]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-slate-900/80 backdrop-blur-md border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center">
              <span className="text-2xl">🅿️</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Parkir Cerdas</h1>
              <p className="text-xs text-slate-400">Smart Parking System</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            <span className="text-sm text-slate-300">Sistem Aktif</span>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-10">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Selamat Datang di <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">Parkir Cerdas</span>
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Foto plat nomor kendaraan Anda dan sistem akan otomatis mengenali jenis kendaraan untuk perhitungan parkir yang akurat.
          </p>
        </div>

        {!vehicleData ? (
          /* Camera/Input Section */
          <div className="grid md:grid-cols-2 gap-8 items-start">
            {/* Camera View */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-3xl p-6 border border-slate-700">
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                📷 <span>Foto Plat Nomor</span>
              </h3>
              
              <div className="relative aspect-video bg-slate-900 rounded-2xl overflow-hidden mb-4">
                {isCameraActive ? (
                  <>
                    <video 
                      ref={videoRef} 
                      autoPlay 
                      playsInline 
                      className="w-full h-full object-cover"
                    />
                    {/* Scanning overlay */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-4/5 h-20 border-2 border-cyan-400 rounded-lg animate-pulse">
                        <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-cyan-400 -translate-x-1 -translate-y-1"></div>
                        <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-cyan-400 translate-x-1 -translate-y-1"></div>
                        <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-cyan-400 -translate-x-1 translate-y-1"></div>
                        <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-cyan-400 translate-x-1 translate-y-1"></div>
                      </div>
                    </div>
                    {/* Scanning line animation */}
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-400/20 to-transparent animate-scan"></div>
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-500">
                    <span className="text-6xl mb-4">🚗</span>
                    <p>Kamera tidak aktif</p>
                    <p className="text-sm">Klik tombol di bawah untuk memulai</p>
                  </div>
                )}
                
                {isProcessing && (
                  <div className="absolute inset-0 bg-slate-900/80 flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                      <p className="text-white font-medium">Menganalisis plat nomor...</p>
                    </div>
                  </div>
                )}
              </div>
              
              <canvas ref={canvasRef} className="hidden" width={640} height={480} />
              
              <div className="flex gap-3">
                {!isCameraActive ? (
                  <button 
                    onClick={startCamera}
                    className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold py-3 px-6 rounded-xl transition-all transform hover:scale-105 active:scale-95"
                  >
                    📷 Mulai Kamera
                  </button>
                ) : (
                  <button 
                    onClick={captureLicensePlate}
                    disabled={isProcessing}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 disabled:from-slate-600 disabled:to-slate-600 text-white font-semibold py-3 px-6 rounded-xl transition-all transform hover:scale-105 active:scale-95"
                  >
                    {isProcessing ? "⏳ Memproses..." : "📸 Ambil Foto Plat"}
                  </button>
                )}
              </div>
              
              {isCameraActive && (
                <button 
                  onClick={stopCamera}
                  className="w-full mt-3 bg-slate-700 hover:bg-slate-600 text-slate-300 font-medium py-2 px-4 rounded-xl transition-colors"
                >
                  ❌ Batal
                </button>
              )}
            </div>

            {/* Manual Input Option */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-3xl p-6 border border-slate-700">
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                ⌨️ <span>Input Manual</span>
              </h3>
              
              {showManualInput ? (
                <form onSubmit={handleManualSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-2">Masukkan nomor plat kendaraan</label>
                    <input 
                      type="text"
                      value={manualInput}
                      onChange={(e) => setManualInput(e.target.value.toUpperCase())}
                      placeholder="Contoh: B 1234 ABC"
                      className="w-full bg-slate-900 border border-slate-600 text-white text-lg font-mono py-3 px-4 rounded-xl focus:outline-none focus:border-cyan-400 transition-colors"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button 
                      type="submit"
                      className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold py-3 px-6 rounded-xl transition-all transform hover:scale-105 active:scale-95"
                    >
                      ✅ Proses
                    </button>
                    <button 
                      type="button"
                      onClick={() => setShowManualInput(false)}
                      className="px-6 bg-slate-700 hover:bg-slate-600 text-slate-300 font-medium py-3 rounded-xl transition-colors"
                    >
                      Batal
                    </button>
                  </div>
                </form>
              ) : (
                <div className="text-center py-8">
                  <p className="text-slate-400 mb-6">Tidak bisa mengakses kamera? Masukkan nomor plat secara manual</p>
                  <button 
                    onClick={() => setShowManualInput(true)}
                    className="bg-slate-700 hover:bg-slate-600 text-white font-medium py-3 px-8 rounded-xl transition-colors"
                  >
                    ⌨️ Input Manual
                  </button>
                </div>
              )}

              {/* Vehicle Type Info */}
              <div className="mt-8 pt-6 border-t border-slate-700">
                <h4 className="text-sm font-medium text-slate-400 mb-4">Jenis Kendaraan Terdeteksi:</h4>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { type: "sepeda", label: "Sepeda Motor", rate: "Rp 2.000/jam", icon: "🏍️" },
                    { type: "mobil", label: "Mobil", rate: "Rp 5.000/jam", icon: "🚗" },
                    { type: "bus", label: "Bus", rate: "Rp 15.000/jam", icon: "🚌" },
                    { type: "truk", label: "Truk/Diesel", rate: "Rp 10.000/jam", icon: "🚛" },
                  ].map((item) => (
                    <div key={item.type} className="bg-slate-900/50 rounded-xl p-3 text-center">
                      <span className="text-2xl block mb-1">{item.icon}</span>
                      <p className="text-white text-sm font-medium">{item.label}</p>
                      <p className="text-slate-500 text-xs">{item.rate}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Vehicle Data & Payment Section */
          <div className="max-w-2xl mx-auto">
            <div className="bg-gradient-to-br from-slate-800 to-slate-800/80 backdrop-blur-sm rounded-3xl p-8 border border-slate-700 overflow-hidden">
              {/* Success Header */}
              <div className="text-center mb-8">
                <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                  <span className="text-4xl">✅</span>
                </div>
                <h3 className="text-2xl font-bold text-white">Plat Nomor Terdeteksi!</h3>
              </div>

              {/* Vehicle Info Card */}
              <div className="bg-slate-900/50 rounded-2xl p-6 mb-6">
                <div className="flex items-center gap-6">
                  <div className="w-24 h-24 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-2xl flex items-center justify-center text-5xl">
                    {getVehicleIcon(vehicleData.vehicleType)}
                  </div>
                  <div className="flex-1">
                    <div className="mb-2">
                      <p className="text-slate-400 text-sm">Plat Nomor</p>
                      <p className="text-2xl font-bold text-white font-mono tracking-wider">
                        {vehicleData.licensePlate}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-4 py-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-sm font-medium rounded-full">
                        {getVehicleLabel(vehicleData.vehicleType)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Entry Time */}
              <div className="bg-slate-900/30 rounded-xl p-4 mb-6">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-slate-400 text-sm">Waktu Masuk</p>
                    <p className="text-white font-medium">
                      {vehicleData.entryTime.toLocaleDateString("id-ID", { 
                        weekday: "long", 
                        day: "numeric", 
                        month: "long", 
                        year: "numeric" 
                      })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-400 text-sm">Jam Masuk</p>
                    <p className="text-white font-mono text-xl font-bold">
                      {vehicleData.entryTime.toLocaleTimeString("id-ID", { 
                        hour: "2-digit", 
                        minute: "2-digit" 
                      })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Payment Section */}
              <div className="bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 rounded-2xl p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-semibold text-white">💰 Informasi Pembayaran</h4>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between text-slate-300">
                    <span>Jenis Kendaraan</span>
                    <span className="font-medium">{getVehicleLabel(vehicleData.vehicleType)}</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Tarif per Jam</span>
                    <span className="font-medium">Rp {vehicleData.hourlyRate.toLocaleString("id-ID")}</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Durasi Parkir</span>
                    <span className="font-medium">{paymentData?.duration} jam</span>
                  </div>
                  <div className="border-t border-amber-500/30 pt-3 mt-3">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-semibold text-white">Total Pembayaran</span>
                      <span className="text-3xl font-bold text-amber-400">
                        Rp {paymentData?.totalPayment.toLocaleString("id-ID")}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button 
                  onClick={resetParking}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-semibold py-4 px-6 rounded-xl transition-colors"
                >
                  🔄 Parkir Baru
                </button>
                <button className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-semibold py-4 px-6 rounded-xl transition-all transform hover:scale-105 active:scale-95">
                  💳 Bayar Sekarang
                </button>
              </div>
            </div>

            {/* Tips */}
            <div className="mt-6 text-center">
              <p className="text-slate-500 text-sm">
                💡 Sistem akan otomatis menghitung biaya berdasarkan durasi parking Anda
              </p>
            </div>
          </div>
        )}

        {/* Features Section */}
        <div className="mt-16">
          <h3 className="text-2xl font-bold text-white text-center mb-8">Fitur Parkir Cerdas</h3>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: "📸",
                title: "Pemindaian Otomatis",
                desc: "Foto plat nomor dan sistem akan mengenali secara otomatis"
              },
              {
                icon: "🤖",
                title: "Deteksi Cerdas",
                desc: "AI mengenali jenis kendaraan: motor, mobil, bus, atau truk"
              },
              {
                icon: "⚡",
                title: "Pembayaran Cepat",
                desc: "Hitung biayaparkir secara real-time dan akurat"
              }
            ].map((feature, idx) => (
              <div key={idx} className="bg-slate-800/30 backdrop-blur-sm rounded-2xl p-6 border border-slate-700 hover:border-slate-600 transition-colors">
                <span className="text-4xl block mb-4">{feature.icon}</span>
                <h4 className="text-lg font-semibold text-white mb-2">{feature.title}</h4>
                <p className="text-slate-400">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-16 bg-slate-900/50 border-t border-slate-800">
        <div className="max-w-6xl mx-auto px-4 py-6 text-center">
          <p className="text-slate-500">© 2026 Parkir Cerdas. All rights reserved.</p>
        </div>
      </footer>

      {/* Custom CSS for animations */}
      <style jsx global>{`
        @keyframes scan {
          0%, 100% { transform: translateY(-100%); }
          50% { transform: translateY(100%); }
        }
        .animate-scan {
          animation: scan 2s ease-in-out infinite;
        }
      `}</style>
    </main>
  );
}
