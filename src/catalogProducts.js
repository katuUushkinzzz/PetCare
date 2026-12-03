import image9 from './assets/catalog-9.jpg'
import image10 from './assets/catalog-10.jpg'
import image11 from './assets/catalog-11.jpg'
import image12 from './assets/catalog-12.jpg'
import image13 from './assets/catalog-13.png'
import image14 from './assets/catalog-14.webp'
import { products } from './products'

export const groups = {
  'Категории товаров': [
    'Корма', 'Лакомства', 'Игрушки', 'Миски и поилки', 'Лежанки и домики', 'Переноски',
    'Аксессуары', 'Одежда', 'Товары для прогулок', 'Когтеточки', 'Колёса и тренажёры',
    'Уход за шерстью', 'Наполнители', 'Клетки и вольеры', 'Аквариумистика', 'Оборудование для террариумов',
  ],
  'Бренд': ['Royal Canin', 'Grandin', 'Trixie', 'Abba', 'GRANDORF'],
  'Страна производства': ['Россия', 'Германия', 'Италия', 'Бельгия', 'Китай', 'Франция'],
  'Дополнительно': ['Новинки', 'Товары со скидкой', 'Товары в наличии', 'Уцененные товары'],
}
const items = [
  { id: 1, imageId: 1, name: 'Керамическая миска для кошек', amount: 790, pet: 'Кошки', category: 'Миски и поилки' },
  { id: 2, imageId: 2, name: 'Утеплённая куртка для собак', amount: 2100, pet: 'Собаки', category: 'Аксессуары' },
  { id: 3, imageId: 3, name: 'Синий поводок для собак', amount: 590, pet: 'Собаки', category: 'Аксессуары' },
  { id: 4, imageId: 4, name: 'Сухой корм для взрослых кошек', amount: 1890, pet: 'Кошки', category: 'Корма' },
  { id: 5, imageId: 5, name: 'Стальная миска для собак', amount: 650, pet: 'Собаки', category: 'Миски и поилки' },
  { id: 6, imageId: 6, name: 'Royal Canin Medium Adult', amount: 2490, pet: 'Собаки', category: 'Корма', brand: 'Royal Canin' },
  { id: 7, imageId: 7, name: 'Лежанка для собак с бортиками', amount: 2990, pet: 'Собаки', category: 'Лежанки и домики' },
  { id: 8, imageId: 8, name: 'Royal Canin Labrador Adult', amount: 1590, pet: 'Собаки', category: 'Корма', brand: 'Royal Canin' },
  { id: 9, image: image9, name: 'Когтеточка с подвесной игрушкой', amount: 1390, pet: 'Кошки', category: 'Аксессуары' },
  { id: 10, image: image10, name: 'Резиновый мяч для собак', amount: 690, pet: 'Собаки', category: 'Игрушки' },
  { id: 11, image: image11, name: 'Беговое колесо для хомяков', amount: 1590, pet: 'Хомяки', category: 'Аксессуары' },
  { id: 12, image: image12, name: 'Сено для кроликов', amount: 790, pet: 'Кролики', category: 'Корма' },
  { id: 13, image: image13, name: 'Качели с бусинами для птиц', amount: 490, pet: 'Птицы', category: 'Игрушки' },
  { id: 14, image: image14, name: 'Переноска для кошек', amount: 2490, pet: 'Кошки', category: 'Переноски' },
  { id: 15, name: 'Щётка для вычёсывания собак', amount: 590, pet: 'Собаки', category: 'Уход за шерстью' },
  { id: 16, name: 'Древесный наполнитель для кошек', amount: 490, pet: 'Кошки', category: 'Наполнители' },
  { id: 17, name: 'Клетка для морских свинок', amount: 4590, pet: 'Морские свинки', category: 'Клетки и вольеры' },
  { id: 18, name: 'Внутренний фильтр для аквариума', amount: 1290, pet: 'Рыбки', category: 'Аквариумистика' },
  { id: 19, name: 'Светильник для террариума', amount: 1790, pet: 'Рептилии', category: 'Оборудование для террариумов' },
]

// Демонстрационные товары и цены для проверки каталога.
export const catalogProducts = items.map((item, index) => ({
  ...item,
  image: item.image ?? products.find(product => product.id === item.imageId)?.image,
  price: item.amount.toLocaleString('ru-RU'),
  purchases: [84, 36, 122, 57, 98, 44, 67, 105, 29, 73, 52, 93, 32, 61, 25, 34, 18, 22, 16][index],
  rating: [4.6, 4.9, 4.5, 4.8, 4.7, 4.3, 5, 4.6, 4.8, 4.4, 4.7, 4.2, 4.5, 4.9, 4.5, 4.7, 4.3, 4.6, 4.4][index],
  tags: [
    item.category,
    ({
      2: 'Одежда',
      3: 'Товары для прогулок',
      9: 'Когтеточки',
      11: 'Колёса и тренажёры',
    })[item.id],
    item.brand,
    'Товары в наличии',
  ].filter(Boolean),
}))
