export interface RoadmapTask {
  id: string;
  text: string;
}

export interface RoadmapGroup {
  title: string;
  source?: string;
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
  groups: { title: string; source?: string; tasks: string[] }[];
}

// Vazifa id'lari bosqich + guruh + tartib raqamidan yasaladi (s1-0-2).
// Belgilangan vazifalar shu id bilan saqlanadi, shuning uchun mavjud
// vazifalar tartibini o'zgartirmang, yangilarini guruh oxiriga qo'shing.
function stage(input: StageInput): RoadmapStage {
  return {
    ...input,
    groups: input.groups.map((group, g) => ({
      title: group.title,
      source: group.source,
      tasks: group.tasks.map((text, t) => ({
        id: `${input.id}-${g}-${t}`,
        text,
      })),
    })),
  };
}

export const ROADMAP_STAGES: RoadmapStage[] = [
  stage({
    id: 's1',
    number: 1,
    title: "Python va ma'lumot bilan ishlash",
    duration: '4–6 hafta',
    goal: "Istalgan CSV faylni ochib, tozalab, grafik bilan tahlil qila olish. ML ishining taxminan 70% qismi aynan shu. Asosiy kurs: ZTM Complete A.I. & Machine Learning, Data Science Bootcamp (Python, NumPy, pandas, vizualizatsiya bo'limlari).",
    groups: [
      {
        title: "O'rganish",
        tasks: [
          "Python mustahkamlash: list/dict comprehension, funksiyalar, OOP, fayllar, venv (o'zim: OOP vazifalari va FastAPI tutorial orqali; ZTM'ning Python qismini tez ko'rib chiqaman yoki o'tkazib yuboraman)",
          "Jupyter Notebook yoki VS Code'da notebook bilan ishlash (ZTM: muhitni sozlash bo'limi, Miniconda va Jupyter)",
          "NumPy: array, shape, indexing, broadcasting, vektorlashgan amallar (ZTM: NumPy bo'limi)",
          "Pandas: DataFrame, filtrlash, groupby, merge/join, NaN, ma'lumot turlari (ZTM: pandas bo'limi)",
          "Matplotlib va Seaborn: histogram, scatter, line, boxplot, heatmap (ZTM: vizualizatsiya bo'limi)",
          "EDA: ma'lumotga birinchi qarashda nimalarni tekshirish kerak (ZTM pandas va vizualizatsiya bo'limlari, keyin mini-loyihada o'zim)",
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
      'ZTM bootcamp (asosiy kurs)',
      "Jake VanderPlas, Python Data Science Handbook (faqat ma'lumotnoma: tushunmagan joyimni ochaman)",
    ],
    tips: [
      "Mini-loyiha uchun dataset'ni o'zim tanlayman, ZTM loyihasini takrorlamayman. Kaggle'dan faqat dataset olaman.",
    ],
  }),
  stage({
    // id 's2' emas: eski matematika ro'yxatidagi belgilar yangisiga o'tib qolmasin
    id: 'math',
    number: 2,
    title: 'Matematika',
    duration: '10 hafta',
    parallel: '1–4-bosqichlar bilan parallel, haftasiga 3–4 soat',
    goal: "Asosiy kitob: Essential Math for Data Science (betlar PDF o'quvchidagi raqamlar bo'yicha). Videolar: 3Blue1Brown va StatQuest. Har mavzuni Python'da ham takrorlang. ZTM'da matematika chuqur o'tilmaydi, shuning uchun u shu bosqichdan o'rganiladi. ZTM'da biror mavzu (masalan, standart og'ish yoki gradient descent) chiqqanda, shu mavzuning StatQuest yoki 3Blue1Brown videosini o'sha kuni ko'ring.",
    groups: [
      {
        title: '1-hafta · Takrorlash (9–39-betlar)',
        tasks: [
          "Essential Math 9–39-betlar: sonlar, o'zgaruvchilar, funksiyalar, darajalar (28), logarifmlar (32), Eyler soni (35)",
          'Python: log, exp va darajalarni NumPy bilan hisoblash',
          "Kerak bo'lsa: Algebra and Trigonometry, tenglamalar va logarifmlar bo'limi",
        ],
      },
      {
        title: '2–3-hafta · Tavsifiy statistika (95–131-betlar)',
        tasks: [
          'StatQuest: Histograms, Clearly Explained',
          'StatQuest: The Main Ideas behind Probability Distributions',
          'StatQuest: Mean, Variance and Standard Deviation',
          'StatQuest: The Normal Distribution',
          "Essential Math 95–107-betlar: populyatsiya va namuna, o'rtacha, mediana, moda",
          "Essential Math 108–131-betlar: dispersiya, standart og'ish, normal taqsimot, z-score",
          'Practical Statistics for Data Scientists, 1-bob (EDA)',
          "Python: o'rtacha va standart og'ishni avval qo'lda, keyin NumPy bilan hisoblash",
          'Bob oxiridagi mashqlar (159-bet), javoblari 437-betda',
        ],
      },
      {
        title: '4–5-hafta · Ehtimollik (68–94-betlar)',
        tasks: [
          'StatQuest: Conditional Probabilities, Clearly Explained',
          "StatQuest: Bayes' Theorem, Clearly Explained",
          'Essential Math 68–78-betlar: ehtimollik asoslari, joint va union ehtimollik, shartli ehtimollik va Bayes',
          'Essential Math 79–92-betlar: binomial va beta taqsimotlar',
          'Python: tanga va kubikni 10 000 marta simulyatsiya qilish',
          'Mashqlar (93-bet), javoblari 436-betda',
        ],
      },
      {
        title: '6-hafta · Xulosaviy statistika (132–159-betlar)',
        tasks: [
          'StatQuest: p-values: What they are and how to interpret them',
          'Essential Math 132–140-betlar: markaziy limit teoremasi, ishonch oraliqlari',
          'Essential Math 141–157-betlar: p-value, gipoteza tekshirish, t-taqsimot',
          'Practical Statistics, 2-bob',
          "Python: namunadan ishonch oralig'ini hisoblash",
          'Testni qayta yechish (12 savol)',
        ],
      },
      {
        title:
          '7–8-hafta · Chiziqli algebra: 3Blue1Brown, Essence of Linear Algebra',
        tasks: [
          'Vectors (1)',
          'Linear combinations, span, and basis vectors (2)',
          'Linear transformations and matrices (3)',
          'Matrix multiplication as composition (4)',
          'The determinant (6)',
          'Inverse matrices, column space and null space (7)',
          'Dot products and duality (9)',
          'Eigenvectors and eigenvalues (14)',
        ],
      },
      {
        title: '7–8-hafta · Chiziqli algebra: kitob (160–220-betlar)',
        tasks: [
          'Essential Math 160–189-betlar: vektorlar, matritsalar, chiziqli transformatsiyalar (183)',
          "Essential Math 190–209-betlar: matritsa–vektor ko'paytmasi (190), determinant (200), maxsus matritsalar (207)",
          'Essential Math 210–220-betlar: teskari matritsa, eigenvektorlar (215)',
          "Python: vektor va matritsa amallari NumPy'da, .shape bilan ishlash",
          'Mashqlar (219-bet), javoblari 440-betda',
        ],
      },
      {
        title: '9–10-hafta · Calculus: 3Blue1Brown, Essence of Calculus',
        tasks: [
          'The essence of calculus',
          'The paradox of the derivative',
          'Derivative formulas through geometry',
          'Visualizing the chain rule and product rule',
        ],
      },
      {
        title: '9–10-hafta · Calculus: kitob (40–67-betlar)',
        tasks: [
          'Essential Math 40–49-betlar: limitlar (40), hosila (43)',
          'Essential Math 50–56-betlar: qisman hosila (gradient uchun)',
          "Essential Math 57–65-betlar: integral g'oyasi (faqat ma'nosi, usullari shart emas)",
          "Kerak bo'lsa: Khan Academy, hosila qoidalari bo'limi (integrallarga o'tmang)",
          "Python: f(x) = x² uchun gradient descent'ni noldan yozish",
          'Mashqlar (66-bet), javoblari 434-betda',
          "Testni qayta yechish (maqsad: 12 tadan 10 ta va undan ko'p)",
        ],
      },
      {
        title: 'Keyinroq, ML bilan birga',
        tasks: [
          'StatQuest: Bias and Variance, Cross Validation, Linear Regression, Gradient Descent, Logistic Regression',
          'StatQuest: The Confusion Matrix, ROC and AUC',
          'StatQuest: Decision Trees, Random Forests, Gradient Boost, XGBoost, K-means, PCA',
          '3Blue1Brown, Neural Networks: dastlabki 4 ta video',
          'Essential Math 5-bob (221–290), 6-bob (291–329), 7-bob (330–367)',
          'Practical Statistics, 4–7-boblar (Hands-On ML bilan parallel)',
        ],
      },
    ],
    resources: [
      'Essential Math for Data Science (asosiy kitob)',
      '3Blue1Brown (YouTube)',
      'StatQuest (YouTube)',
      'Practical Statistics for Data Scientists',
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
        tasks: [
          'Ikki jadvalni JOIN qilib, guruhlab, har guruhning top-3 yozuvini chiqara olaman',
        ],
      },
    ],
    resources: [
      'SQLBolt (interaktiv)',
      'Kaggle Learn: Intro to SQL va Advanced SQL',
    ],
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
          "Pipeline va ColumnTransformer (Hands-On ML va scikit-learn User Guide; ZTM'da chuqur bo'lmasligi mumkin)",
        ],
      },
      {
        title: 'Supervised learning',
        source:
          "ZTM ML bo'limi + StatQuest (Confusion Matrix, ROC va AUC, Cross Validation, Bias and Variance)",
        tasks: [
          'Linear va Logistic Regression, L1/L2 regularization',
          'K-Nearest Neighbors',
          'Decision Tree',
          "Support Vector Machine (asosiy g'oya)",
        ],
      },
      {
        title: 'Ensemble',
        source:
          'ZTM + Hands-On ML ensemble boblari + StatQuest (Random Forests, Gradient Boost, XGBoost)',
        tasks: [
          'Bagging va Random Forest',
          'Gradient Boosting, XGBoost yoki LightGBM',
        ],
      },
      {
        title: 'Unsupervised',
        source:
          "Hands-On ML klasterlash va o'lchamni kamaytirish boblari + StatQuest (K-means, PCA); ZTM yuzaki o'tishi mumkin",
        tasks: [
          'K-Means va ierarxik klasterlash',
          "PCA (o'lchamni kamaytirish)",
        ],
      },
      {
        title: 'Model baholash',
        source:
          "ZTM ML bo'limi + StatQuest (Confusion Matrix, ROC va AUC, Cross Validation, Bias and Variance)",
        tasks: [
          'Regression: MAE, RMSE, R²',
          'Classification: accuracy, precision, recall, F1, confusion matrix, ROC-AUC',
          "Cross-validation, GridSearchCV, RandomizedSearchCV (ZTM'da bo'lsa shundan, yo'q bo'lsa Hands-On ML)",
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
      "ZTM bootcamp: scikit-learn / ML bo'limi (asosiy kurs)",
      "Hands-On ML (Géron), I qism (yagona qo'shimcha resurs)",
    ],
    tips: [
      "Tugatish mezonidagi har bandni ZTM'ning tegishli bo'limi bilan solishtiring. Topilmasa, qo'shimcha manbadan o'qing.",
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
          "Getting Started musobaqasida to'liq yechim topshirish (Titanic yoki House Prices)",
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
    goal: "Faqat PyTorch. ZTM'da TensorFlow/Keras o'tiladi, lekin asosiy resurs learnpytorch.io. TensorFlow'ni kerak bo'lganda keyin 1–2 haftada o'zlashtirasiz.",
    groups: [
      {
        title: 'Asoslar',
        tasks: [
          'Neyron, qatlam, aktivatsiya: ReLU, sigmoid, softmax',
          'Loss, backpropagation, optimizer (SGD, Adam)',
          'PyTorch: tensor, autograd, nn.Module, Dataset, DataLoader, training loop',
          'GPU: Google Colab yoki Kaggle Notebooks',
          'Dropout, batch normalization, early stopping',
          "Ixtiyoriy: ZTM'ning TensorFlow/Keras bo'limini neyron tarmoq g'oyasi uchun tez ko'rib chiqish",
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
      'Daniel Bourke, Learn PyTorch for Deep Learning (learnpytorch.io), asosiy resurs',
      'fast.ai, Practical Deep Learning for Coders',
      'Andrej Karpathy, Neural Networks: Zero to Hero (chuqurroq)',
    ],
  }),
  stage({
    id: 's7',
    number: 7,
    title: 'FastAPI va Docker bilan deploy',
    duration: '3–4 hafta',
    goal: 'Backend va front-end tajribangiz shu yerda eng katta ustunlik. Flask yoki Django shart emas.',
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
        tasks: [
          "Kimdir havolani ochib, ma'lumot kiritib, modeldan javob ola oladi",
        ],
      },
    ],
    resources: ['FastAPI hujjatlari (Tutorial)', 'Docker Get Started'],
    tips: [
      "ZTM'da deploy yo'q: FastAPI Tutorial va Docker Get Started'dan o'rganing.",
      "ZTM'ning data engineering bo'limini o'tkazib yuboring.",
    ],
  }),
];

export const WEEKLY_ROUTINE = [
  'Ish kunlari: 3 kun × 1–1,5 soat — yangi mavzu yoki kurs',
  'Shanba yoki yakshanba: 3–4 soat — loyiha',
  "Hafta oxirida 15 daqiqa: nimani o'rgandim, nima qiyin bo'ldi, keyingi hafta nima",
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
