import React, { useState, useEffect, useRef } from 'react';

interface CounterProps {
  end: number;
  duration: number;
  suffix?: string;
}

function Counter({ end, duration, suffix = '' }: CounterProps) {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    let startTime: number;
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      
      setCount(Math.floor(progress * end));
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [isVisible, end, duration]);

  return (
    <div ref={ref} className="text-4xl font-bold text-white">
      {count.toLocaleString()}{suffix}
    </div>
  );
}

export default function StatsSection() {
  const stats = [
    {
      value: 2847,
      suffix: '+',
      label: 'Articles Analyzed',
    },
    {
      value: 94,
      suffix: '%',
      label: 'Accuracy Rate',
    },
    {
      value: 156,
      suffix: '',
      label: 'Countries Covered',
    },
    {
      value: 12,
      suffix: 'M+',
      label: 'Users Protected',
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
      {stats.map((stat, index) => (
        <div
          key={index}
          className="text-center p-6 bg-black/40 backdrop-blur-md rounded-xl border border-red-500/30 hover:bg-black/60 transition-all duration-300"
        >
          <Counter
            end={stat.value}
            duration={2000}
            suffix={stat.suffix}
          />
          
          <h3 className="text-lg font-semibold text-red-100 mt-2">
            {stat.label}
          </h3>
        </div>
      ))}
    </div>
  );
}