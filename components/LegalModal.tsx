import React from 'react';
import { X, Shield, Scale, Cookie } from 'lucide-react';

export type LegalType = 'privacy' | 'terms' | 'cookies';

interface LegalModalProps {
  isOpen: boolean;
  type: LegalType | null;
  onClose: () => void;
}

const LegalModal: React.FC<LegalModalProps> = ({ isOpen, type, onClose }) => {
  if (!isOpen || !type) return null;

  const getContent = () => {
    switch (type) {
      case 'privacy':
        return {
          title: 'Privacy Policy',
          icon: <Shield className="w-6 h-6 text-[#ccff00]" />,
          content: (
            <div className="space-y-6 text-zinc-300">
              <p className="text-sm text-zinc-500 uppercase tracking-widest font-bold">Last updated: October 2024</p>
              
              <section>
                <h4 className="text-white font-bold text-lg mb-2">1. Information Collection</h4>
                <p>We only collect the images you upload for the specific purpose of generating your headshot. These images are processed in real-time. We do not require account registration for free usage, minimizing data collection.</p>
              </section>

              <section>
                <h4 className="text-white font-bold text-lg mb-2">2. Data Processing & Retention</h4>
                <p>Your original uploads and generated images are processed via Google's Gemini API. Data is transient; we automatically flush user session data from our immediate processing servers within 24 hours. We do not use your personal photos to train our public AI models.</p>
              </section>

              <section>
                <h4 className="text-white font-bold text-lg mb-2">3. Third-Party Sharing</h4>
                <p>We do not sell, trade, or rent your personal identification information. Processing data is shared securely with Google Cloud solely for the purpose of image generation.</p>
              </section>
            </div>
          )
        };
      case 'terms':
        return {
          title: 'Terms of Service',
          icon: <Scale className="w-6 h-6 text-[#ccff00]" />,
          content: (
            <div className="space-y-6 text-zinc-300">
              <p className="text-sm text-zinc-500 uppercase tracking-widest font-bold">Last updated: October 2024</p>

              <section>
                <h4 className="text-white font-bold text-lg mb-2">1. Acceptance of Terms</h4>
                <p>By accessing ProShot.AI, you agree to be bound by these Terms of Service. If you do not agree, please do not use our services.</p>
              </section>

              <section>
                <h4 className="text-white font-bold text-lg mb-2">2. Usage License & Copyright</h4>
                <p><strong>You own the images you generate.</strong> Upon generation, we grant you a perpetual, worldwide, non-exclusive license to use the assets for personal and commercial purposes. We claim no ownership over the likeness of the individual in the photos.</p>
              </section>

              <section>
                <h4 className="text-white font-bold text-lg mb-2">3. Prohibited Use</h4>
                <p>You may not use this service to generate deepfakes of public figures, explicit content, or images of individuals without their consent. Violation of this policy will result in immediate ban.</p>
              </section>
            </div>
          )
        };
      case 'cookies':
        return {
          title: 'Cookie Policy',
          icon: <Cookie className="w-6 h-6 text-[#ccff00]" />,
          content: (
            <div className="space-y-6 text-zinc-300">
              <p className="text-sm text-zinc-500 uppercase tracking-widest font-bold">Last updated: October 2024</p>
              
              <section>
                <h4 className="text-white font-bold text-lg mb-2">What are cookies?</h4>
                <p>Cookies are small text files stored on your device. We use them sparingly to ensure the website functions correctly.</p>
              </section>

              <section>
                <h4 className="text-white font-bold text-lg mb-2">How we use them</h4>
                <ul className="list-disc pl-5 space-y-2">
                    <li><strong>Essential Cookies:</strong> Required for the upload and generation process to maintain your session.</li>
                    <li><strong>Analytics:</strong> We use anonymous analytics to understand which styles are most popular.</li>
                </ul>
              </section>
            </div>
          )
        };
      default:
        return { title: '', icon: null, content: null };
    }
  };

  const { title, icon, content } = getContent();

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-3xl shadow-2xl flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-zinc-800">
          <div className="flex items-center gap-3">
            {icon}
            <h2 className="text-2xl font-bold text-white">{title}</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-zinc-800 rounded-full transition-colors text-zinc-400 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto custom-scrollbar">
          {content}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-zinc-800 bg-zinc-900/50 rounded-b-3xl flex justify-end">
            <button 
                onClick={onClose}
                className="px-6 py-2 bg-white text-black font-bold rounded-lg hover:bg-zinc-200 transition-colors"
            >
                Close
            </button>
        </div>
      </div>
    </div>
  );
};

export default LegalModal;