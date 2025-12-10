import React, { useState, useRef, useEffect } from 'react';
import { Upload, Image as ImageIcon, Sparkles, ChevronLeft, Download, RefreshCw, X, Edit3, ArrowRight, Wand2, Aperture, Zap, Check, Lock, Star, MessageSquare, Shield, Globe, Hexagon, Triangle, Circle, Camera, User, Layers } from 'lucide-react';
import { AppState, HeadshotStyle, PRESET_STYLES } from './types';
import StyleCard from './components/StyleCard';
import LoadingSpinner from './components/LoadingSpinner';
import ComparisonSlider from './components/ComparisonSlider';
import LegalModal, { LegalType } from './components/LegalModal';
import { generateImageEdit, fileToGenerativePart } from './services/geminiService';

const EXAMPLE_HEADSHOTS = [
  { url: "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=400&fit=crop", style: "Corporate" },
  { url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=400&fit=crop", style: "Executive" },
  { url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&fit=crop", style: "Outdoor" },
  { url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&fit=crop", style: "Tech" },
  { url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=400&fit=crop", style: "Creative" },
  { url: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?q=80&w=400&fit=crop", style: "Studio" },
  { url: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=400&fit=crop", style: "Business" },
  { url: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=400&fit=crop", style: "Natural" },
];

const TESTIMONIALS = [
  {
    name: "Sarah Jenkins",
    role: "Marketing Director",
    text: "I was skeptical about AI photos, but this saved me $500 on a studio session. The lighting is absolutely indistinguishable from a professional shoot.",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&fit=crop"
  },
  {
    name: "David Chen",
    role: "Software Engineer",
    text: "Used the 'Modern Tech' style for my LinkedIn. Recruiters actually started commenting on how professional my profile looked. Worth every penny.",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&fit=crop"
  },
  {
    name: "Elena Rodriguez",
    role: "Real Estate Agent",
    text: "I needed a quick update for my business cards. ProShot generated a perfect outdoor headshot in seconds. The identity preservation is spot on.",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=150&fit=crop"
  }
];

const FAQS = [
  { q: "Is my data private?", a: "Yes. Your photos are processed securely and deleted from our servers after generation." },
  { q: "Can I use these for commercial purposes?", a: "Absolutely. You own 100% of the rights to your generated headshots." },
  { q: "What if I'm not happy with the result?", a: "We offer a satisfaction guarantee. If the AI misses the mark, you can regenerate for free." },
];

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.LANDING);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<HeadshotStyle | null>(null);
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [legalType, setLegalType] = useState<LegalType | null>(null);
  const [pendingScroll, setPendingScroll] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle pending scrolls when state changes to LANDING
  useEffect(() => {
    if (appState === AppState.LANDING && pendingScroll) {
      // Small timeout to ensure DOM is rendered
      setTimeout(() => {
        const element = document.getElementById(pendingScroll);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
        setPendingScroll(null);
      }, 100);
    }
  }, [appState, pendingScroll]);

  const scrollToSection = (sectionId: string) => {
    if (appState !== AppState.LANDING) {
      setPendingScroll(sectionId);
      setAppState(AppState.LANDING);
    } else {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setSelectedFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
        setAppState(AppState.CONFIGURE);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      const file = event.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        setSelectedFile(file);
        const reader = new FileReader();
        reader.onload = (e) => {
          setImagePreview(e.target?.result as string);
          setAppState(AppState.CONFIGURE);
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleGenerate = async () => {
    if (!selectedFile) return;
    if (!selectedStyle && !customPrompt.trim()) {
        setError("Please select a style or enter a custom prompt.");
        return;
    }

    setAppState(AppState.GENERATING);
    setError(null);

    try {
      const imageData = await fileToGenerativePart(selectedFile);
      
      // Base instruction to enforce professional headshot constraints
      const baseInstruction = `
        Task: Transform the input image into a professional, high-quality headshot.
        CRITICAL RULES:
        1. PRESERVE IDENTITY: You must strictly maintain the facial features, structure, ethnicity, and expression of the person in the input image. Do not generate a new person.
        2. COMPOSITION: Ensure the result is a standard head-and-shoulders portrait composition. If the input is a wide shot, crop and focus on the subject.
        3. QUALITY: Upgrade to 8k resolution, photorealistic, sharp focus, and professional skin texture.
        4. TRANSFORMATION: Replace the original background and clothing to match the requested style below. Ensure the final image looks like it was taken by a professional photographer.
      `;

      let specificStyle = '';
      if (selectedStyle) {
        specificStyle = `TARGET STYLE: ${selectedStyle.prompt}`;
        if (customPrompt.trim()) {
           specificStyle += ` ADDITIONAL DETAILS: ${customPrompt}`;
        }
      } else {
        specificStyle = `TARGET STYLE: ${customPrompt}. Ensure this results in a professional-looking headshot environment.`;
      }

      const finalPrompt = `${baseInstruction}\n\n${specificStyle}`;

      const resultUrl = await generateImageEdit(imageData.data, finalPrompt, imageData.mimeType);
      
      setGeneratedImage(resultUrl);
      setAppState(AppState.RESULT);
    } catch (err: any) {
      console.error(err);
      setError("Failed to generate image. Please try again. " + (err.message || ''));
      setAppState(AppState.ERROR);
    }
  };

  const resetApp = () => {
    setAppState(AppState.UPLOAD);
    setSelectedFile(null);
    setImagePreview(null);
    setSelectedStyle(null);
    setCustomPrompt('');
    setGeneratedImage(null);
    setError(null);
  };

  const handleBackToConfigure = () => {
    setAppState(AppState.CONFIGURE);
  };

  // View: Landing
  const renderLanding = () => (
    <div className="flex flex-col min-h-screen animate-in fade-in duration-700">
      <div className="flex-1 flex flex-col items-center pt-16 pb-16 text-center px-4 overflow-hidden w-full">
        
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-900 border border-zinc-800 text-[#ccff00] text-sm font-bold tracking-wide mb-8 shadow-lg">
          <Zap className="w-4 h-4 fill-current" />
          <span>AI POWERED STUDIO</span>
        </div>
        
        {/* Hero Text */}
        <h1 className="text-6xl md:text-8xl font-extrabold text-white mb-6 tracking-tight max-w-5xl leading-[0.9]">
          Turn Selfies into <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ccff00] to-emerald-400">Masterpieces</span>
        </h1>
        
        <p className="text-xl text-zinc-400 mb-12 max-w-2xl leading-relaxed font-medium">
          Ditch the expensive photographer. Use our advanced AI to instantly generate studio-quality professional headshots from your casual photos.
        </p>
        
        <button 
          onClick={() => setAppState(AppState.UPLOAD)}
          className="group relative px-10 py-5 bg-[#ccff00] hover:bg-[#b3e600] text-black font-black text-xl rounded-full transition-all shadow-[0_0_40px_rgba(204,255,0,0.3)] hover:shadow-[0_0_60px_rgba(204,255,0,0.5)] hover:-translate-y-1 z-20"
        >
          <span className="flex items-center gap-2 uppercase tracking-wider">
            Start Creating
            <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
          </span>
        </button>

        {/* Features / How it works Section (New) */}
        <div id="features" className="mt-32 w-full max-w-6xl mx-auto px-4 grid md:grid-cols-3 gap-8">
            <div className="p-6 rounded-3xl bg-zinc-900/30 border border-zinc-800 hover:border-[#ccff00]/50 transition-colors group">
                <div className="w-14 h-14 bg-zinc-800 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-[#ccff00] transition-colors">
                    <Upload className="w-7 h-7 text-zinc-400 group-hover:text-black" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">1. Upload Selfie</h3>
                <p className="text-zinc-400">Take a casual photo in decent lighting. No need for a studio setup.</p>
            </div>
            <div className="p-6 rounded-3xl bg-zinc-900/30 border border-zinc-800 hover:border-[#ccff00]/50 transition-colors group">
                <div className="w-14 h-14 bg-zinc-800 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-[#ccff00] transition-colors">
                    <Layers className="w-7 h-7 text-zinc-400 group-hover:text-black" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">2. Choose Style</h3>
                <p className="text-zinc-400">Select from Corporate, Tech, Outdoor, or describe your own unique setting.</p>
            </div>
            <div className="p-6 rounded-3xl bg-zinc-900/30 border border-zinc-800 hover:border-[#ccff00]/50 transition-colors group">
                <div className="w-14 h-14 bg-zinc-800 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-[#ccff00] transition-colors">
                    <Download className="w-7 h-7 text-zinc-400 group-hover:text-black" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">3. Download</h3>
                <p className="text-zinc-400">Get your high-resolution, professional headshot in seconds.</p>
            </div>
        </div>

        {/* Style Roulette (Infinite Marquee) */}
        <div id="examples" className="mt-32 w-full relative group/marquee mb-32">
          <div className="flex items-center justify-center mb-10">
              <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-[0.3em] flex items-center gap-4">
                 <span className="h-px w-8 bg-zinc-800"></span>
                 Available Styles
                 <span className="h-px w-8 bg-zinc-800"></span>
              </h3>
          </div>
          
          <div className="relative w-full flex overflow-hidden">
              <div className="flex animate-scroll pause-on-hover gap-6 w-max px-6">
                  {[...EXAMPLE_HEADSHOTS, ...EXAMPLE_HEADSHOTS].map((shot, idx) => (
                     <div key={idx} className="relative w-64 aspect-[3/4] rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900 shrink-0 group transition-transform duration-500 hover:scale-105 hover:border-[#ccff00] shadow-2xl">
                        <img src={shot.url} className="w-full h-full object-cover" alt={shot.style} />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                            <span className="text-[#ccff00] font-bold text-lg tracking-wide">{shot.style}</span>
                        </div>
                     </div>
                  ))}
              </div>
              <div className="absolute left-0 top-0 bottom-0 w-24 md:w-48 bg-gradient-to-r from-black to-transparent z-10 pointer-events-none"></div>
              <div className="absolute right-0 top-0 bottom-0 w-24 md:w-48 bg-gradient-to-l from-black to-transparent z-10 pointer-events-none"></div>
          </div>
        </div>

        {/* Trust Logos */}
        <div className="w-full max-w-5xl mx-auto mb-32 px-4">
          <p className="text-zinc-500 text-sm font-bold uppercase tracking-widest mb-8">Trusted by professionals at</p>
          <div className="flex flex-wrap justify-center gap-12 md:gap-24 opacity-40 grayscale hover:grayscale-0 transition-all duration-500">
             <div className="flex items-center gap-2"><Hexagon className="w-8 h-8 text-white" /><span className="text-xl font-bold text-white">AcmeCorp</span></div>
             <div className="flex items-center gap-2"><Triangle className="w-8 h-8 text-white" /><span className="text-xl font-bold text-white">Vertex</span></div>
             <div className="flex items-center gap-2"><Circle className="w-8 h-8 text-white" /><span className="text-xl font-bold text-white">Orbit</span></div>
             <div className="flex items-center gap-2"><Globe className="w-8 h-8 text-white" /><span className="text-xl font-bold text-white">Global</span></div>
          </div>
        </div>

        {/* Testimonials */}
        <div className="w-full max-w-6xl mx-auto px-4 mb-32">
           <h2 className="text-3xl md:text-5xl font-bold text-white mb-16">Loved by thousands</h2>
           <div className="grid md:grid-cols-3 gap-8">
              {TESTIMONIALS.map((t, i) => (
                <div key={i} className="p-8 rounded-3xl bg-zinc-900/40 border border-zinc-800 text-left hover:border-zinc-700 transition-colors">
                  <div className="flex gap-1 mb-4">
                    {[1,2,3,4,5].map(star => <Star key={star} className="w-4 h-4 text-[#ccff00] fill-current" />)}
                  </div>
                  <p className="text-zinc-300 mb-6 leading-relaxed">"{t.text}"</p>
                  <div className="flex items-center gap-4">
                    <img src={t.avatar} alt={t.name} className="w-12 h-12 rounded-full object-cover border-2 border-zinc-800" />
                    <div>
                      <div className="text-white font-bold">{t.name}</div>
                      <div className="text-zinc-500 text-sm">{t.role}</div>
                    </div>
                  </div>
                </div>
              ))}
           </div>
        </div>

        {/* Pricing Section */}
        <div id="pricing" className="max-w-4xl mx-auto w-full px-4 mb-32">
          <h2 className="text-3xl font-bold text-white mb-12">Simple Pricing for Professionals</h2>
          <div className="grid md:grid-cols-2 gap-8">
            {/* Free Tier */}
            <div className="p-8 rounded-3xl border border-zinc-800 bg-zinc-900/50 flex flex-col items-start">
              <div className="bg-zinc-800 px-3 py-1 rounded-lg text-xs font-bold text-zinc-400 mb-4 uppercase tracking-wider">Starter</div>
              <h3 className="text-4xl font-bold text-white mb-2">Free</h3>
              <p className="text-zinc-400 mb-6">Perfect for testing the waters.</p>
              <ul className="space-y-3 mb-8 text-left w-full">
                <li className="flex items-center gap-3 text-zinc-300"><Check className="w-4 h-4 text-zinc-500" /> 1 generated photo per day</li>
                <li className="flex items-center gap-3 text-zinc-300"><Check className="w-4 h-4 text-zinc-500" /> Standard resolution</li>
                <li className="flex items-center gap-3 text-zinc-300"><Check className="w-4 h-4 text-zinc-500" /> Watermarked result</li>
              </ul>
              <button 
                 onClick={() => setAppState(AppState.UPLOAD)}
                 className="w-full py-3 rounded-xl border border-zinc-700 text-white hover:bg-zinc-800 transition-colors font-bold"
              >
                Try for Free
              </button>
            </div>
            {/* Pro Tier */}
            <div className="relative p-8 rounded-3xl border border-[#ccff00] bg-zinc-900/80 flex flex-col items-start shadow-[0_0_40px_rgba(204,255,0,0.1)]">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#ccff00] text-black px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg">
                Most Popular
              </div>
              <div className="bg-[#ccff00]/10 px-3 py-1 rounded-lg text-xs font-bold text-[#ccff00] mb-4 uppercase tracking-wider">Professional</div>
              <h3 className="text-4xl font-bold text-white mb-2">$9.99</h3>
              <p className="text-zinc-400 mb-6">One-time payment. 50 credits.</p>
              <ul className="space-y-3 mb-8 text-left w-full">
                <li className="flex items-center gap-3 text-white"><Check className="w-4 h-4 text-[#ccff00]" /> 50 generated photos</li>
                <li className="flex items-center gap-3 text-white"><Check className="w-4 h-4 text-[#ccff00]" /> 8K Ultra-High Resolution</li>
                <li className="flex items-center gap-3 text-white"><Check className="w-4 h-4 text-[#ccff00]" /> No Watermarks</li>
                <li className="flex items-center gap-3 text-white"><Check className="w-4 h-4 text-[#ccff00]" /> Commercial Usage Rights</li>
              </ul>
              <button 
                 onClick={() => setAppState(AppState.UPLOAD)}
                 className="w-full py-3 rounded-xl bg-[#ccff00] hover:bg-[#b3e600] text-black transition-colors font-bold shadow-lg"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="max-w-3xl mx-auto w-full px-4 mb-32">
            <h2 className="text-3xl font-bold text-white mb-12">Frequently Asked Questions</h2>
            <div className="space-y-6 text-left">
                {FAQS.map((faq, i) => (
                    <div key={i} className="p-6 rounded-2xl bg-zinc-900/30 border border-zinc-800">
                        <h3 className="text-lg font-bold text-white mb-2">{faq.q}</h3>
                        <p className="text-zinc-400">{faq.a}</p>
                    </div>
                ))}
            </div>
        </div>

        {/* Footer */}
        <footer className="w-full border-t border-white/5 pt-16 pb-8">
            <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-12 mb-12 text-left">
                <div className="col-span-1 md:col-span-2">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="w-8 h-8 bg-[#ccff00] rounded-lg flex items-center justify-center">
                             <ImageIcon className="w-5 h-5 text-black" />
                        </div>
                        <span className="text-xl font-bold text-white">ProShot.AI</span>
                    </div>
                    <p className="text-zinc-500 max-w-sm">The world's most advanced AI headshot generator. Professional studio quality from the comfort of your home.</p>
                </div>
                <div>
                    <h4 className="text-white font-bold mb-4">Product</h4>
                    <ul className="space-y-2 text-zinc-500">
                        <li><button onClick={() => scrollToSection('features')} className="hover:text-[#ccff00] transition-colors">Features</button></li>
                        <li><button onClick={() => scrollToSection('pricing')} className="hover:text-[#ccff00] transition-colors">Pricing</button></li>
                        <li><button onClick={() => scrollToSection('examples')} className="hover:text-[#ccff00] transition-colors">Examples</button></li>
                    </ul>
                </div>
                <div>
                    <h4 className="text-white font-bold mb-4">Legal</h4>
                    <ul className="space-y-2 text-zinc-500">
                        <li><button onClick={() => setLegalType('privacy')} className="hover:text-[#ccff00] transition-colors">Privacy Policy</button></li>
                        <li><button onClick={() => setLegalType('terms')} className="hover:text-[#ccff00] transition-colors">Terms of Service</button></li>
                        <li><button onClick={() => setLegalType('cookies')} className="hover:text-[#ccff00] transition-colors">Cookie Policy</button></li>
                    </ul>
                </div>
            </div>
            <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between text-zinc-600 text-sm">
                <p>&copy; 2024 ProShot AI Inc. All rights reserved.</p>
                <div className="flex items-center gap-6 mt-4 md:mt-0">
                    <MessageSquare className="w-4 h-4 hover:text-white cursor-pointer" />
                    <Shield className="w-4 h-4 hover:text-white cursor-pointer" />
                </div>
            </div>
        </footer>

      </div>
    </div>
  );

  // View: Upload
  const renderUpload = () => (
    <div className="flex flex-col items-center justify-center min-h-[60vh] animate-in slide-in-from-bottom-4 duration-500">
      <button 
        onClick={() => setAppState(AppState.LANDING)}
        className="self-start mb-8 flex items-center gap-2 text-zinc-500 hover:text-white transition-colors font-medium"
      >
        <ChevronLeft className="w-5 h-5" />
        Back home
      </button>

      <div 
        className="w-full max-w-xl p-12 border border-zinc-800 rounded-3xl bg-zinc-900/30 hover:bg-zinc-900/80 hover:border-[#ccff00]/50 hover:shadow-[0_0_30px_rgba(204,255,0,0.1)] transition-all cursor-pointer group text-center backdrop-blur-sm"
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="w-24 h-24 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-8 group-hover:scale-110 group-hover:bg-[#ccff00] transition-all duration-300">
          <Upload className="w-10 h-10 text-zinc-400 group-hover:text-black" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-3">Upload your selfie</h2>
        <p className="text-zinc-400 mb-8 text-lg">Drag & drop or click to browse</p>
        <div className="text-xs text-zinc-500 font-bold tracking-widest uppercase bg-zinc-950 inline-block px-4 py-2 rounded-lg border border-zinc-800">
          JPG · PNG · WEBP
        </div>
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*"
          onChange={handleFileSelect}
        />
      </div>
      
      <div className="mt-12 text-center max-w-lg opacity-60">
        <h3 className="text-zinc-500 font-medium text-sm flex items-center justify-center gap-2">
          <Zap className="w-4 h-4" />
          Powered by advanced AI
        </h3>
      </div>
    </div>
  );

  // View: Configure
  const renderConfigure = () => (
    <div className="flex flex-col lg:flex-row gap-8 min-h-[60vh] animate-in slide-in-from-bottom-8 duration-500">
      {/* Left: Image Preview */}
      <div className="lg:w-5/12 flex flex-col gap-4">
        <div className="relative rounded-3xl overflow-hidden border border-zinc-800 bg-zinc-900 shadow-2xl aspect-[3/4]">
          {imagePreview && (
            <img 
              src={imagePreview} 
              alt="Original" 
              className="w-full h-full object-cover"
            />
          )}
          <button 
            onClick={resetApp}
            className="absolute top-4 right-4 p-3 bg-black/50 hover:bg-red-500/80 rounded-full text-white backdrop-blur-md transition-colors border border-white/10"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 to-transparent">
            <p className="text-white font-bold tracking-wide">ORIGINAL IMAGE</p>
          </div>
        </div>
      </div>

      {/* Right: Controls */}
      <div className="lg:w-7/12 flex flex-col">
        <div className="mb-8">
          <h2 className="text-4xl font-extrabold text-white mb-3">Select Style</h2>
          <p className="text-zinc-400 text-lg">Choose your professional persona.</p>
        </div>

        {/* Presets Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {PRESET_STYLES.map((style) => (
            <StyleCard 
              key={style.id} 
              style={style} 
              isSelected={selectedStyle?.id === style.id && !customPrompt}
              onSelect={(s) => {
                setSelectedStyle(s);
                setCustomPrompt('');
              }} 
            />
          ))}
        </div>

        {/* Custom Prompt Input */}
        <div className="mb-8 p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800">
            <div className="flex items-center gap-2 mb-4">
                <Edit3 className="w-5 h-5 text-[#ccff00]" />
                <label className="text-sm font-bold text-white uppercase tracking-wider">Custom Prompt</label>
            </div>
            <div className="relative">
                <textarea
                    value={customPrompt}
                    onChange={(e) => {
                        setCustomPrompt(e.target.value);
                        if (e.target.value) setSelectedStyle(null);
                    }}
                    placeholder="Describe your specific vision (e.g., 'Cyberpunk neon background', 'Vintage 80s film grain', 'Surreal minimalist void')..."
                    className={`w-full bg-black border rounded-xl p-4 text-white placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-[#ccff00] transition-all resize-none ${
                        customPrompt ? 'border-[#ccff00]' : 'border-zinc-800'
                    }`}
                    rows={3}
                />
            </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={!selectedStyle && !customPrompt}
          className={`
            mt-auto w-full py-5 rounded-2xl font-black text-lg uppercase tracking-widest flex items-center justify-center gap-3 transition-all
            ${(!selectedStyle && !customPrompt)
              ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700'
              : 'bg-[#ccff00] hover:bg-[#b3e600] text-black shadow-[0_0_30px_rgba(204,255,0,0.3)] hover:-translate-y-1'
            }
          `}
        >
          <Sparkles className="w-6 h-6" />
          Generate
        </button>
      </div>
    </div>
  );

  // View: Result
  const renderResult = () => (
    <div className="flex flex-col items-center animate-in zoom-in-95 duration-500">
      <div className="w-full max-w-5xl">
        <button 
          onClick={handleBackToConfigure}
          className="mb-8 flex items-center gap-2 text-zinc-500 hover:text-white transition-colors font-medium"
        >
          <ChevronLeft className="w-5 h-5" />
          Back to options
        </button>
        
        {/* Comparison Slider Section */}
        <div className="mb-12">
            <div className="aspect-[16/10] md:aspect-[21/9] w-full">
                {generatedImage && imagePreview && (
                    <ComparisonSlider beforeImage={imagePreview} afterImage={generatedImage} />
                )}
            </div>
        </div>

        {/* Action / Monetization Section */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 backdrop-blur-sm">
            <h3 className="text-2xl font-bold text-white mb-6 text-center">Download Your Professional Headshot</h3>
            <div className="grid md:grid-cols-2 gap-6">
                
                {/* Free Option */}
                <button 
                    onClick={() => {
                        const link = document.createElement('a');
                        link.href = generatedImage || '';
                        link.download = 'proshot-free-watermarked.png';
                        link.click();
                    }}
                    className="flex items-center justify-between p-4 rounded-xl border border-zinc-700 bg-black/20 hover:bg-zinc-800 transition-colors group"
                >
                    <div className="text-left">
                        <div className="font-bold text-white group-hover:text-zinc-200">Standard Download</div>
                        <div className="text-xs text-zinc-500">JPG · 1080px · Watermarked</div>
                    </div>
                    <span className="text-zinc-400 font-medium">Free</span>
                </button>

                {/* Paid Option (Mockup) */}
                <button 
                    onClick={() => alert("This would open Stripe/Payment Gateway!")}
                    className="relative flex items-center justify-between p-4 rounded-xl bg-[#ccff00] hover:bg-[#b3e600] text-black transition-colors shadow-lg hover:shadow-[0_0_20px_rgba(204,255,0,0.4)] group overflow-hidden"
                >
                    <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                    <div className="text-left relative z-10">
                        <div className="font-bold flex items-center gap-2">
                             <Lock className="w-4 h-4" /> Unlock HD Pro
                        </div>
                        <div className="text-xs text-black/70 font-medium">PNG · 4K/8K · No Watermark</div>
                    </div>
                    <span className="relative z-10 font-black text-lg">$4.99</span>
                </button>
            </div>
        </div>

        <div className="mt-12 flex justify-center gap-6">
            <button 
                onClick={() => setAppState(AppState.CONFIGURE)}
                className="px-6 py-3 rounded-lg text-zinc-400 hover:text-white transition-colors flex items-center gap-2 text-sm font-medium"
            >
                <RefreshCw className="w-4 h-4" />
                Generate New Version
            </button>
            <button 
                onClick={resetApp}
                className="px-6 py-3 rounded-lg text-zinc-400 hover:text-white transition-colors flex items-center gap-2 text-sm font-medium"
            >
                Start Over
            </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen text-slate-50 selection:bg-[#ccff00] selection:text-black font-sans">
        {/* Header */}
        <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-black/50 backdrop-blur-xl">
            <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setAppState(AppState.LANDING)}>
                    <div className="w-10 h-10 bg-[#ccff00] rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(204,255,0,0.4)] group-hover:shadow-[0_0_25px_rgba(204,255,0,0.6)] transition-all">
                        <ImageIcon className="w-6 h-6 text-black" />
                    </div>
                    <h1 className="text-2xl font-black tracking-tight text-white group-hover:text-[#ccff00] transition-colors">
                        ProShot<span className="font-light opacity-50">.AI</span>
                    </h1>
                </div>
                {appState !== AppState.LANDING && (
                    <div className="hidden md:flex items-center gap-2 text-xs font-bold tracking-wider px-3 py-1 rounded-full bg-white/5 text-zinc-400 border border-white/10">
                        <Sparkles className="w-3 h-3 text-[#ccff00]" />
                        AI STUDIO
                    </div>
                )}
            </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-6 py-32 min-h-screen">
            <LegalModal isOpen={!!legalType} type={legalType} onClose={() => setLegalType(null)} />

            {appState === AppState.LANDING && renderLanding()}

            {appState === AppState.UPLOAD && renderUpload()}
            
            {appState === AppState.CONFIGURE && renderConfigure()}
            
            {appState === AppState.GENERATING && (
                <div className="min-h-[60vh] flex items-center justify-center">
                    <LoadingSpinner message="Enhancing resolution, relighting scene, and applying style transfer..." />
                </div>
            )}
            
            {appState === AppState.RESULT && renderResult()}

            {appState === AppState.ERROR && (
                 <div className="min-h-[50vh] flex flex-col items-center justify-center text-center max-w-md mx-auto">
                    <div className="w-20 h-20 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center mb-8 animate-pulse">
                        <X className="w-10 h-10 text-red-500" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-3">Generation Failed</h3>
                    <p className="text-zinc-400 mb-8 leading-relaxed">{error || "An unexpected error occurred during generation."}</p>
                    <button 
                        onClick={() => setAppState(AppState.CONFIGURE)}
                        className="px-8 py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl transition-colors font-medium border border-zinc-700"
                    >
                        Try Again
                    </button>
                 </div>
            )}
        </main>
    </div>
  );
};

export default App;