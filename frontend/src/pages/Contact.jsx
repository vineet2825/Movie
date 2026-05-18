import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, HelpCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const Contact = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !email || !msg) {
      return toast.error('Please fill in all fields');
    }
    toast.success('Your message has been sent successfully! Our team will get back to you shortly.');
    setName('');
    setEmail('');
    setMsg('');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-16 space-y-16">
      {/* Title */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tight">Contact Us</h1>
        <p className="text-sm text-zinc-550 max-w-2xl mx-auto">
          Got questions? We would love to hear from you. Drop us a message or find our contact details below.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Contact Info Sidebar */}
        <div className="space-y-4 col-span-1">
          <div className="glass p-6 rounded-3xl space-y-6 border border-white/5">
            <h3 className="text-base font-bold text-white uppercase tracking-tight border-b border-white/5 pb-4">
              Get in Touch
            </h3>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-brand-red flex-shrink-0" />
                <div>
                  <h4 className="font-bold text-white mb-0.5">Corporate Office</h4>
                  <p className="text-zinc-500 leading-relaxed">Kathoon, India</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-brand-red flex-shrink-0" />
                <div>
                  <h4 className="font-bold text-white mb-0.5">Hotline Support</h4>
                  <p className="text-zinc-500 font-semibold">+91 9358213665</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-brand-red flex-shrink-0" />
                <div>
                  <h4 className="font-bold text-white mb-0.5">Customer Support</h4>
                  <p className="text-zinc-500 font-semibold">rishantpraj@gmail.com</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Message Form */}
        <div className="md:col-span-2">
          <div className="glass p-8 rounded-3xl space-y-6 border border-white/5 relative overflow-hidden">
            <h3 className="text-base font-bold text-white uppercase tracking-tight border-b border-white/5 pb-4">
              Send a Message
            </h3>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                <div className="space-y-1.5 col-span-1">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Your Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-zinc-950 border border-white/5 rounded-2xl px-4 py-3 text-sm focus:border-brand-red outline-none transition-all text-white animate-in"
                  />
                </div>

                <div className="space-y-1.5 col-span-1">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-zinc-950 border border-white/5 rounded-2xl px-4 py-3 text-sm focus:border-brand-red outline-none transition-all text-white"
                  />
                </div>

                <div className="space-y-1.5 col-span-2">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Your Inquiry / Message</label>
                  <textarea
                    required
                    rows="4"
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                    className="w-full bg-zinc-950 border border-white/5 rounded-2xl px-4 py-3 text-sm focus:border-brand-red outline-none transition-all text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="bg-brand-red hover:bg-brand-accent text-white px-8 py-3.5 rounded-2xl text-sm font-bold tracking-wide transition-all shadow flex items-center gap-1.5"
              >
                <Send className="h-4 w-4" />
                Submit Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
