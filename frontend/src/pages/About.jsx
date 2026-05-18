import React from 'react';

const About = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 py-16 space-y-16">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tight">About CineBook</h1>
        <p className="text-sm text-zinc-550 max-w-2xl mx-auto">
          We are redefining the cinema ticket booking experience. Elegant user interfaces, visual seat selectors, and secure ticket downloads.
        </p>
      </div>

      {/* Our Mission */}
      <div className="glass p-8 rounded-3xl flex flex-col md:flex-row items-center gap-8 border border-white/5">
        <div className="w-full md:w-1/2 aspect-video rounded-2xl overflow-hidden shadow border border-white/10">
          <img
            src="https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=600&auto=format&fit=crop"
            alt="Theater"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="space-y-4 md:w-1/2">
          <h2 className="text-2xl font-black text-white uppercase tracking-tight">Our Core Mission</h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            At CineBook, our goal is to build bridges between cinemagoers and theater venues. We aim to minimize lines, increase ticketing transparency, and offer movie enthusiasts a beautiful gateway to check active seats visually.
          </p>
        </div>
      </div>
    </div>
  );
};

export default About;
