import React from 'react';
import { Users, ShieldCheck, HeartPulse, Headphones } from 'lucide-react';
import BloomLogo, { LotusIcon } from './BloomLogo';

export default function AuthBrandingPanel({ showFourCards = false }) {
  const cards = [
    {
      icon: Users,
      iconBg: 'bg-teal-50 text-bloom-teal',
      barColor: 'bg-bloom-teal',
      title: 'Patient First',
      desc: showFourCards ? 'Care that puts you first.' : 'Personalized care for every patient.',
    },
    {
      icon: ShieldCheck,
      iconBg: 'bg-pink-50 text-bloom-pink',
      barColor: 'bg-bloom-pink',
      title: 'Safe & Secure',
      desc: 'Your health information is always protected.',
    },
    {
      icon: HeartPulse,
      iconBg: 'bg-teal-50 text-bloom-teal',
      barColor: 'bg-bloom-teal',
      title: 'Better Health',
      desc: 'Advanced technology for better outcomes.',
    },
  ];

  if (showFourCards) {
    cards.push({
      icon: Headphones,
      iconBg: 'bg-teal-50 text-bloom-teal',
      barColor: 'bg-bloom-teal',
      title: '24/7 Support',
      desc: 'We are always here to help you anytime.',
    });
  }

  return (
    <div className="flex flex-col justify-between h-full">
      <div>
        <BloomLogo />

        <h1 className="mt-6 text-3xl sm:text-4xl font-extrabold text-slate-900 leading-[1.15] tracking-tight">
          Compassionate Care,
          <br />
          Better <span className="text-bloom-pink">Outcomes.</span>
        </h1>

        <div className="w-14 h-0.5 bg-bloom-teal/40 my-4 rounded-full" />

        <p className="text-sm sm:text-[15px] text-slate-600 max-w-md leading-relaxed">
          Bloom Life Hospital is dedicated to providing world-class healthcare with
          compassion, innovation and trust.
        </p>
      </div>

      {/* Hospital Reception Lobby Visual */}
      <div className="relative mt-6 rounded-2xl overflow-hidden shadow-lg shadow-teal-900/5 border border-white/90 bg-white">
        <img
          src="/hospital-lobby.jpg"
          alt="BloomLife Hospital Reception Desk"
          className="w-full h-52 sm:h-60 object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-white/50 to-transparent pointer-events-none" />
        {/* Subtle wall branding badge */}
        <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-xl shadow-sm border border-slate-100 flex items-center gap-1.5">
          <LotusIcon className="w-5 h-5" />
          <div className="leading-none">
            <span className="text-xs font-bold text-bloom-teal">Bloom</span>
            <span className="text-xs font-bold text-bloom-pink">Life</span>
            <div className="text-[7px] tracking-[0.2em] text-slate-500 font-semibold">
              HOSPITAL
            </div>
          </div>
        </div>
      </div>

      {/* Feature Cards */}
      <div
        className={`mt-5 grid gap-3 ${
          showFourCards ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-1 sm:grid-cols-3'
        }`}
      >
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white/90 backdrop-blur-sm rounded-xl p-3.5 border border-slate-100 shadow-sm flex flex-col items-center text-center"
            >
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center mb-2 ${card.iconBg}`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold text-slate-800">{card.title}</h3>
              <p className="text-[11px] text-slate-500 mt-1 leading-snug">{card.desc}</p>
              <div className={`w-6 h-0.5 rounded-full mt-2.5 ${card.barColor}`} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
