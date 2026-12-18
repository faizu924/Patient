import React, { useState } from 'react';
import {
  User,
  Check,
  Clock,
  ShieldCheck,
  Scale,
  Activity,
  Target,
  Droplets,
  Flame,
  Wheat,
  Drumstick,
  Apple,
  Info,
  Sun,
  Utensils,
  Coffee,
  Moon,
  Calendar,
} from 'lucide-react';

import { formatDisplayDate } from '../utils/dates';

const INITIAL_MEALS = [
  {
    id: 'breakfast',
    title: 'Breakfast',
    time: '7:00 AM',
    status: 'Served',
    icon: Sun,
    iconClass: 'bg-amber-50 text-amber-500',
    items: ['Oat Porridge with Milk', '1 Boiled Egg', '1 Glass of Milk'],
  },
  {
    id: 'lunch',
    title: 'Lunch',
    time: '1:00 PM',
    status: 'Served',
    icon: Utensils,
    iconClass: 'bg-emerald-50 text-emerald-600',
    items: [
      'Steamed Rice',
      'Dal Tadka',
      'Mixed Vegetable Curry',
      'Curd',
      'Seasonal Vegetables (Carrot)',
    ],
  },
  {
    id: 'snack',
    title: 'Evening Snack',
    time: '4:30 PM',
    status: 'Pending',
    icon: Coffee,
    iconClass: 'bg-purple-50 text-purple-600',
    items: ['Fruit Bowl (Banana, Papaya)', 'Green Tea'],
  },
  {
    id: 'dinner',
    title: 'Dinner',
    time: '8:00 PM',
    status: 'Pending',
    icon: Moon,
    iconClass: 'bg-sky-50 text-sky-600',
    items: ['2 Chapati', 'Mix Veg Sabji', 'Moong Dal', 'Curd'],
  },
  {
    id: 'latenight',
    title: 'Late Night',
    time: '10:30 PM',
    status: 'Pending',
    icon: Clock,
    iconClass: 'bg-violet-50 text-violet-600',
    items: ['Turmeric Milk'],
  },
];

export default function DietPage({ patient }) {
  const [dietView, setDietView] = useState('overview'); // 'overview' | 'schedule' | 'previous'
  const [meals, setMeals] = useState(INITIAL_MEALS);

  const patientName = patient?.name || 'Rajesh Kumar';
  const todayLabel = formatDisplayDate(0).date;
  const previousDays = [
    {
      date: formatDisplayDate(-1).date,
      calories: '1,860 kcal',
      compliance: 'Completed',
      meals: [
        { name: 'Breakfast (7:30 AM)', items: 'Idli (3) with Sambar, 1 Boiled Egg' },
        { name: 'Lunch (1:15 PM)', items: 'Brown Rice, Palak Dal, Cucumber Salad, Curd' },
        { name: 'Evening Snack (4:45 PM)', items: 'Roasted Makhana, Green Tea' },
        { name: 'Dinner (8:00 PM)', items: '2 Multigrain Roti, Paneer Bhurji, Vegetable Soup' },
      ],
    },
    {
      date: formatDisplayDate(-2).date,
      calories: '1,910 kcal',
      compliance: 'Completed',
      meals: [
        { name: 'Breakfast (7:15 AM)', items: 'Vegetable Poha, 1 Glass Skim Milk' },
        { name: 'Lunch (1:00 PM)', items: 'Steamed Rice, Rajma Masala, Beans Poriyal, Buttermilk' },
        { name: 'Evening Snack (4:30 PM)', items: 'Apple & Papaya Bowl, Herbal Tea' },
        { name: 'Dinner (8:15 PM)', items: '2 Chapati, Lauki Sabji, Moong Dal' },
      ],
    },
  ];

  const toggleMealStatus = (id) => {
    setMeals((prev) =>
      prev.map((m) =>
        m.id === id
          ? { ...m, status: m.status === 'Served' ? 'Pending' : 'Served' }
          : m
      )
    );
  };

  return (
    <div className="space-y-4">
      {/* Header + View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-slate-900">Diet Plan</h1>

        <div className="inline-flex items-center bg-white border border-slate-200/80 rounded-xl p-1">
          <button
            type="button"
            onClick={() => setDietView('overview')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              dietView === 'overview'
                ? 'bg-teal-50 text-bloom-teal'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Diet Overview
          </button>
          <button
            type="button"
            onClick={() => setDietView('schedule')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              dietView === 'schedule'
                ? 'bg-teal-50 text-bloom-teal'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Today&apos;s Diet Plan
          </button>
          <button
            type="button"
            onClick={() => setDietView('previous')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              dietView === 'previous'
                ? 'bg-teal-50 text-bloom-teal'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Previous Diet
          </button>
        </div>
      </div>

      {/* Patient Summary Card */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-full bg-sky-50 border border-sky-100 text-bloom-blue flex items-center justify-center shrink-0">
              <User className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">
                  {patientName}
                </h2>
                <span className="px-2 py-0.5 rounded-md bg-sky-50 text-bloom-blue text-[10px] font-semibold">
                  OP Patient
                </span>
              </div>
              <div className="text-xs font-semibold text-bloom-blue mt-0.5">
                UHID: {patient?.id || 'OPD987654'}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {patient?.age || '35 Years'}, {patient?.gender || 'Male'} ·{' '}
                OPD Consultation
              </div>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
            <Check className="w-3.5 h-3.5" /> Active Plan
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-bloom-blue shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400">Allergies</div>
              <div className="font-bold text-slate-800">None</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Scale className="w-4 h-4 text-bloom-blue shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400">BMI / Type</div>
              <div className="font-bold text-slate-800">
                24.1 kg/m² · Normal
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Activity className="w-4 h-4 text-bloom-blue shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400">Activity Level</div>
              <div className="font-bold text-slate-800">Moderate</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Target className="w-4 h-4 text-bloom-blue shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400">Goal</div>
              <div className="font-bold text-slate-800">
                Maintain Healthy Weight
              </div>
            </div>
          </div>
        </div>
      </section>

      {dietView === 'overview' ? (
        /* Diet Overview View */
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-5">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Diet Overview</h2>
            <p className="text-xs text-slate-500">
              A balanced diet plan with the right combination of nutrients for a
              healthy lifestyle.
            </p>
          </div>

          {/* 5 Macro Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              {
                val: '1900',
                title: 'Daily Calories',
                sub: 'Recommended',
                icon: Flame,
                cls: 'bg-purple-50 text-purple-600',
              },
              {
                val: '60%',
                title: 'Carbohydrates',
                sub: '285g / 1140 cal',
                icon: Wheat,
                cls: 'bg-amber-50 text-amber-600',
              },
              {
                val: '20%',
                title: 'Protein',
                sub: '95g / 380 cal',
                icon: Drumstick,
                cls: 'bg-rose-50 text-rose-500',
              },
              {
                val: '20%',
                title: 'Fats',
                sub: '42g / 380 cal',
                icon: Apple,
                cls: 'bg-emerald-50 text-emerald-600',
              },
              {
                val: '2.5 L',
                title: 'Water Intake',
                sub: 'Daily Goal',
                icon: Droplets,
                cls: 'bg-sky-50 text-sky-600',
              },
            ].map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.title}
                  className="rounded-xl border border-slate-200/70 bg-slate-50/40 p-3.5 flex items-center gap-3"
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${m.cls}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-base font-extrabold text-slate-900">
                      {m.val}
                    </div>
                    <div className="text-xs font-bold text-slate-700">
                      {m.title}
                    </div>
                    <div className="text-[10px] text-slate-500">{m.sub}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Food Varieties & Protein / Carb Sources */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
            <div className="rounded-xl border border-slate-200/70 p-4 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                Suggested Food Varieties
              </h3>
              {[
                {
                  t: 'Grains & Cereals',
                  d: 'Brown Rice, Oats, Quinoa, Whole Wheat Roti, Millets',
                },
                {
                  t: 'Fruits',
                  d: 'Apple, Banana, Orange, Papaya, Berries, Guava',
                },
                {
                  t: 'Vegetables',
                  d: 'Broccoli, Spinach, Carrot, Beans, Capsicum, Cucumber',
                },
                {
                  t: 'Dairy & Alternatives',
                  d: 'Low Fat Milk, Curd, Paneer, Almond Milk, Greek Yogurt',
                },
                {
                  t: 'Healthy Fats',
                  d: 'Nuts, Seeds, Avocado, Olive Oil, Flaxseeds',
                },
              ].map((item) => (
                <div key={item.t} className="py-1 border-b border-slate-50 last:border-0">
                  <div className="font-bold text-slate-800">{item.t}</div>
                  <div className="text-slate-500">{item.d}</div>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200/70 p-4 space-y-2.5">
                <h3 className="text-sm font-bold text-slate-900">
                  Protein Sources
                </h3>
                {[
                  {
                    t: 'Plant Based',
                    d: 'Moong Dal, Lentils, Chickpeas, Rajma, Tofu, Soya',
                    qty: '40-50g/day',
                  },
                  {
                    t: 'Animal Based',
                    d: 'Chicken Breast, Fish, Egg Whites, Turkey, Lean Meat',
                    qty: '30-35g/day',
                  },
                  {
                    t: 'Dairy Based',
                    d: 'Greek Yogurt, Cottage Cheese, Paneer, Low Fat Milk',
                    qty: '20-25g/day',
                  },
                ].map((p) => (
                  <div
                    key={p.t}
                    className="flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-slate-800">{p.t}</div>
                      <div className="text-slate-500">{p.d}</div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-bloom-blue font-semibold shrink-0">
                      {p.qty}
                    </span>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-slate-200/70 p-4 space-y-2.5">
                <h3 className="text-sm font-bold text-slate-900">
                  Good Carbohydrate Sources
                </h3>
                {[
                  {
                    t: 'Complex Carbs',
                    d: 'Brown Rice, Quinoa, Oats, Sweet Potato, Whole Wheat Bread',
                    qty: '200-250g/day',
                  },
                  {
                    t: 'Fibre Rich Carbs',
                    d: 'Millets, Barley, Fruits, Vegetables, Beans, Lentils',
                    qty: '50-70g/day',
                  },
                ].map((c) => (
                  <div
                    key={c.t}
                    className="flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-slate-800">{c.t}</div>
                      <div className="text-slate-500">{c.d}</div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-bloom-blue font-semibold shrink-0">
                      {c.qty}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-sky-50/70 border border-sky-100 px-4 py-3 flex items-start gap-2.5 text-xs text-slate-700">
            <Info className="w-4 h-4 text-bloom-blue shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-slate-900">Diet Note</div>
              <div>
                Eat fresh, home-cooked meals. Avoid processed food, sugary
                drinks and deep fried items. Consistency is the key to a healthy
                lifestyle.
              </div>
            </div>
          </div>
        </section>
      ) : dietView === 'schedule' ? (
        /* Today's Diet Plan Meal Schedule */
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Today&apos;s Diet Plan
            </h2>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              {todayLabel}
            </span>
          </div>

          <div className="space-y-3">
            {meals.map((meal) => {
              const Icon = meal.icon;
              const isServed = meal.status === 'Served';
              return (
                <div
                  key={meal.id}
                  className="rounded-xl border border-slate-200/70 p-4 flex flex-wrap items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${meal.iconClass}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-sm font-bold text-slate-900">
                          {meal.title}
                        </span>
                        <span className="text-xs font-semibold text-bloom-blue">
                          {meal.time}
                        </span>
                      </div>
                      <ul className="list-disc pl-4 mt-1.5 space-y-0.5 text-xs text-slate-600">
                        {meal.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleMealStatus(meal.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition ${
                      isServed
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-sky-50 text-bloom-blue border-sky-200'
                    }`}
                  >
                    {isServed ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                    <span>{meal.status}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        /* Previous Diet History */
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Previous Diet History
              </h2>
              <p className="text-xs text-slate-500">
                Completed meal plans from previous days.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {previousDays.map((day) => (
              <div
                key={day.date}
                className="rounded-xl border border-slate-200/70 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-900">
                    <Calendar className="w-3.5 h-3.5 text-bloom-teal" />
                    <span>{day.date}</span>
                    <span className="text-slate-400 font-normal">
                      · {day.calories}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                    <Check className="w-3 h-3" /> {day.compliance}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  {day.meals.map((m) => (
                    <div
                      key={m.name}
                      className="rounded-lg bg-slate-50/70 border border-slate-100 p-2.5"
                    >
                      <div className="font-bold text-slate-800">{m.name}</div>
                      <div className="text-slate-600 mt-0.5">{m.items}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
