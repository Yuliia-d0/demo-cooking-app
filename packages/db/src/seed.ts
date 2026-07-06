import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createDb } from './client';
import { loadEnv, requireDatabaseUrl } from './env';
import { skladRecipes, type SkladIngredient } from './schema';

loadEnv();
const UPLOAD_DIR = process.env.UPLOAD_DIR ?? resolve(process.cwd(), '../../uploads');

type Tier = 'light' | 'balanced' | 'hearty';
type Diff = 'easy' | 'medium' | 'hard';
type RType = 'standalone' | 'main' | 'side' | 'salad' | 'soup' | 'breakfast' | 'dessert';

interface Seed {
  name: string;
  description: string;
  category: string; // slug
  mainProduct: string; // UA display
  cookingMethod: string; // UA display
  recipeType: RType;
  difficulty: Diff;
  timeMinutes: number;
  servings: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  tier: Tier;
  ingredients: SkladIngredient[];
  steps: string[];
  tags: string[];
}

// Ukrainian → Latin transliteration for slugs (mirrors apps/api/src/lib/slug.ts).
const UK: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'h', ґ: 'g', д: 'd', е: 'e', є: 'ie', ж: 'zh',
  з: 'z', и: 'y', і: 'i', ї: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n',
  о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts',
  ч: 'ch', ш: 'sh', щ: 'shch', ь: '', ю: 'iu', я: 'ia', "'": '', ʼ: '',
};
function slugify(input: string): string {
  let out = '';
  for (const ch of input.trim().toLowerCase()) out += UK[ch] ?? ch;
  return (
    out.normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'item'
  );
}

const g = (name: string, quantity: string, unit: string | null = null): SkladIngredient => ({
  name, quantity, unit,
});

const CATEGORY_COLOR: Record<string, string> = {
  breakfasts: '#C98A4B',
  soups: '#B85C50',
  poultry: '#6F8F5F',
  'fish-seafood': '#5B8C8C',
  meat: '#9C5A44',
  pasta: '#C9A24B',
  salads: '#7BA05B',
  'side-dishes': '#A98B5B',
  desserts: '#C77B92',
  snacks: '#8AA37B',
};

function writePlaceholder(relPath: string, label: string, color: string) {
  const abs = resolve(UPLOAD_DIR, relPath);
  mkdirSync(resolve(abs, '..'), { recursive: true });
  const safe = label.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
  <rect width="800" height="600" fill="${color}"/>
  <rect width="800" height="600" fill="url(#g)"/>
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.42"/>
  </linearGradient></defs>
  <text x="44" y="548" font-family="Georgia, 'Times New Roman', serif" font-size="42" fill="#FFFDF8">${safe}</text>
</svg>`;
  writeFileSync(abs, svg, 'utf8');
}

const RECIPES: Seed[] = [
  // ─── Breakfasts ──────────────────────────────────────────────
  {
    name: 'Омлет із білків зі шпинатом',
    description: 'Легкий білковий сніданок без зайвого жиру.',
    category: 'breakfasts', mainProduct: 'Яйця', cookingMethod: 'Смаження', recipeType: 'breakfast',
    difficulty: 'easy', timeMinutes: 10, servings: 1, calories: 180, protein: 22, fat: 7, carbs: 5, tier: 'light',
    ingredients: [g('Яєчні білки', '4', 'шт'), g('Шпинат', '60', 'г'), g('Молоко 1%', '30', 'мл'), g('Сіль', 'дрібка'), g('Олія оливкова', '1/2', 'ч. л.')],
    steps: ['Збийте білки з молоком і сіллю.', 'Пасеруйте шпинат на розігрітій сковороді 1 хвилину.', 'Влийте білки й готуйте під кришкою на малому вогні.', 'Складіть омлет навпіл і подавайте.'],
    tags: ['швидко', 'білкове', 'без глютену'],
  },
  {
    name: 'Вівсянка з ягодами',
    description: 'Класичний здоровий сніданок із повільними вуглеводами.',
    category: 'breakfasts', mainProduct: 'Вівсянка', cookingMethod: 'Варіння', recipeType: 'breakfast',
    difficulty: 'easy', timeMinutes: 12, servings: 1, calories: 320, protein: 11, fat: 6, carbs: 55, tier: 'balanced',
    ingredients: [g('Вівсяні пластівці', '50', 'г'), g('Молоко 2.5%', '200', 'мл'), g('Ягоди', '80', 'г'), g('Мед', '1', 'ч. л.')],
    steps: ['Залийте пластівці молоком.', 'Варіть на малому вогні 5–7 хвилин, помішуючи.', 'Дайте настоятися 2 хвилини.', 'Додайте ягоди й мед перед подачею.'],
    tags: ['швидко', 'вегетаріанське'],
  },
  {
    name: 'ПП-панкейки з бананом',
    description: 'М’які млинці з банана, яйця та вівсяного борошна.',
    category: 'breakfasts', mainProduct: 'Банан', cookingMethod: 'Смаження', recipeType: 'breakfast',
    difficulty: 'easy', timeMinutes: 15, servings: 2, calories: 260, protein: 12, fat: 7, carbs: 38, tier: 'balanced',
    ingredients: [g('Банан', '1', 'шт'), g('Яйця', '2', 'шт'), g('Вівсяне борошно', '60', 'г'), g('Розпушувач', '1/2', 'ч. л.'), g('Кориця', 'дрібка')],
    steps: ['Розімніть банан виделкою.', 'Додайте яйця, борошно, розпушувач і корицю; перемішайте.', 'Смажте на сухій антипригарній сковороді по 2 хвилини з боку.', 'Подавайте теплими з ягодами.'],
    tags: ['без цукру', 'для гостей'],
  },
  {
    name: 'Сирники з ягодами',
    description: 'Ніжні сирники з кисломолочного сиру, запечені без олії.',
    category: 'breakfasts', mainProduct: 'Творог', cookingMethod: 'Запікання', recipeType: 'breakfast',
    difficulty: 'easy', timeMinutes: 25, servings: 2, calories: 240, protein: 26, fat: 6, carbs: 20, tier: 'balanced',
    ingredients: [g('Творог 5%', '250', 'г'), g('Яйце', '1', 'шт'), g('Вівсяне борошно', '40', 'г'), g('Мед', '1', 'ч. л.'), g('Ванілін', 'дрібка')],
    steps: ['Змішайте сир, яйце, борошно й ванілін.', 'Сформуйте сирники й викладіть на пергамент.', 'Запікайте при 180°C 18–20 хвилин.', 'Подавайте з ягодами.'],
    tags: ['білкове', 'без цукру'],
  },
  {
    name: 'Кабачкові оладки',
    description: 'Легкий овочевий сніданок на антипригарній сковороді.',
    category: 'breakfasts', mainProduct: 'Кабачок', cookingMethod: 'Смаження', recipeType: 'breakfast',
    difficulty: 'easy', timeMinutes: 20, servings: 2, calories: 190, protein: 10, fat: 8, carbs: 18, tier: 'light',
    ingredients: [g('Кабачок', '1', 'шт'), g('Яйце', '1', 'шт'), g('Борошно цільнозернове', '40', 'г'), g('Зелень', '1', 'жменя'), g('Сіль', 'до смаку')],
    steps: ['Натріть кабачок і відіжміть сік.', 'Додайте яйце, борошно, зелень і сіль.', 'Смажте оладки на сухій сковороді по 3 хвилини з боку.', 'Подавайте з грецьким йогуртом.'],
    tags: ['вегетаріанське', 'без духовки'],
  },

  // ─── Soups ───────────────────────────────────────────────────
  {
    name: 'Курячий суп із овочами',
    description: 'Легкий бульйон із куркою, морквою, броколі та зеленню.',
    category: 'soups', mainProduct: 'Курка', cookingMethod: 'Варіння', recipeType: 'soup',
    difficulty: 'easy', timeMinutes: 40, servings: 4, calories: 210, protein: 24, fat: 6, carbs: 14, tier: 'light',
    ingredients: [g('Куряче філе', '300', 'г'), g('Морква', '1', 'шт'), g('Броколі', '200', 'г'), g('Цибуля', '1', 'шт'), g('Зелень', '1', 'жменя'), g('Вода', '1.5', 'л')],
    steps: ['Відваріть філе до готовності, зніміть піну.', 'Додайте нарізані моркву й цибулю, варіть 10 хвилин.', 'Додайте броколі та варіть ще 7 хвилин.', 'Приправте сіллю та зеленню.'],
    tags: ['білкове', 'легке'],
  },
  {
    name: 'Крем-суп із гарбуза без вершків',
    description: 'Легкий осінній суп із солодкуватим смаком.',
    category: 'soups', mainProduct: 'Гарбуз', cookingMethod: 'Варіння', recipeType: 'soup',
    difficulty: 'easy', timeMinutes: 35, servings: 4, calories: 160, protein: 5, fat: 5, carbs: 24, tier: 'light',
    ingredients: [g('Гарбуз', '600', 'г'), g('Морква', '1', 'шт'), g('Цибуля', '1', 'шт'), g('Часник', '1', 'зубчик'), g('Овочевий бульйон', '700', 'мл')],
    steps: ['Наріжте овочі та потушкуйте цибулю з часником.', 'Додайте гарбуз, моркву й бульйон; варіть 20 хвилин.', 'Збийте блендером до однорідності.', 'Приправте та подавайте з насінням.'],
    tags: ['вегетаріанське', 'осіннє'],
  },
  {
    name: 'Суп із фрикадельками з індички',
    description: 'Білковий суп із легкими м’ясними кульками.',
    category: 'soups', mainProduct: 'Індичка', cookingMethod: 'Варіння', recipeType: 'soup',
    difficulty: 'medium', timeMinutes: 45, servings: 4, calories: 230, protein: 26, fat: 7, carbs: 16, tier: 'balanced',
    ingredients: [g('Фарш індички', '350', 'г'), g('Рис', '30', 'г'), g('Морква', '1', 'шт'), g('Цибуля', '1', 'шт'), g('Зелень', '1', 'жменя'), g('Вода', '1.5', 'л')],
    steps: ['Змішайте фарш із рисом і сформуйте фрикадельки.', 'Закип’ятіть воду з морквою й цибулею.', 'Опустіть фрикадельки та варіть 20 хвилин.', 'Додайте зелень і приправте.'],
    tags: ['білкове', 'ситне'],
  },
  {
    name: 'Томатний суп',
    description: 'Легкий кисло-солодкий суп із томатів і спецій.',
    category: 'soups', mainProduct: 'Помідори', cookingMethod: 'Варіння', recipeType: 'soup',
    difficulty: 'easy', timeMinutes: 30, servings: 4, calories: 140, protein: 4, fat: 5, carbs: 20, tier: 'light',
    ingredients: [g('Помідори', '700', 'г'), g('Цибуля', '1', 'шт'), g('Часник', '2', 'зубчики'), g('Паприка', '1', 'ч. л.'), g('Базилік', '1', 'жменя')],
    steps: ['Пасеруйте цибулю й часник.', 'Додайте подрібнені помідори та спеції, тушкуйте 15 хвилин.', 'Збийте блендером і прогрійте.', 'Подавайте з базиліком.'],
    tags: ['вегетаріанське', 'легке'],
  },

  // ─── Poultry ─────────────────────────────────────────────────
  {
    name: 'Куряче філе з лимоном і травами',
    description: 'Легка ароматна вечеря без важкого соусу.',
    category: 'poultry', mainProduct: 'Курка', cookingMethod: 'Запікання', recipeType: 'main',
    difficulty: 'medium', timeMinutes: 45, servings: 2, calories: 320, protein: 42, fat: 12, carbs: 6, tier: 'balanced',
    ingredients: [g('Куряче філе', '2', 'шт'), g('Лимон', '1', 'шт'), g('Часник', '3', 'зубчики'), g('Чебрець', '1', 'ч. л.'), g('Олія оливкова', '1', 'ст. л.'), g('Сіль', 'до смаку')],
    steps: ['Приготуйте маринад із соку лимона, часнику, чебрецю та олії.', 'Замаринуйте філе на 15 хвилин.', 'Запікайте при 200°C 25 хвилин.', 'Дайте відпочити 5 хвилин і подавайте.'],
    tags: ['білкове', 'для гостей'],
  },
  {
    name: 'Курка в йогуртовому маринаді',
    description: 'Соковите філе, запечене без майонезу.',
    category: 'poultry', mainProduct: 'Курка', cookingMethod: 'Запікання', recipeType: 'main',
    difficulty: 'easy', timeMinutes: 40, servings: 2, calories: 300, protein: 40, fat: 10, carbs: 8, tier: 'balanced',
    ingredients: [g('Куряче філе', '400', 'г'), g('Грецький йогурт', '150', 'г'), g('Часник', '2', 'зубчики'), g('Паприка', '1', 'ч. л.'), g('Сіль', 'до смаку')],
    steps: ['Змішайте йогурт, часник і паприку.', 'Замаринуйте курку щонайменше на 20 хвилин.', 'Запікайте при 200°C 25 хвилин.', 'Подавайте з овочами.'],
    tags: ['білкове', 'без майонезу'],
  },
  {
    name: 'Куряче філе гриль',
    description: 'Проста основа для салатів, боулів і гарнірів.',
    category: 'poultry', mainProduct: 'Курка', cookingMethod: 'Гриль', recipeType: 'main',
    difficulty: 'easy', timeMinutes: 20, servings: 2, calories: 280, protein: 44, fat: 9, carbs: 2, tier: 'light',
    ingredients: [g('Куряче філе', '2', 'шт'), g('Олія оливкова', '1', 'ст. л.'), g('Паприка', '1', 'ч. л.'), g('Сіль', 'до смаку'), g('Перець', 'до смаку')],
    steps: ['Відбийте філе до рівної товщини.', 'Натріть олією та спеціями.', 'Смажте на розпеченій гриль-сковороді по 4 хвилини з боку.', 'Дайте відпочити перед нарізанням.'],
    tags: ['швидко', 'білкове', 'без духовки'],
  },
  {
    name: 'Курка з овочами в рукаві',
    description: 'М’ясо й овочі готуються разом без зайвої олії.',
    category: 'poultry', mainProduct: 'Курка', cookingMethod: 'Запікання', recipeType: 'main',
    difficulty: 'easy', timeMinutes: 50, servings: 3, calories: 340, protein: 38, fat: 12, carbs: 20, tier: 'balanced',
    ingredients: [g('Куряче філе', '500', 'г'), g('Кабачок', '1', 'шт'), g('Перець солодкий', '1', 'шт'), g('Морква', '1', 'шт'), g('Часник', '3', 'зубчики'), g('Спеції', 'до смаку')],
    steps: ['Наріжте курку й овочі великими шматками.', 'Приправте та складіть у рукав для запікання.', 'Запікайте при 190°C 35 хвилин.', 'Розкрийте рукав і підрум’яньте 5 хвилин.'],
    tags: ['ситне', 'все в одному'],
  },

  // ─── Fish / Seafood ──────────────────────────────────────────
  {
    name: 'Запечений лосось із лимоном',
    description: 'Ніжна риба з корисними жирами та цитрусовою ноткою.',
    category: 'fish-seafood', mainProduct: 'Лосось', cookingMethod: 'Запікання', recipeType: 'main',
    difficulty: 'easy', timeMinutes: 25, servings: 2, calories: 360, protein: 34, fat: 22, carbs: 3, tier: 'balanced',
    ingredients: [g('Філе лосося', '2', 'шт'), g('Лимон', '1/2', 'шт'), g('Часник', '1', 'зубчик'), g('Кріп', '1', 'жменя'), g('Олія оливкова', '1', 'ч. л.')],
    steps: ['Збризніть лосось олією та соком лимона.', 'Додайте часник і кріп.', 'Запікайте при 200°C 15 хвилин.', 'Подавайте з овочами або кіноа.'],
    tags: ['омега-3', 'для гостей', 'швидко'],
  },
  {
    name: 'Тріска на пару з овочами',
    description: 'Дуже легка нежирна риба з яскравими овочами.',
    category: 'fish-seafood', mainProduct: 'Тріска', cookingMethod: 'На пару', recipeType: 'main',
    difficulty: 'easy', timeMinutes: 25, servings: 2, calories: 210, protein: 32, fat: 4, carbs: 10, tier: 'light',
    ingredients: [g('Філе тріски', '300', 'г'), g('Броколі', '150', 'г'), g('Морква', '1', 'шт'), g('Лимон', '1/2', 'шт'), g('Сіль', 'до смаку')],
    steps: ['Приправте рибу сіллю та соком лимона.', 'Викладіть рибу й овочі в пароварку.', 'Готуйте на пару 12–15 хвилин.', 'Подавайте одразу.'],
    tags: ['легке', 'білкове', 'без олії'],
  },
  {
    name: 'Креветки із салатом',
    description: 'Дуже легка білкова тарілка на швидку руку.',
    category: 'fish-seafood', mainProduct: 'Креветки', cookingMethod: 'Смаження', recipeType: 'standalone',
    difficulty: 'easy', timeMinutes: 15, servings: 2, calories: 220, protein: 28, fat: 9, carbs: 8, tier: 'light',
    ingredients: [g('Креветки', '250', 'г'), g('Мікс салату', '100', 'г'), g('Помідори чері', '150', 'г'), g('Часник', '1', 'зубчик'), g('Олія оливкова', '1', 'ст. л.'), g('Лимон', '1/2', 'шт')],
    steps: ['Обсмажте креветки з часником 3 хвилини.', 'Наріжте овочі та викладіть на тарілку.', 'Додайте креветки зверху.', 'Заправте олією та соком лимона.'],
    tags: ['швидко', 'білкове', 'без глютену'],
  },

  // ─── Meat ────────────────────────────────────────────────────
  {
    name: 'Телятина запечена',
    description: 'Ніжне пісне м’ясо для обіду чи вечері.',
    category: 'meat', mainProduct: 'Телятина', cookingMethod: 'Запікання', recipeType: 'main',
    difficulty: 'medium', timeMinutes: 70, servings: 4, calories: 300, protein: 40, fat: 13, carbs: 3, tier: 'balanced',
    ingredients: [g('Телятина', '700', 'г'), g('Часник', '4', 'зубчики'), g('Розмарин', '1', 'ч. л.'), g('Гірчиця', '1', 'ст. л.'), g('Олія оливкова', '1', 'ст. л.')],
    steps: ['Натріть м’ясо гірчицею, часником і розмарином.', 'Дайте промаринуватися 30 хвилин.', 'Запікайте у фользі при 180°C 50 хвилин.', 'Розкрийте й підрум’яньте 10 хвилин.'],
    tags: ['для гостей', 'білкове'],
  },
  {
    name: 'Яловичина тушкована з овочами',
    description: 'Ситна тушкована страва без зайвого жиру.',
    category: 'meat', mainProduct: 'Яловичина', cookingMethod: 'Тушкування', recipeType: 'main',
    difficulty: 'medium', timeMinutes: 90, servings: 4, calories: 340, protein: 36, fat: 14, carbs: 16, tier: 'hearty',
    ingredients: [g('Яловичина', '600', 'г'), g('Морква', '2', 'шт'), g('Цибуля', '1', 'шт'), g('Томатна паста', '1', 'ст. л.'), g('Лавровий лист', '1', 'шт'), g('Вода', '400', 'мл')],
    steps: ['Обсмажте м’ясо до рум’яної скоринки.', 'Додайте цибулю й моркву, пасеруйте 5 хвилин.', 'Додайте томатну пасту, воду й спеції.', 'Тушкуйте під кришкою 70 хвилин.'],
    tags: ['ситне', 'обід'],
  },
  {
    name: 'Свинячий стейк на грилі',
    description: 'Соковитий стейк із мінімумом олії.',
    category: 'meat', mainProduct: 'Свинина', cookingMethod: 'Гриль', recipeType: 'main',
    difficulty: 'easy', timeMinutes: 20, servings: 2, calories: 380, protein: 38, fat: 22, carbs: 2, tier: 'hearty',
    ingredients: [g('Свинячий стейк', '2', 'шт'), g('Часник', '2', 'зубчики'), g('Чебрець', '1', 'ч. л.'), g('Олія оливкова', '1', 'ч. л.'), g('Сіль', 'до смаку')],
    steps: ['Натріть стейки часником, чебрецем і олією.', 'Розігрійте гриль-сковороду.', 'Смажте по 4–5 хвилин з боку.', 'Дайте відпочити 5 хвилин перед подачею.'],
    tags: ['швидко', 'без духовки'],
  },

  // ─── Pasta ───────────────────────────────────────────────────
  {
    name: 'Паста з куркою та броколі',
    description: 'Збалансована паста з білком і овочами.',
    category: 'pasta', mainProduct: 'Паста', cookingMethod: 'Варіння', recipeType: 'main',
    difficulty: 'easy', timeMinutes: 25, servings: 2, calories: 430, protein: 32, fat: 12, carbs: 48, tier: 'balanced',
    ingredients: [g('Паста цільнозернова', '160', 'г'), g('Куряче філе', '200', 'г'), g('Броколі', '150', 'г'), g('Часник', '2', 'зубчики'), g('Олія оливкова', '1', 'ст. л.')],
    steps: ['Відваріть пасту до аль денте.', 'Обсмажте курку з часником.', 'Додайте броколі та трохи води від пасти.', 'З’єднайте з пастою й перемішайте.'],
    tags: ['білкове', 'ситне'],
  },
  {
    name: 'Фунчоза з овочами',
    description: 'Легка скляна локшина з хрусткими овочами.',
    category: 'pasta', mainProduct: 'Фунчоза', cookingMethod: 'Без готування', recipeType: 'main',
    difficulty: 'easy', timeMinutes: 20, servings: 2, calories: 300, protein: 8, fat: 6, carbs: 55, tier: 'light',
    ingredients: [g('Фунчоза', '120', 'г'), g('Перець солодкий', '1', 'шт'), g('Морква', '1', 'шт'), g('Огірок', '1', 'шт'), g('Соєвий соус', '2', 'ст. л.'), g('Кунжут', '1', 'ч. л.')],
    steps: ['Залийте фунчозу окропом на 5 хвилин.', 'Наріжте овочі тонкою соломкою.', 'З’єднайте локшину з овочами.', 'Заправте соєвим соусом і кунжутом.'],
    tags: ['вегетаріанське', 'без духовки'],
  },
  {
    name: 'Локшина удон із індичкою',
    description: 'Ситна тепла локшина з ніжним м’ясом.',
    category: 'pasta', mainProduct: 'Індичка', cookingMethod: 'Смаження', recipeType: 'main',
    difficulty: 'medium', timeMinutes: 30, servings: 2, calories: 460, protein: 30, fat: 12, carbs: 58, tier: 'hearty',
    ingredients: [g('Локшина удон', '200', 'г'), g('Філе індички', '200', 'г'), g('Перець солодкий', '1', 'шт'), g('Цибуля', '1', 'шт'), g('Соєвий соус', '2', 'ст. л.'), g('Часник', '2', 'зубчики')],
    steps: ['Відваріть локшину згідно з інструкцією.', 'Обсмажте індичку з часником і цибулею.', 'Додайте перець і смажте 3 хвилини.', 'Додайте локшину та соєвий соус, перемішайте.'],
    tags: ['ситне', 'обід'],
  },

  // ─── Salads ──────────────────────────────────────────────────
  {
    name: 'Салат із тунцем без майонезу',
    description: 'Білковий салат зі свіжими овочами та оливковою заправкою.',
    category: 'salads', mainProduct: 'Тунець', cookingMethod: 'Без готування', recipeType: 'salad',
    difficulty: 'easy', timeMinutes: 12, servings: 2, calories: 240, protein: 26, fat: 10, carbs: 12, tier: 'light',
    ingredients: [g('Тунець консервований', '160', 'г'), g('Мікс салату', '100', 'г'), g('Помідори чері', '150', 'г'), g('Огірок', '1', 'шт'), g('Олія оливкова', '1', 'ст. л.'), g('Лимон', '1/2', 'шт')],
    steps: ['Наріжте овочі та викладіть у миску.', 'Додайте тунець.', 'Заправте олією та соком лимона.', 'Перемішайте й подавайте.'],
    tags: ['швидко', 'білкове', 'без майонезу'],
  },
  {
    name: 'Грецький салат',
    description: 'Свіжий салат із овочами, фетою та оливками.',
    category: 'salads', mainProduct: 'Овочі', cookingMethod: 'Без готування', recipeType: 'salad',
    difficulty: 'easy', timeMinutes: 12, servings: 2, calories: 260, protein: 9, fat: 20, carbs: 12, tier: 'balanced',
    ingredients: [g('Помідори', '2', 'шт'), g('Огірок', '1', 'шт'), g('Перець солодкий', '1', 'шт'), g('Фета', '80', 'г'), g('Оливки', '50', 'г'), g('Олія оливкова', '1', 'ст. л.')],
    steps: ['Наріжте овочі великими шматками.', 'Додайте оливки та кубики фети.', 'Полийте олією та посипте орегано.', 'Обережно перемішайте.'],
    tags: ['вегетаріанське', 'для гостей'],
  },
  {
    name: 'Салат із куркою та авокадо',
    description: 'Ситний салат із білком і корисними жирами.',
    category: 'salads', mainProduct: 'Курка', cookingMethod: 'Без готування', recipeType: 'salad',
    difficulty: 'easy', timeMinutes: 15, servings: 2, calories: 330, protein: 30, fat: 18, carbs: 10, tier: 'balanced',
    ingredients: [g('Куряче філе відварене', '200', 'г'), g('Авокадо', '1', 'шт'), g('Мікс салату', '100', 'г'), g('Помідори чері', '100', 'г'), g('Олія оливкова', '1', 'ст. л.')],
    steps: ['Наріжте курку та авокадо.', 'Додайте салат і помідори.', 'Заправте олією та лимоном.', 'Перемішайте й подавайте.'],
    tags: ['білкове', 'ситне'],
  },

  // ─── Side dishes ─────────────────────────────────────────────
  {
    name: 'Кіноа з овочами',
    description: 'Білкова крупа для ПП-боулів і гарнірів.',
    category: 'side-dishes', mainProduct: 'Кіноа', cookingMethod: 'Варіння', recipeType: 'side',
    difficulty: 'easy', timeMinutes: 25, servings: 3, calories: 240, protein: 9, fat: 6, carbs: 38, tier: 'balanced',
    ingredients: [g('Кіноа', '150', 'г'), g('Перець солодкий', '1', 'шт'), g('Кабачок', '1', 'шт'), g('Олія оливкова', '1', 'ст. л.'), g('Сіль', 'до смаку')],
    steps: ['Промийте й відваріть кіноа 15 хвилин.', 'Обсмажте нарізані овочі 5 хвилин.', 'З’єднайте кіноа з овочами.', 'Приправте та подавайте.'],
    tags: ['вегетаріанське', 'без глютену'],
  },
  {
    name: 'Булгур розсипчастий',
    description: 'Ситний гарнір із приємною горіховою текстурою.',
    category: 'side-dishes', mainProduct: 'Булгур', cookingMethod: 'Варіння', recipeType: 'side',
    difficulty: 'easy', timeMinutes: 20, servings: 3, calories: 220, protein: 7, fat: 4, carbs: 42, tier: 'balanced',
    ingredients: [g('Булгур', '150', 'г'), g('Цибуля', '1', 'шт'), g('Олія оливкова', '1', 'ст. л.'), g('Вода', '300', 'мл'), g('Сіль', 'до смаку')],
    steps: ['Пасеруйте цибулю до м’якості.', 'Додайте булгур і прогрійте 1 хвилину.', 'Влийте воду, посоліть і варіть під кришкою 12 хвилин.', 'Дайте настоятися 5 хвилин і розпушіть виделкою.'],
    tags: ['вегетаріанське', 'швидко'],
  },
  {
    name: 'Запечена батата',
    description: 'Солодкувата картопля з рум’яною скоринкою без фритюру.',
    category: 'side-dishes', mainProduct: 'Батат', cookingMethod: 'Запікання', recipeType: 'side',
    difficulty: 'easy', timeMinutes: 35, servings: 3, calories: 200, protein: 3, fat: 5, carbs: 38, tier: 'balanced',
    ingredients: [g('Батат', '500', 'г'), g('Олія оливкова', '1', 'ст. л.'), g('Паприка', '1', 'ч. л.'), g('Сіль', 'до смаку')],
    steps: ['Наріжте батат дольками.', 'Перемішайте з олією та паприкою.', 'Запікайте при 200°C 25–30 хвилин.', 'Переверніть на середині запікання.'],
    tags: ['вегетаріанське', 'без глютену'],
  },

  // ─── Desserts ────────────────────────────────────────────────
  {
    name: 'Сирна запіканка без цукру',
    description: 'Ніжний білковий десерт із кисломолочного сиру.',
    category: 'desserts', mainProduct: 'Творог', cookingMethod: 'Запікання', recipeType: 'dessert',
    difficulty: 'easy', timeMinutes: 45, servings: 4, calories: 190, protein: 22, fat: 5, carbs: 14, tier: 'balanced',
    ingredients: [g('Творог 5%', '400', 'г'), g('Яйця', '2', 'шт'), g('Манка', '40', 'г'), g('Підсолоджувач', 'до смаку'), g('Ванілін', 'дрібка')],
    steps: ['Змішайте всі інгредієнти до однорідності.', 'Викладіть у форму.', 'Запікайте при 180°C 30–35 хвилин.', 'Охолодіть перед нарізанням.'],
    tags: ['без цукру', 'білкове'],
  },
  {
    name: 'Вівсяне печиво з бананом',
    description: 'Прості корисні печива з трьох інгредієнтів.',
    category: 'desserts', mainProduct: 'Вівсянка', cookingMethod: 'Запікання', recipeType: 'dessert',
    difficulty: 'easy', timeMinutes: 25, servings: 4, calories: 170, protein: 5, fat: 4, carbs: 30, tier: 'balanced',
    ingredients: [g('Банан', '2', 'шт'), g('Вівсяні пластівці', '120', 'г'), g('Родзинки', '30', 'г'), g('Кориця', '1/2', 'ч. л.')],
    steps: ['Розімніть банани й змішайте з пластівцями.', 'Додайте родзинки та корицю.', 'Сформуйте печива на пергаменті.', 'Запікайте при 180°C 15 хвилин.'],
    tags: ['без цукру', 'вегетаріанське'],
  },
  {
    name: 'Шоколадний мус з авокадо',
    description: 'Кремовий десерт без цукру з корисними жирами.',
    category: 'desserts', mainProduct: 'Авокадо', cookingMethod: 'Без готування', recipeType: 'dessert',
    difficulty: 'easy', timeMinutes: 10, servings: 2, calories: 230, protein: 5, fat: 16, carbs: 18, tier: 'balanced',
    ingredients: [g('Авокадо', '1', 'шт'), g('Какао', '2', 'ст. л.'), g('Банан', '1', 'шт'), g('Мед', '1', 'ч. л.')],
    steps: ['Збийте всі інгредієнти блендером до крему.', 'Розкладіть по креманках.', 'Охолодіть 20 хвилин.', 'Подавайте з ягодами.'],
    tags: ['без цукру', 'швидко', 'для гостей'],
  },

  // ─── Snacks ──────────────────────────────────────────────────
  {
    name: 'Огірки з соусом дзадзикі',
    description: 'Дуже легка освіжаюча закуска.',
    category: 'snacks', mainProduct: 'Огірок', cookingMethod: 'Без готування', recipeType: 'standalone',
    difficulty: 'easy', timeMinutes: 10, servings: 2, calories: 90, protein: 6, fat: 4, carbs: 8, tier: 'light',
    ingredients: [g('Огірок', '2', 'шт'), g('Грецький йогурт', '150', 'г'), g('Часник', '1', 'зубчик'), g('Кріп', '1', 'жменя'), g('Сіль', 'до смаку')],
    steps: ['Змішайте йогурт із часником, кропом і сіллю.', 'Наріжте огірки паличками.', 'Подавайте огірки із соусом.'],
    tags: ['швидко', 'легке', 'без духовки'],
  },
  {
    name: 'Хумус із нутом',
    description: 'Кремова намазка з нуту для тостів і овочів.',
    category: 'snacks', mainProduct: 'Нут', cookingMethod: 'Без готування', recipeType: 'standalone',
    difficulty: 'easy', timeMinutes: 15, servings: 4, calories: 180, protein: 8, fat: 9, carbs: 18, tier: 'balanced',
    ingredients: [g('Нут відварений', '250', 'г'), g('Тахіні', '1', 'ст. л.'), g('Часник', '1', 'зубчик'), g('Лимон', '1/2', 'шт'), g('Олія оливкова', '1', 'ст. л.')],
    steps: ['Збийте нут із тахіні, часником і лимоном.', 'Додайте трохи води до потрібної текстури.', 'Викладіть у миску та полийте олією.', 'Подавайте з овочами.'],
    tags: ['вегетаріанське', 'для гостей'],
  },
  {
    name: 'Йогурт із ягодами та гранолою',
    description: 'Легкий солодкий перекус за хвилину.',
    category: 'snacks', mainProduct: 'Йогурт', cookingMethod: 'Без готування', recipeType: 'standalone',
    difficulty: 'easy', timeMinutes: 5, servings: 1, calories: 210, protein: 14, fat: 6, carbs: 26, tier: 'balanced',
    ingredients: [g('Грецький йогурт', '200', 'г'), g('Ягоди', '80', 'г'), g('Гранола', '30', 'г'), g('Мед', '1', 'ч. л.')],
    steps: ['Викладіть йогурт у склянку.', 'Додайте ягоди та гранолу.', 'Полийте медом і подавайте.'],
    tags: ['швидко', 'білкове'],
  },
];

async function main() {
  const db = createDb(requireDatabaseUrl());

  console.log(`Seeding ${RECIPES.length} SKLAD recipes…`);
  await db.delete(skladRecipes);

  for (const r of RECIPES) {
    const slug = slugify(r.name);
    const photoPath = `sklad/${slug}.svg`;
    writePlaceholder(photoPath, r.name, CATEGORY_COLOR[r.category] ?? '#6F8F5F');

    await db.insert(skladRecipes).values({
      slug,
      name: r.name,
      description: r.description,
      photoPath,
      categorySlug: r.category,
      mainProduct: r.mainProduct,
      mainProductSlug: slugify(r.mainProduct),
      cookingMethod: r.cookingMethod,
      cookingMethodSlug: slugify(r.cookingMethod),
      recipeType: r.recipeType,
      difficulty: r.difficulty,
      timeMinutes: r.timeMinutes,
      servings: r.servings,
      calories: r.calories,
      protein: r.protein,
      fat: r.fat,
      carbs: r.carbs,
      calorieTier: r.tier,
      ingredients: r.ingredients,
      steps: r.steps.map((text, i) => ({ order: i + 1, text })),
      tags: r.tags,
    });
  }

  console.log(`Seed complete. Photos written to ${UPLOAD_DIR}/sklad`);
  process.exit(0);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
