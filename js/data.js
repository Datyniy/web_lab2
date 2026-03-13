function createPlaceholderImageUrl(width, height, label) {
  const safeLabel = String(label || 'Image').replace(/[&<>"']/g, '');
  const safeWidth = Number.isFinite(width) ? width : 600;
  const safeHeight = Number.isFinite(height) ? height : 400;
  const fontSize = Math.max(18, Math.floor(Math.min(safeWidth, safeHeight) * 0.08));

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${safeWidth}" height="${safeHeight}" viewBox="0 0 ${safeWidth} ${safeHeight}"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1a1a1a"/><stop offset="100%" stop-color="#4a4a4a"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#bg)"/><text x="50%" y="50%" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="${fontSize}" text-anchor="middle" dominant-baseline="middle">${safeLabel}</text></svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function parseDimensionsFromUrl(url) {
  const match = String(url).match(/\/(\d+)\/(\d+)\//);
  if (!match) {
    return { width: 600, height: 400 };
  }

  return {
    width: Number(match[1]),
    height: Number(match[2]),
  };
}

function normalizeCollectionImages(collection, labelKey) {
  collection.forEach((item, index) => {
    const imageUrl = item.imageUrl;
    if (typeof imageUrl !== 'string' || !imageUrl.includes('loremflickr.com')) {
      return;
    }

    const { width, height } = parseDimensionsFromUrl(imageUrl);
    const fallbackLabel = item[labelKey] || `Image ${index + 1}`;
    item.imageUrl = createPlaceholderImageUrl(width, height, fallbackLabel);
  });
}

export const offers = [
  {
    id: 1,
    title: "Літня колекція зі знижкою 30%",
    description: "Отримайте 30% знижку на всю літню колекцію одягу. Якісний матеріал за найменшою ціною!",
    discount: 30,
    imageUrl: "https://loremflickr.com/800/400/fashion,clothing?lock=101",
    badge: "Гарячий"
  },
  {
    id: 2,
    title: "Весняні тренди 2024",
    description: "Нові тренди весни вже в наявності. Оновіть свій гардероб із модними речами.",
    discount: 25,
    imageUrl: "https://loremflickr.com/800/400/fashion,clothing?lock=102",
    badge: "Новинка"
  },
  {
    id: 3,
    title: "Чоловічий верхній одяг до 50%",
    description: "Мега розпродаж чоловічих курток, светрів та рубашок. Знижка до 50%!",
    discount: 50,
    imageUrl: "https://loremflickr.com/800/400/fashion,clothing?lock=103",
    badge: "Гарячий"
  },
  {
    id: 4,
    title: "Дитячий одяг за спеціальною ціною",
    description: "Зручний та якісний одяг для ваших дітей. Спеціальна пропозиція для сімей.",
    discount: 20,
    imageUrl: "https://loremflickr.com/800/400/fashion,clothing?lock=104",
    badge: "Популярне"
  },
  {
    id: 5,
    title: "Аксесуари за половину ціни",
    description: "Стильні шапки, шарфи та рукавиці за половину звичайної ціни.",
    discount: 50,
    imageUrl: "https://loremflickr.com/800/400/fashion,clothing?lock=105",
    badge: "Спеціально"
  },
  {
    id: 6,
    title: "Жіночі плаття та сукні 35% off",
    description: "Елегантні та сучасні плаття для будь-якої нагоди. Великий вибір розмірів.",
    discount: 35,
    imageUrl: "https://loremflickr.com/800/400/fashion,clothing?lock=106",
    badge: "Гарячий"
  }
];

export const news = [
  {
    id: 1,
    title: "Нова колекція італійської моди прибула до нас",
    date: "2024-03-10",
    status: "important",
    content: "Ми з гордістю представляємо нову колекцію італійського дизайнера. Виключний одяг високої якості тепер доступний у нашому магазині. Не пропустіть можливість придбати справжні італійські речі за розумною ціною."
  },
  {
    id: 2,
    title: "Розпочалась весняна розпродаж",
    date: "2024-03-08",
    status: "normal",
    content: "Традиційна весняна розпродаж вже почалась! Все як звичайно - найкращі ціни на обраний одяг. Поспішайте, кількість товару обмежена."
  },
  {
    id: 3,
    title: "Оновлення магазину завершено",
    date: "2024-03-05",
    status: "normal",
    content: "Після довгої реконструкції наш магазин знову відчинив двері для вас. Тепер у нас новий інтер'єр, розширений асортимент та змінена схема зал. Запрошуємо вас відвідати нас!"
  },
  {
    id: 4,
    title: "Важлива інформація про доставку",
    date: "2024-03-01",
    status: "critical",
    content: "Через особливі обставини терміни доставки тимчасово збільшені на 2-3 дні. Приносимо вам вибачення за незручність. Дякуємо за розуміння та терпіння."
  },
  {
    id: 5,
    title: "Ексклюзивна колекція для VIP-клієнтів",
    date: "2024-02-28",
    status: "important",
    content: "Для наших постійних VIP-клієнтів ми підготували спеціальну колекцію обмеженого видання. Перший доступ до цих речей матимуть саме вони. Реєструйтесь у нашій VIP-програмі сьогодні."
  },
  {
    id: 6,
    title: "Новий спосіб оплати - криптовалюта",
    date: "2024-02-25",
    status: "normal",
    content: "Ми запустили інноваційний спосіб оплати за допомогою криптовалюти. Тепер ви можете розраховуватись Bitcoin або Ethereum. Дізнайтеся більше деталей у нашій служби поддержки."
  },
  {
    id: 7,
    title: "Конкурс для підписників нашого каналу",
    date: "2024-02-20",
    status: "normal",
    content: "Приймаємо участь у розіграшу та виграйте подарункові сертифікати на суму 5000 гривень! Всім підписникам нашого соціального каналу автоматично надається шанс виграти."
  },
  {
    id: 8,
    title: "Система розстрочки без відсотків запущена",
    date: "2024-02-15",
    status: "critical",
    content: "Запущена нова програма розстрочки платежів на 12 місяців без додаткових відсотків. Кваліфіковані клієнти можуть оформити розстрочку просто на касі при оформленні покупки."
  },
  {
    id: 9,
    title: "Весняний розпродаж починається завтра",
    date: "2024-02-10",
    status: "important",
    content: "Готуйтесь до найбільшого розпродажу року! Завтра розпочинається весняна акція зі знижками до 70% на обраний одяг. Не пропустіть!"
  }
];

export const products = [
  {
    id: 1,
    name: "Чорна футболка з логотипом",
    category: "Чоловіче",
    type: "Футболка",
    price: 350,
    description: "Комфортна чорна футболка з логотипом бренду. Виготовлена зі 100% бавовни.",
    imageUrl: "https://loremflickr.com/400/500/fashion,clothing?lock=201",
    inStock: true
  },
  {
    id: 2,
    name: "Сині класичні джинси",
    category: "Чоловіче",
    type: "Джинси",
    price: 1200,
    description: "Класичні сині джинси прямого крою. Ідеальні для будь-якого закладу та випадку.",
    imageUrl: "https://loremflickr.com/400/500/fashion,clothing?lock=202",
    inStock: true
  },
  {
    id: 3,
    name: "Сіра куртка-бомбер",
    category: "Чоловіче",
    type: "Куртка",
    price: 2800,
    description: "Стильна сіра куртка-бомбер з високоякісної тканини. Зручна та теплих.",
    imageUrl: "https://loremflickr.com/400/500/fashion,clothing?lock=203",
    inStock: true
  },
  {
    id: 4,
    name: "Білий светр з V-виріізом",
    category: "Чоловіче",
    type: "Светр",
    price: 950,
    description: "Елегантний білий светр з V-вирізом для офісу або вільного часу.",
    imageUrl: "https://loremflickr.com/400/500/fashion,clothing?lock=204",
    inStock: false
  },
  {
    id: 5,
    name: "Коричнева рубашка в смужку",
    category: "Чоловіче",
    type: "Рубашка",
    price: 780,
    description: "Комфортна коричнева рубашка в смужку для офісного стилю.",
    imageUrl: "https://loremflickr.com/400/500/fashion,clothing?lock=205",
    inStock: true
  },
  {
    id: 6,
    name: "Рожева блузка з кружевом",
    category: "Жіноче",
    type: "Блузка",
    price: 890,
    description: "Ніжна рожева блузка з елегантним кружевом по рукавам.",
    imageUrl: "https://loremflickr.com/400/500/fashion,clothing?lock=206",
    inStock: true
  },
  {
    id: 7,
    name: "Чорне вечірнє плаття",
    category: "Жіноче",
    type: "Плаття",
    price: 3500,
    description: "Розкішне чорне вечірнє плаття з декоративною фіранкою.",
    imageUrl: "https://loremflickr.com/400/500/fashion,clothing?lock=207",
    inStock: true
  },
  {
    id: 8,
    name: "Сіра трикотажна сукня",
    category: "Жіноче",
    type: "Сукня",
    price: 1400,
    description: "Елегантна сіра трикотажна сукня міні-довжини для рубцевого стилю.",
    imageUrl: "https://loremflickr.com/400/500/fashion,clothing?lock=208",
    inStock: true
  },
  {
    id: 9,
    name: "Джинсова куртка світла",
    category: "Жіноче",
    type: "Куртка",
    price: 2200,
    description: "Класична світла джинсова куртка, яка ніколи не вийде з моди.",
    imageUrl: "https://loremflickr.com/400/500/fashion,clothing?lock=209",
    inStock: true
  },
  {
    id: 10,
    name: "Бордовий кашеміровий светр",
    category: "Жіноче",
    type: "Светр",
    price: 2100,
    description: "М'який бордовий светр з кашеміру для холодних днів.",
    imageUrl: "https://loremflickr.com/400/500/fashion,clothing?lock=210",
    inStock: false
  },
  {
    id: 11,
    name: "Дитячі різнокольорові шорти",
    category: "Дитяче",
    type: "Шорти",
    price: 420,
    description: "Зручні детські шорти з яскравим кольоровим малюнком.",
    imageUrl: "https://loremflickr.com/400/500/fashion,clothing?lock=211",
    inStock: true
  },
  {
    id: 12,
    name: "Дитячий розовий светр з вушками",
    category: "Дитяче",
    type: "Светр",
    price: 580,
    description: "Симпатичний рожевий светр з деталями лисячих вушок для малюків.",
    imageUrl: "https://loremflickr.com/400/500/fashion,clothing?lock=212",
    inStock: true
  },
  {
    id: 13,
    name: "Дитячі змішані кросівки",
    category: "Дитяче",
    type: "Кросівки",
    price: 750,
    description: "Спортивні кросівки для активних дітей з хорошою амортизацією.",
    imageUrl: "https://loremflickr.com/400/500/fashion,clothing?lock=213",
    inStock: true
  },
  {
    id: 14,
    name: "Дитяча синя куртка-дощовик",
    category: "Дитяче",
    type: "Куртка",
    price: 1100,
    description: "Водонепроникна синя куртка-дощовик для дітей будь-якої погоди.",
    imageUrl: "https://loremflickr.com/400/500/fashion,clothing?lock=214",
    inStock: true
  },
  {
    id: 15,
    name: "Дитячі білі джинси",
    category: "Дитяче",
    type: "Джинси",
    price: 650,
    description: "Зручні білі джинси для дітей з еластичним поясом.",
    imageUrl: "https://loremflickr.com/400/500/fashion,clothing?lock=215",
    inStock: false
  },
  {
    id: 16,
    name: "Шкіряний коричневий пояс",
    category: "Аксесуари",
    type: "Пояс",
    price: 450,
    description: "Класичний шкіряний коричневий пояс для будь-якого комплекту.",
    imageUrl: "https://loremflickr.com/400/500/fashion,clothing?lock=216",
    inStock: true
  },
  {
    id: 17,
    name: "Вовняна чорна шапка-бере",
    category: "Аксесуари",
    type: "Шапка",
    price: 380,
    description: "М'яка вовняна чорна шапка-бере для зимового сезону.",
    imageUrl: "https://loremflickr.com/400/500/fashion,clothing?lock=217",
    inStock: true
  },
  {
    id: 18,
    name: "Сірий шерстяний шарф",
    category: "Аксесуари",
    type: "Шарф",
    price: 520,
    description: "Теплий сірий шарф з якісної шерсті для холодного клімату.",
    imageUrl: "https://loremflickr.com/400/500/fashion,clothing?lock=218",
    inStock: true
  },
  {
    id: 19,
    name: "Рукавиці спортивні чорні",
    category: "Аксесуари",
    type: "Рукавиці",
    price: 290,
    description: "Теплі спортивні рукавиці чорного кольору для зимового спорту.",
    imageUrl: "https://loremflickr.com/400/500/fashion,clothing?lock=219",
    inStock: true
  },
  {
    id: 20,
    name: "Плетена сумка на плече",
    category: "Аксесуари",
    type: "Сумка",
    price: 1500,
    description: "Стильна плетена сумка на плече для повсякденного використання.",
    imageUrl: "https://loremflickr.com/400/500/fashion,clothing?lock=220",
    inStock: true
  },
  {
    id: 21,
    name: "Чоловічі чорні кросівки",
    category: "Чоловіче",
    type: "Кросівки",
    price: 1800,
    description: "Сучасні чорні спортивні кросівки для активного способу життя.",
    imageUrl: "https://loremflickr.com/400/500/fashion,clothing?lock=221",
    inStock: true
  },
  {
    id: 22,
    name: "Жіноча вечірна сумка",
    category: "Жіноче",
    type: "Аксесуари",
    price: 2600,
    description: "Елегантна вечірна сумка з замшевої тканини для офіційних заходів.",
    imageUrl: "https://loremflickr.com/400/500/fashion,clothing?lock=222",
    inStock: true
  }
];

export const gallery = [
  {
    id: 1,
    title: "Колекція Літо 2024",
    description: "Яскраві та легкі речі для літнього сезону. Натуральні матеріали та зручний крій.",
    imageUrl: "https://loremflickr.com/600/400/fashion,clothing?lock=301",
    category: "Летніе"
  },
  {
    id: 2,
    title: "Тренди Весни",
    description: "Модні кольори та стилі цієї весни. Від класики до смілих експериментів.",
    imageUrl: "https://loremflickr.com/600/400/fashion,clothing?lock=302",
    category: "Весна"
  },
  {
    id: 3,
    title: "Обов'язкові речі Осені",
    description: "Теплі та комфортні речи для осіннього сезону. Ідеальний гардероб для змінної погоди.",
    imageUrl: "https://loremflickr.com/600/400/fashion,clothing?lock=303",
    category: "Осінь"
  },
  {
    id: 4,
    title: "Зимова класика",
    description: "Комфортний та теплий одяг для холодних днів. Стиль, який ніколи не застаріває.",
    imageUrl: "https://loremflickr.com/600/400/fashion,clothing?lock=304",
    category: "Зима"
  },
  {
    id: 5,
    title: "Офісний стиль",
    description: "Професійний та елегантний одяг для роботи. Поєднання комфорту та діловитості.",
    imageUrl: "https://loremflickr.com/600/400/fashion,clothing?lock=305",
    category: "Офіс"
  },
  {
    id: 6,
    title: "Спортивна лінія",
    description: "Активний одяг для спорту та фізичної активності. Матеріали, які дозволяють дихати.",
    imageUrl: "https://loremflickr.com/600/400/fashion,clothing?lock=306",
    category: "Спорт"
  },
  {
    id: 7,
    title: "Вечірна класика",
    description: "Розкішний вибір для вечірніх заходів та виходів. Елегантність та шарм у кожній деталі.",
    imageUrl: "https://loremflickr.com/600/400/fashion,clothing?lock=307",
    category: "Вечір"
  },
  {
    id: 8,
    title: "Дітям - комфорт та стиль",
    description: "Яскрава та зручна колекція для найменших. Якість, яка безпечна для дітей.",
    imageUrl: "https://loremflickr.com/600/400/fashion,clothing?lock=308",
    category: "Дітям"
  },
  {
    id: 9,
    title: "Аксесуари на всі випадки",
    description: "Завершуючі деталі вашого образу. Від класичних до авангардних варіантів.",
    imageUrl: "https://loremflickr.com/600/400/fashion,clothing?lock=309",
    category: "Аксесуари"
  },
  {
    id: 10,
    title: "Дизайнерська колекція",
    description: "Обмежена колекція від відомих дизайнерів. Унікальність та якість гарантовані.",
    imageUrl: "https://loremflickr.com/600/400/fashion,clothing?lock=310",
    category: "Дизайнер"
  },
  {
    id: 11,
    title: "Екологічна мода",
    description: "Одяг з натуральних та переробних матеріалів. Модно, зручно та екологічно.",
    imageUrl: "https://loremflickr.com/600/400/fashion,clothing?lock=311",
    category: "Еко"
  },
  {
    id: 12,
    title: "Гарантовані тренди",
    description: "Те, що гарантовано буде популярне в цьому сезоні. Стиль, який прищеплює впевненість.",
    imageUrl: "https://loremflickr.com/600/400/fashion,clothing?lock=312",
    category: "Тренди"
  },
  {
    id: 13,
    title: "VIP Колекція",
    description: "Премія клас одяг для тих, хто вибирає найкраще. Люкс якість та ексклюзивність.",
    imageUrl: "https://loremflickr.com/600/400/fashion,clothing?lock=313",
    category: "VIP"
  },
  {
    id: 14,
    title: "Повсякденна стильність",
    description: "Простий та зручний одяг на кожен день. Комфорт без втрати стилю.",
    imageUrl: "https://loremflickr.com/600/400/fashion,clothing?lock=314",
    category: "Повсякденно"
  }
];

normalizeCollectionImages(offers, 'title');
normalizeCollectionImages(products, 'name');
normalizeCollectionImages(gallery, 'title');
