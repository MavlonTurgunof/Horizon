export interface GymExercise {
  id: string;
  name: string;
  sets: string;
}

export interface GymDay {
  id: string;
  label: string;
  focus: string;
  exercises: GymExercise[];
}

export interface GymPhase {
  id: string;
  title: string;
  dates: string;
  note?: string;
  days: GymDay[];
}

interface DayInput {
  label: string;
  focus: string;
  exercises: [name: string, sets: string][];
}

// Mashq id'lari bosqich + kun + tartib raqamidan yasaladi (full-1-0).
// Belgilar shu id bilan saqlanadi: mashqlar tartibini o'zgartirmang,
// yangilarini kun oxiriga qo'shing.
function phase(
  id: string,
  title: string,
  dates: string,
  days: DayInput[],
  note?: string,
): GymPhase {
  return {
    id,
    title,
    dates,
    note,
    days: days.map((day, d) => ({
      id: `${id}-${d + 1}`,
      label: day.label,
      focus: day.focus,
      exercises: day.exercises.map(([name, sets], e) => ({
        id: `${id}-${d + 1}-${e}`,
        name,
        sets,
      })),
    })),
  };
}

export const GYM_GOAL =
  "2–3 oyda oldingi formaga qaytish, keyin massa yig'ish. Bu oy asosiysi tanani qayta o'rgatish.";

export const GYM_PHASES: GymPhase[] = [
  phase('full', 'Full body', '9–27-dekabr', [
    {
      label: '1-kun',
      focus: 'Butun tana',
      exercises: [
        ['Squat', '3×10'],
        ['Bench press', '3×10'],
        ['Yuqori blok tortish', '3×10'],
        ['Yelkaga press', '2×12'],
        ['Biceps', '2×12'],
        ['Planka', '3×30 s'],
      ],
    },
    {
      label: '2-kun',
      focus: 'Butun tana',
      exercises: [
        ['Leg press', '3×10'],
        ['Qiya gantel press', '3×10'],
        ['Gorizontal blok tortish', '3×10'],
        ["Yonga ko'tarish", '2×15'],
        ['Ruminiya tortishi', '3×10'],
        ['Triceps', '2×12'],
      ],
    },
    {
      label: '3-kun',
      focus: 'Butun tana',
      exercises: [
        ['Squat', '3×10'],
        ['Bench press', '3×10'],
        ['Yuqori blok yoki turnik', '3×8–10'],
        ['Yelkaga press', '2×12'],
        ['Leg curl', '2×12'],
        ['Biceps va triceps', '2×12'],
      ],
    },
  ]),
  phase(
    'split',
    "Bo'lingan dastur",
    '28-dekabrdan',
    [
      {
        label: '1-kun',
        focus: "Ko'krak, yelka, triceps",
        exercises: [
          ['Bench press', '3×8–10'],
          ['Qiya gantel press', '3×10'],
          ['Yelkaga press', '3×10'],
          ["Yonga ko'tarish", '3×12–15'],
          ['Triceps (blokda)', '3×12'],
        ],
      },
      {
        label: '2-kun',
        focus: 'Orqa, biceps',
        exercises: [
          ['Yuqori blok yoki turnik', '3×8–10'],
          ['Gorizontal blok tortish', '3×10'],
          ['Ruminiya tortishi', '3×10'],
          ['Biceps (shtanga yoki gantel)', '3×12'],
          ['Hammer biceps', '2×12'],
        ],
      },
      {
        label: '3-kun',
        focus: 'Oyoq, press',
        exercises: [
          ['Squat', '3×8–10'],
          ['Leg press', '3×10'],
          ['Leg curl', '3×12'],
          ['Boldir', '3×15'],
          ['Planka', '3×40 s'],
        ],
      },
    ],
    "1-yanvar bayram: 3-kunni 31-dekabrga surish mumkin. Mashqlar hozircha namuna, o'zingniki bilan almashtir.",
  ),
];

export const GYM_RULES: string[] = [
  '5–10 daqiqa razminka',
  'Birinchi hafta 2 podxoddan, yengil vaznda',
  "Hamma takror toza chiqsa, keyingi safar vaznni ozgina oshir",
  "Guruch/grechka, tovuq/tuxum, ko'katlar, suv va 7–9 soat uyqu",
  "Gainerni qo'shsang, yarim porsiyadan",
];
