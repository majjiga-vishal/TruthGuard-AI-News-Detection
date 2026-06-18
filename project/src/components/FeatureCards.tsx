import React from 'react';
import { Shield, Zap, Eye, Globe } from 'lucide-react';

export default function FeatureCards() {
  const features = [
    {
      icon: Shield,
      title: 'AI-Powered Detection',
      description: 'Advanced machine learning algorithms analyze content patterns and source credibility in real-time.',
    },
    {
      icon: Zap,
      title: 'Instant Analysis',
      description: 'Get immediate results with lightning-fast processing and comprehensive fraud detection.',
    },
    {
      icon: Eye,
      title: 'Deep Verification',
      description: 'Cross-reference multiple sources and fact-checking databases for accurate assessment.',
    },
    {
      icon: Globe,
      title: 'Global Coverage',
      description: 'Monitor news sources worldwide with support for multiple languages and regions.',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
      {features.map((feature, index) => (
        <div
          key={index}
          className="bg-black/40 backdrop-blur-md rounded-xl border border-red-500/30 p-6 hover:bg-black/60 hover:border-red-500/50 transition-all duration-300 hover:scale-105 group"
        >
          <div className="w-14 h-14 bg-gradient-to-r from-red-600 to-red-700 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
            <feature.icon className="w-7 h-7 text-white" />
          </div>
          
          <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
          <p className="text-red-100 leading-relaxed">{feature.description}</p>
        </div>
      ))}
    </div>
  );
}