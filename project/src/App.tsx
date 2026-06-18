import React, { useEffect, useState } from 'react';
import { Shield, ArrowDown } from 'lucide-react';
import AnimatedBackground from './components/AnimatedBackground';
import SearchSection from './components/SearchSection';
import FeatureCards from './components/FeatureCards';
import StatsSection from './components/StatsSection';

function App() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSearch = () => {
    document.getElementById('search')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden">
      <AnimatedBackground />
      
      {/* Hero Section */}
      <section className="min-h-screen flex items-center justify-center relative z-20 px-4">
        <div className="text-center max-w-5xl mx-auto">
          <div 
            className="transform transition-transform duration-1000"
            style={{ transform: `translateY(${scrollY * 0.1}px)` }}
          >
            <div className="w-32 h-32 bg-gradient-to-r from-red-600 to-red-700 rounded-full flex items-center justify-center mx-auto mb-8 animate-pulse shadow-2xl shadow-red-500/30">
              <Shield className="w-16 h-16 text-white" />
            </div>
            
            <h1 className="text-6xl md:text-8xl font-bold text-white mb-6 leading-tight">
              <span className="bg-gradient-to-r from-red-400 to-red-600 bg-clip-text text-transparent">
                Truth
              </span>
              <span className="text-white">Guard</span>
            </h1>
            
            <p className="text-2xl md:text-3xl text-red-100 mb-8 font-light">
              AI-Powered Fraud News Detection
            </p>
            
            <p className="text-lg text-red-200/80 mb-12 max-w-3xl mx-auto leading-relaxed">
              Protect yourself from misinformation with cutting-edge artificial intelligence. 
              Instantly verify news authenticity and detect fraudulent content.
            </p>
            
            <button 
              onClick={scrollToSearch}
              className="bg-gradient-to-r from-red-600 to-red-700 text-white px-8 py-4 rounded-2xl font-semibold text-lg hover:from-red-700 hover:to-red-800 transition-all duration-300 transform hover:scale-105 shadow-2xl shadow-red-500/30"
            >
              Start Verification
            </button>
          </div>
          
          <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce">
            <ArrowDown className="w-8 h-8 text-red-300" />
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section id="search" className="py-20 relative z-20 px-4">
        <SearchSection />
      </section>

      {/* Features Section */}
      <section className="py-20 relative z-20 px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Advanced Detection Technology
          </h2>
          <p className="text-xl text-red-200 max-w-3xl mx-auto">
            Our AI system combines multiple verification methods to deliver unparalleled accuracy in fraud detection.
          </p>
        </div>
        <FeatureCards />
      </section>

      {/* Stats Section */}
      <section className="py-20 relative z-20 px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-6">Trusted Worldwide</h2>
          <p className="text-xl text-red-200">Real-time statistics from our global fraud detection network</p>
        </div>
        <StatsSection />
      </section>

      {/* Call to Action */}
      <section className="py-20 relative z-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-black/40 backdrop-blur-md rounded-3xl border border-red-500/30 p-12">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Stay Protected from Misinformation
            </h2>
            <p className="text-xl text-red-100 mb-8 max-w-2xl mx-auto">
              Join millions who trust TruthGuard to verify their news. 
              Start protecting yourself from fraud news today.
            </p>
            
            <button 
              onClick={scrollToSearch}
              className="bg-gradient-to-r from-red-600 to-red-700 text-white px-8 py-4 rounded-2xl font-semibold text-lg hover:from-red-700 hover:to-red-800 transition-all duration-300 transform hover:scale-105 shadow-2xl shadow-red-500/30"
            >
              Verify News Now
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 relative z-20 px-4 border-t border-red-500/20">
        <div className="max-w-6xl mx-auto text-center">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-r from-red-600 to-red-700 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-white">TruthGuard</span>
          </div>
          <p className="text-red-300 mb-6">Defending truth in the digital age</p>
          <p className="text-red-400 text-sm">
            © 2024 TruthGuard. Advanced AI-powered fraud news detection technology.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;