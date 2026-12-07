export interface RoadmapTask {
  id: string;
  text: string;
}

export interface RoadmapGroup {
  title: string;
  tasks: RoadmapTask[];
}

export interface RoadmapStage {
  id: string;
  number: number;
  title: string;
  duration: string;
  goal: string;
  parallel?: string;
  groups: RoadmapGroup[];
  resources: string[];
  tips?: string[];
}

interface StageInput extends Omit<RoadmapStage, 'groups'> {
  groups: { title: string; tasks: string[] }[];
}

// Vazifa id'lari bosqich + guruh + tartib raqamidan yasaladi (s1-0-2).
// Belgilangan vazifalar shu id bilan saqlanadi, shuning uchun mavjud
// vazifalar tartibini o'zgartirmang, yangilarini guruh oxiriga qo'shing.
function stage(input: StageInput): RoadmapStage {
  return {
    ...input,
    groups: input.groups.map((group, g) => ({
      title: group.title,
      tasks: group.tasks.map((text, t) => ({ id: `${input.id}-${g}-${t}`, text })),
    })),
  };
}

export const ROADMAP_STAGES: RoadmapStage[] = [
  stage({
    id: 's1',
    number: 1,
    title: "Python va ma'lumot bilan ishlash",
    duration: '4–6 hafta',
    goal: "Istalgan CSV faylni ochib, tozalab, grafik bilan tahlil qila olish. ML ishining taxminan 70% qismi aynan shu.",
    groups: [
      {
        title: "O'rganish",
        tasks: [
          'Python mustahkamlash: list/dict comprehension, funksiyalar, OOP, fayllar, venv',
          "Jupyter Notebook yoki VS Code'da notebook bilan ishlash",
          'NumPy: array, shape, indexing, broadcasting, vektorlashgan amallar',
          "Pandas: DataFrame, filtrlash, groupby, merge/join, NaN, ma'lumot turlari",
          'Matplotlib va Seaborn: histogram, scatter, line, boxplot, heatmap',
          "EDA: ma'lumotga birinchi qarashda nimalarni tekshirish kerak",
        ],
      },
      {
        title: 'Mini-loyiha',
        tasks: [
          "Kaggle'dan dataset tanlash (Titanic yoki uy narxlari)",
          'EDA: 5–7 ta grafik, har biri ostida bitta xulosa',
        ],
      },
      {
        title: 'Tugatish mezoni',
        tasks: [
          "Notebook'ga qaramasdan groupby, merge va bo'sh qiymatlarni to'ldirishni yoza olaman",
        ],
      },
    ],
    resources: [
      'Kaggle Learn: Python, Pandas, Data Visualization',
      'Jake VanderPlas, Python Data Science Handbook (bepul onlayn)',
    ],
  }),
  stage({
    id: 's2',
    number: 2,
    title: 'Matematika',
    duration: '8–10 hafta',
    parallel: '1–4-bosqichlar bilan parallel, haftasiga 2–3 soat',
    goal: "Isbotlash emas, nima bo'layotganini tushunish. Har mavzuni ML'da qayerda ishlatilishi bilan bog'lang.",
    groups: [
      {
        title: "O'rganish (muhimlik tartibida)",
        tasks: [
          "Statistika: o'rtacha, median, dispersiya, standart og'ish, korrelyatsiya, taqsimotlar",
          'Ehtimollik: shartli ehtimollik, Bayes teoremasi, mustaqil hodisalar',
          'Gipoteza tekshirish va p-value (asosiy tushuncha)',
          "Chiziqli algebra: vektor, matritsa, ko'paytma, dot product, transpose",
          'Calculus: hosila, qisman hosila, gradient, chain rule',
        ],
      },
      {
        title: 'Mini-loyiha',
        tasks: ["Linear regression'ni faqat NumPy bilan, gradient descent orqali noldan yozish"],
      },
      {
        title: 'Tugatish mezoni',
        tasks: [
          'Gradient descent nega ishlashini va overfitting nima ekanini qog\'ozda tushuntira olaman',
        ],
      },
    ],
    resources: [
      'StatQuest (YouTube)',
      '3Blue1Brown: Essence of Linear Algebra va Essence of Calculus',
      'Khan Academy: statistika va ehtimollik (mashq uchun)',
    ],
  }),
  stage({
    id: 's3',
    number: 3,
    title: 'SQL asoslari',
    duration: '2 hafta',
    goal: "Ma'lumotni bazadan o'zim chiqarib ola bilish. FastAPI va SQLAlchemy tajribasi buni tezlashtiradi.",
    groups: [
      {
        title: "O'rganish",
        tasks: [
          'SELECT, WHERE, ORDER BY, LIMIT',
          'GROUP BY, HAVING, COUNT / SUM / AVG',
          'JOIN: INNER, LEFT, RIGHT',
          'Subquery va CTE (WITH)',
          'Window funksiyalar: ROW_NUMBER, RANK, LAG',
          "Python'dan SQL: pandas.read_sql va SQLAlchemy",
        ],
      },
      {
        title: 'Mini-loyiha',
        tasks: [
          'SQLite bazaga dataset yuklash',
          '10 ta savolga SQL bilan javob topish',
          "Natijani pandas'ga olib grafik chizish",
        ],
      },
      {
        title: 'Tugatish mezoni',
        tasks: ['Ikki jadvalni JOIN qilib, guruhlab, har guruhning top-3 yozuvini chiqara olaman'],
      },
    ],
    resources: ['SQLBolt (interaktiv)', 'Kaggle Learn: Intro to SQL va Advanced SQL'],
  }),
  stage({
    id: 's4',
    number: 4,
    title: 'scikit-learn bilan klassik ML',
    duration: '8–10 hafta',
    goal: "Eng muhim bosqich. Buni yaxshi tushunmasdan deep learning'ga o'tmang.",
    groups: [
      {
        title: 'ML asoslari',
        tasks: [
          'Supervised va unsupervised; regression va classification farqi',
          "Train/validation/test bo'lish, data leakage",
          'Overfitting, underfitting, bias-variance trade-off',
          'Feature engineering: one-hot, label encoding, scaling, yangi feature',
          'Pipeline va ColumnTransformer',
        ],
      },
      {
        title: 'Supervised learning',
        tasks: [
          'Linear va Logistic Regression, L1/L2 regularization',
          'K-Nearest Neighbors',
          'Decision Tree',
          "Support Vector Machine (asosiy g'oya)",
        ],
      },
      {
        title: 'Ensemble',
        tasks: ['Bagging va Random Forest', 'Gradient Boosting, XGBoost yoki LightGBM'],
      },
      {
        title: 'Unsupervised',
        tasks: ['K-Means va ierarxik klasterlash', "PCA (o'lchamni kamaytirish)"],
      },
      {
        title: 'Model baholash',
        tasks: [
          'Regression: MAE, RMSE, R²',
          'Classification: accuracy, precision, recall, F1, confusion matrix, ROC-AUC',
          'Cross-validation, GridSearchCV, RandomizedSearchCV',
        ],
      },
      {
        title: 'Mini-loyihalar',
        tasks: [
          'Regression: uy narxlari',
          'Classification: mijoz ketishi yoki kredit riski',
          'Klasterlash: mijozlarni segmentlash',
        ],
      },
      {
        title: 'Tugatish mezoni',
        tasks: [
          "Yangi datasetda preprocessing'dan cross-validation'gacha pipeline quraman va metrikani asoslab beraman",
        ],
      },
    ],
    resources: [
      'Andrew Ng, Machine Learning Specialization (Coursera)',
      'Aurélien Géron, Hands-On Machine Learning (scikit-learn qismi)',
      'StatQuest: har algoritm uchun qisqa video',
      'scikit-learn User Guide',
    ],
  }),
  stage({
    id: 's5',
    number: 5,
    title: 'Kaggle loyihalari',
    duration: '4–6 hafta',
    goal: "Yangi mavzu emas: o'rganganlarni real masalada mustaqil qo'llash. Bu loyihalar portfolio bo'ladi.",
    groups: [
      {
        title: 'Vazifalar',
        tasks: [
          'Getting Started musobaqasida to\'liq yechim topshirish (Titanic yoki House Prices)',
          "Tugagan musobaqadan dataset tanlab, eng yaxshi notebook'larni o'qish",
          "O'zimga qiziq loyiha (masalan, O'zbekistondagi uy yoki mashina narxlari)",
          "Har loyihani GitHub'ga README bilan joylash: muammo, yondashuv, natija, xulosa",
        ],
      },
      {
        title: 'Tugatish mezoni',
        tasks: ["GitHub'da 3 ta toza, tushuntirilgan ML loyiha bor"],
      },
    ],
    resources: [],
    tips: [
      "Avval o'zingiz yeching, keyin boshqalarning yechimiga qarang.",
      "Leaderboard o'rni muhim emas; har loyihadan bitta yangi narsa o'rganing.",
    ],
  }),
  stage({
    id: 's6',
    number: 6,
    title: 'PyTorch bilan deep learning',
    duration: '8–10 hafta',
    goal: "Faqat PyTorch. TensorFlow'ni kerak bo'lganda keyin 1–2 haftada o'zlashtirasiz.",
    groups: [
      {
        title: 'Asoslar',
        tasks: [
          'Neyron, qatlam, aktivatsiya: ReLU, sigmoid, softmax',
          'Loss, backpropagation, optimizer (SGD, Adam)',
          'PyTorch: tensor, autograd, nn.Module, Dataset, DataLoader, training loop',
          'GPU: Google Colab yoki Kaggle Notebooks',
          'Dropout, batch normalization, early stopping',
        ],
      },
      {
        title: 'Arxitekturalar',
        tasks: [
          'CNN: tasvir klassifikatsiyasi',
          'Transfer learning (ResNet va boshqalar)',
          "RNN/LSTM g'oyasi (qisqacha)",
          'Transformer, attention, Hugging Face tayyor modellari',
        ],
      },
      {
        title: 'Mini-loyihalar',
        tasks: [
          "CNN bilan tasvir klassifikatori (mevalar yoki qo'lda yozilgan raqamlar)",
          'Transfer learning bilan matn yoki tasvir klassifikatori',
        ],
      },
      {
        title: 'Tugatish mezoni',
        tasks: [
          "Training loop'ni qaramasdan yozaman va overfit'ni loss grafiklaridan aniqlayman",
        ],
      },
    ],
    resources: [
      'Daniel Bourke, Learn PyTorch for Deep Learning (learnpytorch.io)',
      'fast.ai, Practical Deep Learning for Coders',
      'Andrej Karpathy, Neural Networks: Zero to Hero (chuqurroq)',
    ],
  }),
  stage({
    id: 's7',
    number: 7,
    title: 'FastAPI va Docker bilan deploy',
    duration: '3–4 hafta',
    goal: "Backend va front-end tajribangiz shu yerda eng katta ustunlik. Flask yoki Django shart emas.",
    groups: [
      {
        title: "O'rganish",
        tasks: [
          'Modelni saqlash/yuklash: joblib, torch.save',
          'FastAPI /predict endpoint, Pydantic validatsiya',
          'Docker: Dockerfile, image, container, docker-compose',
          'Joylash: Render, Railway yoki Hugging Face Spaces',
          'MLOps asoslari: model versiyalash, log, sifatni kuzatish',
        ],
      },
      {
        title: 'Yakuniy loyiha',
        tasks: [
          '4- yoki 6-bosqich modelini FastAPI orqali API qilish',
          "Docker'ga o'rash va internetga joylash",
          'Angular interfeysini yasash',
        ],
      },
      {
        title: 'Tugatish mezoni',
        tasks: ["Kimdir havolani ochib, ma'lumot kiritib, modeldan javob ola oladi"],
      },
    ],
    resources: ['FastAPI hujjatlari (Tutorial)', 'Docker Get Started'],
  }),
];

export const WEEKLY_ROUTINE = [
  'Ish kunlari: 3 kun × 1–1,5 soat — yangi mavzu yoki kurs',
  'Shanba yoki yakshanba: 3–4 soat — loyiha',
  'Hafta oxirida 15 daqiqa: nimani o\'rgandim, nima qiyin bo\'ldi, keyingi hafta nima',
];

export const RULES = [
  "Har bosqichda bitta asosiy kurs va bitta qo'shimcha resurs. Boshqasini qidirmang.",
  'Resursni bosqich oxirigacha almashtirmang.',
  "Bosqichni kayfiyat bo'yicha emas, tugatish mezoni bo'yicha baholang.",
  "70% tushunsangiz, keyingisiga o'ting.",
  "Har oy oxirida bitta narsani GitHub'ga joylang.",
];

export const LATER_NOTE =
  "DSA (LeetCode Easy/Medium): 5-bosqichdan keyin haftasiga 2–3 masala. Butun yo'l haftasiga 8–10 soat bilan taxminan 9–12 oy.";
