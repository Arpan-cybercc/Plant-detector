import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, RefreshCw, Leaf, AlertTriangle, CheckCircle, Info, ArrowLeft } from 'lucide-react';

// --- DATABASE OF DISEASES, CAUSES, AND SOLUTIONS ---
// This acts as the knowledge base that the model maps its predictions to.
const diseaseDatabase = {
  "Tomato_Early_Blight": {
    name: "Tomato Early Blight",
    type: "Fungal Disease",
    severity: "High",
    cause: "Caused by the fungus Alternaria linariae. It thrives in warm, humid environments and often spreads through contaminated soil, seeds, or infected plant debris.",
    solution: "Remove and destroy affected leaves immediately. Apply copper-based fungicides early in the season. Ensure good air circulation by staking plants and watering at the base to avoid wetting the leaves."
  },
  "Tomato_Late_Blight": {
    name: "Tomato Late Blight",
    type: "Oomycete (Water Mold)",
    severity: "Critical",
    cause: "Caused by Phytophthora infestans. It rapidly spreads in cool, wet weather. Spores can travel miles on the wind.",
    solution: "Destroy infected plants immediately (do not compost). Apply preventative fungicides containing chlorothalonil or copper. Plant resistant varieties in the future."
  },
  "Tomato_Healthy": {
    name: "Healthy Tomato Plant",
    type: "None",
    severity: "None",
    cause: "N/A",
    solution: "Keep up the good work! Continue regular watering, ensure adequate sunlight, and monitor for early signs of pests or nutritional deficiencies."
  },
  "Potato_Early_Blight": {
    name: "Potato Early Blight",
    type: "Fungal Disease",
    severity: "Moderate",
    cause: "Caused by Alternaria solani. Frequently occurs when plants are stressed by poor nutrition, drought, or pest damage.",
    solution: "Use certified disease-free seed potatoes. Practice crop rotation (do not plant nightshades in the same spot consecutively). Apply appropriate fungicides when symptoms first appear."
  },
  "Apple_Scab": {
    name: "Apple Scab",
    type: "Fungal Disease",
    severity: "Moderate",
    cause: "Caused by the fungus Venturia inaequalis. Overwinters in fallen leaves and releases spores during spring rains.",
    solution: "Rake up and dispose of fallen leaves in autumn. Prune trees to open the canopy for better airflow and faster drying. Use preventative fungicide sprays from bud break until fruits are set."
  },
  "Generic_Unknown": {
    name: "Unrecognized / Ambiguous",
    type: "Unknown",
    severity: "Unknown",
    cause: "The model could not identify a specific disease with high confidence. This could be due to poor lighting, blurriness, or an uncommon condition.",
    solution: "Please try taking another clearer photo, focusing closely on the affected area of the leaf."
  }
};

// --- MAIN APPLICATION COMPONENT ---
export default function PlantDiseaseDetector() {
  const [appState, setAppState] = useState('home'); // 'home', 'analyzing', 'result'
  const [selectedImage, setSelectedImage] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  
  const fileInputRef = useRef(null);

  // Handle file selection from Camera or Gallery
  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setSelectedImage(imageUrl);
      analyzeImage(file);
    }
  };

  // Trigger the hidden file input
  const triggerFileInput = (captureMode) => {
    if (fileInputRef.current) {
      if (captureMode === 'camera') {
        fileInputRef.current.setAttribute('capture', 'environment');
      } else {
        fileInputRef.current.removeAttribute('capture');
      }
      fileInputRef.current.click();
    }
  };

  // Simulate Model Inference 
  // IN A REAL APP: You would load an ONNX or TensorFlow.js model here.
  // Example: const predictions = await model.classify(imageElement);
  const analyzeImage = (file) => {
    setAppState('analyzing');
    
    // Simulating network/processing delay (2.5 seconds)
    setTimeout(() => {
      // For demonstration, we'll pseudo-randomly pick a result based on file size 
      // so the same image yields the same result, acting like a deterministic model.
      const keys = Object.keys(diseaseDatabase);
      
      // Exclude 'Generic_Unknown' from random normal picks unless it's a specific size
      const validKeys = keys.filter(k => k !== 'Generic_Unknown');
      const mockPredictionIndex = file.size % validKeys.length;
      
      const predictedKey = validKeys[mockPredictionIndex];
      
      setAnalysisResult({
        ...diseaseDatabase[predictedKey],
        confidence: (Math.random() * (0.99 - 0.85) + 0.85).toFixed(2) // Mock confidence 85-99%
      });
      
      setAppState('result');
    }, 2500);
  };

  const resetApp = () => {
    setAppState('home');
    setSelectedImage(null);
    setAnalysisResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex justify-center">
      {/* Mobile App Container constraint for desktop viewing */}
      <div className="w-full max-w-md bg-white shadow-2xl relative overflow-hidden flex flex-col h-[100dvh]">
        
        {/* HEADER */}
        <header className="bg-emerald-600 text-white p-4 shadow-md flex items-center justify-between z-10 shrink-0">
          <div className="flex items-center space-x-2">
            <Leaf className="w-6 h-6" />
            <h1 className="text-xl font-bold tracking-wide">AgriVision</h1>
          </div>
          {appState === 'result' && (
            <button onClick={resetApp} className="p-2 bg-emerald-500 hover:bg-emerald-400 rounded-full transition-colors">
              <RefreshCw className="w-5 h-5 text-white" />
            </button>
          )}
        </header>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 overflow-y-auto relative bg-slate-50">
          
          {/* HOME STATE: Upload or Take Photo */}
          {appState === 'home' && (
            <div className="flex flex-col items-center justify-center h-full p-6 space-y-8">
              <div className="text-center space-y-4">
                <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
                  <Leaf className="w-12 h-12 text-emerald-600" />
                </div>
                <h2 className="text-2xl font-extrabold text-slate-800">Identify Plant Diseases</h2>
                <p className="text-slate-500 text-sm px-4">
                  Take a clear photo of an affected leaf, or upload one from your gallery to instantly detect diseases and get solutions.
                </p>
              </div>

              <div className="w-full space-y-4 mt-8">
                <button 
                  onClick={() => triggerFileInput('camera')}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-2xl font-semibold shadow-lg shadow-emerald-200 flex items-center justify-center space-x-2 transition-all active:scale-95"
                >
                  <Camera className="w-6 h-6" />
                  <span>Take Photo</span>
                </button>

                <button 
                  onClick={() => triggerFileInput('gallery')}
                  className="w-full bg-white hover:bg-slate-50 text-emerald-700 border-2 border-emerald-200 py-4 rounded-2xl font-semibold shadow-sm flex items-center justify-center space-x-2 transition-all active:scale-95"
                >
                  <Upload className="w-6 h-6" />
                  <span>Upload from Gallery</span>
                </button>
              </div>

              {/* Hidden File Input */}
              <input 
                type="file" 
                accept="image/*" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
                className="hidden" 
              />
            </div>
          )}

          {/* ANALYZING STATE: Loading Screen */}
          {appState === 'analyzing' && (
            <div className="flex flex-col items-center justify-center h-full p-6 bg-slate-900 bg-opacity-95 text-white absolute inset-0 z-20">
              <div className="relative w-48 h-48 mb-8 rounded-2xl overflow-hidden shadow-2xl border-4 border-slate-700">
                {selectedImage && <img src={selectedImage} alt="Scanning" className="w-full h-full object-cover opacity-60" />}
                {/* Scanning Animation Overlay */}
                <div className="absolute top-0 left-0 w-full h-1 bg-emerald-400 shadow-[0_0_15px_#34d399] animate-[scan_2s_ease-in-out_infinite]"></div>
              </div>
              <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin mb-4" />
              <h3 className="text-xl font-bold animate-pulse">Analyzing Leaf Model...</h3>
              <p className="text-slate-400 mt-2 text-sm">Running OpenML PlantNet...</p>
            </div>
          )}

          {/* RESULT STATE: Display Prediction, Cause, and Solution */}
          {appState === 'result' && analysisResult && (
            <div className="pb-10">
              {/* Image Header */}
              <div className="w-full h-64 relative bg-slate-200">
                {selectedImage && <img src={selectedImage} alt="Analyzed Plant" className="w-full h-full object-cover" />}
                <button 
                  onClick={resetApp}
                  className="absolute top-4 left-4 p-2 bg-black bg-opacity-50 hover:bg-opacity-70 rounded-full text-white backdrop-blur-sm transition-all"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              </div>

              {/* Result Content */}
              <div className="p-6 -mt-6 relative bg-slate-50 rounded-t-3xl shadow-[0_-10px_20px_rgba(0,0,0,0.05)]">
                
                {/* Status Badge */}
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-2xl font-extrabold text-slate-800 leading-tight">
                      {analysisResult.name}
                    </h2>
                    <p className="text-sm font-medium text-emerald-600 mt-1 flex items-center">
                      Confidence: {(analysisResult.confidence * 100).toFixed(0)}%
                    </p>
                  </div>
                  
                  {analysisResult.severity === 'None' ? (
                    <div className="bg-emerald-100 text-emerald-700 p-3 rounded-full">
                      <CheckCircle className="w-6 h-6" />
                    </div>
                  ) : (
                    <div className={`p-3 rounded-full ${analysisResult.severity === 'Critical' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
                      <AlertTriangle className="w-6 h-6" />
                    </div>
                  )}
                </div>

                {/* Details Cards */}
                <div className="space-y-4">
                  {/* Cause Card */}
                  <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                    <h3 className="text-md font-bold text-slate-800 mb-2 flex items-center">
                      <Info className="w-5 h-5 mr-2 text-indigo-500" />
                      Cause & Details
                    </h3>
                    <div className="mb-2">
                      <span className="inline-block bg-slate-100 text-slate-600 text-xs font-semibold px-2 py-1 rounded-md mb-2">
                        {analysisResult.type}
                      </span>
                      {analysisResult.severity !== 'None' && (
                        <span className={`inline-block ml-2 text-xs font-semibold px-2 py-1 rounded-md mb-2 ${
                          analysisResult.severity === 'Critical' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'
                        }`}>
                          Severity: {analysisResult.severity}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-600 text-sm leading-relaxed">
                      {analysisResult.cause}
                    </p>
                  </div>

                  {/* Solution Card */}
                  <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-100 shadow-sm">
                    <h3 className="text-md font-bold text-emerald-800 mb-2 flex items-center">
                      <Leaf className="w-5 h-5 mr-2 text-emerald-600" />
                      Recommended Solution
                    </h3>
                    <p className="text-emerald-700 text-sm leading-relaxed">
                      {analysisResult.solution}
                    </p>
                  </div>
                </div>

              </div>
            </div>
          )}

        </main>
        
        {/* Custom Styles for Animation */}
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes scan {
            0% { top: 0; opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { top: 100%; opacity: 0; }
          }
        `}} />
      </div>
    </div>
  );
}