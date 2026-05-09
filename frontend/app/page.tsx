"use client";
import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Fan, Droplet, Power, Sparkles, Leaf } from "lucide-react";

export default function Home() {
  const [formData, setFormData] = useState({
    tempreature: 25, humidity: 60, water_level: 80, N: 200, P: 200, K: 200, hour: 12, minute: 30,  
  });
  
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [selectedShap, setSelectedShap] = useState("Cooling_Fan");

  const handleChange = (e: any) => {
    setFormData({ ...formData, [e.target.name]: parseFloat(e.target.value) });
  };

  const handlePredict = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      setResult(data);
    } catch (error) {
      console.error("Error", error);
      alert("Ensure Python backend is running on port 8000!");
    }
    setLoading(false);
  };

  const getShapData = () => {
    if (!result) return [];
    return Object.entries(result.shap_explanations[selectedShap])
      .map(([name, value]) => ({ name, impact: Number(value) }))
      .sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));
  };

  const generateExplanation = () => {
    if (!result) return "Awaiting data...";
    const shapDict = result.shap_explanations[selectedShap];
    const isOn = result.predictions[selectedShap];
    const deviceName = selectedShap.replace(/_/g, ' ');
    
    const pushersOn: any[] = [];
    const pushersOff: any[] = [];

    Object.entries(shapDict).forEach(([key, val]) => {
      const impact = Number(val);
      const name = key.replace(/_/g, ' ');
      let unit = "";
      if (key === "tempreature") unit = "°C";
      else if (key === "humidity" || key === "water_level") unit = "%";
      else if (key === "hour") unit = ":00";

      const actualVal = formData[key as keyof typeof formData];
      const sign = impact > 0 ? '+' : '';
      const formattedString = `${name} [${actualVal}${unit}, Impact: ${sign}${impact.toFixed(3)}]`;

      if (impact > 0) pushersOn.push({ text: formattedString, val: impact });
      if (impact < 0) pushersOff.push({ text: formattedString, val: impact });
    });

    pushersOn.sort((a, b) => b.val - a.val);
    pushersOff.sort((a, b) => a.val - b.val);

    if (isOn) {
      let text = `The model decided to turn the ${deviceName} ON. `;
      if (pushersOn.length > 0) text += `The primary trigger was the ${pushersOn[0].text}, which strongly indicated the device was needed. `;
      if (pushersOff.length > 0) text += `Even though the ${pushersOff[0].text} suggested it might not be necessary, the overall conditions were too severe to ignore.`;
      return text;
    } else {
      let text = `The model decided to keep the ${deviceName} OFF. `;
      if (pushersOff.length > 0) text += `The main reason is the ${pushersOff[0].text}, which indicates conditions are currently safe. `;
      if (pushersOn.length > 0) text += `While the ${pushersOn[0].text} slightly pushed for turning it on, it was not severe enough to activate the system.`;
      return text;
    }
  };

  const getSliderStyle = (key: string) => {
    if (key === "tempreature") return { accent: "accent-amber-500", text: "text-amber-700", bg: "bg-amber-100" };
    if (key === "humidity" || key === "water_level") return { accent: "accent-cyan-500", text: "text-cyan-700", bg: "bg-cyan-100" };
    if (key === "N" || key === "P" || key === "K") return { accent: "accent-indigo-500", text: "text-indigo-700", bg: "bg-indigo-100" };
    return { accent: "accent-slate-500", text: "text-slate-700", bg: "bg-slate-200" };
  };

  return (
    <main className="h-screen w-full bg-gradient-to-b from-emerald-100 via-slate-50 to-emerald-100 p-4 flex flex-col overflow-hidden font-sans">
      
      <header className="bg-white px-6 py-4 rounded-xl shadow-sm border border-slate-200 flex justify-between items-center shrink-0 mb-4">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-100 p-2.5 rounded-xl text-emerald-600">
            <Leaf size={22} />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-800 tracking-tight">SmartFarm<span className="text-emerald-600 font-light">AI</span></h1>
          </div>
        </div>
        <button 
          onClick={handlePredict} disabled={loading}
          className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-emerald-700 transition-all disabled:opacity-50 flex items-center gap-2 active:scale-95"
        >
          <Power size={18} /> {loading ? "Analyzing..." : "Run Model Prediction"}
        </button>
      </header>

      <div className="flex-1 flex flex-row gap-4 min-h-0">
        
        <div className="w-1/4 bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
          <h2 className="text-xs font-bold text-slate-500 mb-4 border-b border-slate-100 pb-3 uppercase tracking-widest">Environmental Sensors</h2>
          <div className="flex-1 overflow-y-auto pr-3 space-y-5 custom-scrollbar">
            {Object.keys(formData).map((key) => {
              const style = getSliderStyle(key);
              return (
                <div key={key} className="flex flex-col group">
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">{key.replace('_', ' ')}</label>
                    <span className={`text-xs font-black px-2 py-0.5 rounded-md ${style.bg} ${style.text}`}>
                      {formData[key as keyof typeof formData]}
                    </span>
                  </div>
                  <input
                    type="range" name={key}
                    min={0} max={key === "tempreature" ? 50 : key === "humidity" || key === "water_level" ? 100 : key === "hour" ? 23 : key === "minute" ? 59 : 255}
                    value={formData[key as keyof typeof formData]} onChange={handleChange}
                    className={`w-full ${style.accent} h-1.5 bg-slate-200 rounded-lg cursor-pointer transition-all`}
                  />
                </div>
              )
            })}
          </div>
        </div>

        <div className="w-3/4 flex flex-col gap-4 min-h-0">
          
          <div className="grid grid-cols-3 gap-4 shrink-0">
            {result ? Object.keys(result.predictions).map((device) => {
              const isOn = result.predictions[device];
              return (
                <div key={device} className={`p-4 rounded-xl shadow-sm border transition-all duration-300 flex items-center justify-between ${isOn ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200'}`}>
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl transition-colors ${isOn ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                      {device === "Cooling_Fan" ? <Fan size={22} className={isOn ? "animate-spin" : ""}/> : <Droplet size={22} />}
                    </div>
                    <span className="text-sm font-extrabold text-slate-700">{device.replace(/_/g, ' ')}</span>
                  </div>
                  <div className={`px-4 py-1.5 rounded-lg text-xs font-black tracking-widest ${isOn ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                    {isOn ? 'ON' : 'OFF'}
                  </div>
                </div>
              )
            }) : (
              [1, 2, 3].map(i => <div key={i} className="bg-white h-[72px] rounded-xl border border-dashed border-slate-300"></div>)
            )}
          </div>

          <div className="flex-1 bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex flex-col min-h-0">
            <div className="flex justify-between items-center mb-4 shrink-0">
              <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Explainable AI (SHAP)</h2>
              <select 
                value={selectedShap} onChange={(e) => setSelectedShap(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2 font-bold outline-none cursor-pointer hover:bg-slate-100 transition-colors"
              >
                <option value="Cooling_Fan">Cooling Fan Reasoning</option>
                <option value="Watering_Pump">Watering Pump Reasoning</option>
                <option value="Main_Water_Pump">Main Water Pump Reasoning</option>
              </select>
            </div>

            <div className="flex-1 min-h-0 w-full relative">
              {result ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={getShapData()} layout="vertical" margin={{ left: 40, right: 20, top: 10, bottom: 0 }}>
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#475569', fontWeight: 700 }} />
                    <Tooltip 
                      cursor={{fill: '#f8fafc'}} 
                      formatter={() => ["", ""]} separator="" itemStyle={{display: 'none'}} 
                      contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} 
                      labelStyle={{fontWeight: '800', color: '#1e293b'}} 
                      labelFormatter={(label) => `${label} impact`} 
                    />
                    <Bar dataKey="impact" radius={[0, 4, 4, 0]} barSize={18}>
                      {getShapData().map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.impact > 0 ? '#10b981' : '#f43f5e'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-sm font-medium text-slate-400 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                  Run prediction to view AI reasoning weights.
                </div>
              )}
            </div>
          </div>

          <div className="bg-emerald-50 p-5 rounded-xl shadow-sm border border-emerald-100 shrink-0 flex items-start gap-4">
            <div className="bg-white p-2.5 rounded-full shadow-sm border border-emerald-100 shrink-0 mt-0.5">
              <Sparkles className="text-emerald-500" size={20} />
            </div>
            <div>
              <h4 className="text-xs font-black text-emerald-900 uppercase tracking-widest mb-1.5">AI Translator</h4>
              <p className="text-sm font-medium text-emerald-900 leading-relaxed">
                {result ? generateExplanation() : "Adjust the sensors and run the prediction. The AI will explain its thought process here in plain English."}
              </p>
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}