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
    'Гигиена', 'Амуниция для дрессировки', 'Уход за зубами', 'Сено и травы',
  ],
  'Бренд': ['Royal Canin', 'Grandin', 'Trixie', 'Abba', 'GRANDORF'],
  'Страна производства': ['Россия', 'Германия', 'Италия', 'Бельгия', 'Китай', 'Франция'],
  'Дополнительно': ['Новинки', 'Товары со скидкой', 'Товары в наличии', 'Уцененные товары'],
}
const items = [
  { id: 1, imageId: 1, name: 'Керамическая миска для кошек', amount: 790, pet: 'Кошки', category: 'Миски и поилки' },
  { id: 2, imageId: 2, name: 'Утеплённая куртка для собак', amount: 2100, pet: 'Собаки', category: 'Одежда' },
  { id: 3, imageId: 3, name: 'Синий поводок для собак', amount: 590, pet: 'Собаки', category: 'Товары для прогулок' },
  { id: 4, imageId: 4, name: 'Сухой корм для взрослых кошек', amount: 1890, pet: 'Кошки', category: 'Корма' },
  { id: 5, imageId: 5, name: 'Стальная миска для собак', amount: 650, pet: 'Собаки', category: 'Миски и поилки' },
  { id: 6, imageId: 6, name: 'Royal Canin Medium Adult', amount: 2490, pet: 'Собаки', category: 'Корма', brand: 'Royal Canin' },
  { id: 7, imageId: 7, name: 'Лежанка для собак с бортиками', amount: 2990, pet: 'Собаки', category: 'Лежанки и домики' },
  { id: 8, imageId: 8, name: 'Royal Canin Labrador Adult', amount: 1590, pet: 'Собаки', category: 'Корма', brand: 'Royal Canin' },
  { id: 9, image: image9, name: 'Когтеточка с подвесной игрушкой', amount: 1390, pet: 'Кошки', category: 'Когтеточки' },
  { id: 10, image: image10, name: 'Резиновый мяч для собак', amount: 690, pet: 'Собаки', category: 'Игрушки' },
  { id: 11, image: image11, name: 'Колесо для хомяков', amount: 1590, pet: 'Хомяки', category: 'Колёса и тренажёры' },
  { id: 12, image: image12, name: 'Сено для кроликов', amount: 790, pet: 'Кролики', category: 'Сено и травы' },
  { id: 13, image: image13, name: 'Качели с бусинами для птиц', amount: 490, pet: 'Птицы', category: 'Игрушки' },
  { id: 14, image: image14, name: 'Переноска для кошек', amount: 2490, pet: 'Кошки', category: 'Переноски' },
  { id: 20, photo: 1, name: 'Куриные кусочки', amount: 390, pet: 'Собаки', category: 'Лакомства' },
  { id: 21, photo: 2, name: 'Лакомство для кошек', amount: 590, pet: 'Кошки', category: 'Лакомства' },
  { id: 22, photo: 3, name: 'Печенье для собак', amount: 790, pet: 'Собаки', category: 'Лакомства' },
  { id: 23, photo: 4, name: 'Поилка для кошек', amount: 990, pet: 'Кошки', category: 'Миски и поилки' },
  { id: 24, photo: 5, name: 'Лежанка для кошек', amount: 1290, pet: 'Кошки', category: 'Лежанки и домики' },
  { id: 25, photo: 6, name: 'Домик для кошек', amount: 1590, pet: 'Кошки', category: 'Лежанки и домики' },
  { id: 26, photo: 7, name: 'Мягкая переноска', amount: 2490, pet: 'Кошки', category: 'Переноски' },
  { id: 27, photo: 8, name: 'Рюкзак для питомцев', amount: 390, pet: 'Кошки', category: 'Переноски' },
  { id: 28, photo: 9, name: 'Адресник для собак', amount: 590, pet: 'Собаки', category: 'Аксессуары' },
  { id: 29, photo: 10, name: 'Сумка для лакомств', amount: 790, pet: 'Собаки', category: 'Аксессуары' },
  { id: 30, photo: 11, name: 'Контейнер для корма', amount: 990, pet: 'Собаки', category: 'Аксессуары' },
  { id: 31, photo: 12, name: 'Дождевик для собак', amount: 1290, pet: 'Собаки', category: 'Одежда' },
  { id: 32, photo: 13, name: 'Свитер для собак', amount: 1590, pet: 'Собаки', category: 'Одежда' },
  { id: 33, photo: 14, name: 'Шлейка для собак', amount: 2490, pet: 'Собаки', category: 'Товары для прогулок' },
  { id: 34, photo: 15, name: 'Светящийся ошейник', amount: 390, pet: 'Собаки', category: 'Товары для прогулок' },
  { id: 35, photo: 16, name: 'Когтеточка из картона', amount: 590, pet: 'Кошки', category: 'Когтеточки' },
  { id: 36, photo: 17, name: 'Угловая когтеточка', amount: 790, pet: 'Кошки', category: 'Когтеточки' },
  { id: 37, photo: 18, name: 'Деревянное колесо', amount: 990, pet: 'Хомяки', category: 'Колёса и тренажёры' },
  { id: 38, photo: 19, name: 'Тренажёр для кошек', amount: 1290, pet: 'Кошки', category: 'Колёса и тренажёры' },
  { id: 15, photo: 20, name: 'Щётка для собак', amount: 1590, pet: 'Собаки', category: 'Уход за шерстью' },
  { id: 39, photo: 21, name: 'Гребень для кошек', amount: 2490, pet: 'Кошки', category: 'Уход за шерстью' },
  { id: 40, photo: 22, name: 'Рукавица для вычёсывания', amount: 390, pet: 'Собаки', category: 'Уход за шерстью' },
  { id: 16, photo: 23, name: 'Древесный наполнитель', amount: 590, pet: 'Кошки', category: 'Наполнители' },
  { id: 41, photo: 24, name: 'Комкующийся наполнитель', amount: 790, pet: 'Кошки', category: 'Наполнители' },
  { id: 42, photo: 25, name: 'Бумажный наполнитель', amount: 990, pet: 'Крысы', category: 'Наполнители' },
  { id: 17, photo: 26, name: 'Клетка для морских свинок', amount: 1290, pet: 'Морские свинки', category: 'Клетки и вольеры' },
  { id: 43, photo: 27, name: 'Клетка для хомяков', amount: 1590, pet: 'Хомяки', category: 'Клетки и вольеры' },
  { id: 44, photo: 28, name: 'Вольер для собак', amount: 2490, pet: 'Собаки', category: 'Клетки и вольеры' },
  { id: 18, photo: 29, name: 'Фильтр для аквариума', amount: 390, pet: 'Рыбки', category: 'Аквариумистика' },
  { id: 45, photo: 30, name: 'Компрессор для аквариума', amount: 590, pet: 'Рыбки', category: 'Аквариумистика' },
  { id: 46, photo: 31, name: 'Термометр для аквариума', amount: 790, pet: 'Рыбки', category: 'Аквариумистика' },
  { id: 19, photo: 32, name: 'Светильник для террариума', amount: 990, pet: 'Рептилии', category: 'Оборудование для террариумов' },
  { id: 47, photo: 33, name: 'Нагревательный коврик', amount: 1290, pet: 'Рептилии', category: 'Оборудование для террариумов' },
  { id: 48, photo: 34, name: 'Термогигрометр', amount: 1590, pet: 'Рептилии', category: 'Оборудование для террариумов' },
  { id: 49, photo: 35, name: 'Пелёнки для щенков', amount: 2490, pet: 'Собаки', category: 'Гигиена' },
  { id: 50, photo: 36, name: 'Влажные салфетки', amount: 390, pet: 'Кошки', category: 'Гигиена' },
  { id: 51, photo: 37, name: 'Пакеты для уборки', amount: 590, pet: 'Собаки', category: 'Гигиена' },
  { id: 52, photo: 38, name: 'Кликер', amount: 790, pet: 'Собаки', category: 'Амуниция для дрессировки' },
  { id: 53, photo: 39, name: 'Свисток для собак', amount: 990, pet: 'Собаки', category: 'Амуниция для дрессировки' },
  { id: 54, photo: 40, name: 'Тренировочный барьер', amount: 1290, pet: 'Собаки', category: 'Амуниция для дрессировки' },
  { id: 55, photo: 41, name: 'Зубная щётка для собак', amount: 1590, pet: 'Собаки', category: 'Уход за зубами' },
  { id: 56, photo: 42, name: 'Зубная паста для собак', amount: 2490, pet: 'Собаки', category: 'Уход за зубами' },
  { id: 57, photo: 43, name: 'Гель для зубов кошек', amount: 390, pet: 'Кошки', category: 'Уход за зубами' },
  { id: 58, photo: 44, name: 'Мышка для кошек', amount: 290, pet: 'Кошки', category: 'Игрушки' },
  { id: 59, photo: 45, name: 'Луговое сено', amount: 590, pet: 'Кролики', category: 'Сено и травы' },
  { id: 60, photo: 46, name: 'Сушёный подорожник', amount: 390, pet: 'Кролики', category: 'Сено и травы' },
]

const catalogPhotos = import.meta.glob('./assets/catalog-extra/*.jpg', {
  eager: true,
  import: 'default',
})

const purchases = [84, 36, 122, 57, 98, 44, 67, 105, 29, 73, 52, 93, 32, 61]
const ratings = [4.6, 4.9, 4.5, 4.8, 4.7, 4.3, 5, 4.6, 4.8, 4.4, 4.7, 4.2, 4.5, 4.9]

export const catalogProducts = items.map((item, index) => ({
  ...item,
  image: item.image ?? catalogPhotos[`./assets/catalog-extra/${item.photo}.jpg`] ??
    products.find(product => product.id === item.imageId)?.image,
  price: item.amount.toLocaleString('ru-RU'),
  purchases: purchases[index] ?? 10 + item.id % 20,
  rating: ratings[index] ?? 4.5,
  tags: [item.category, item.brand, 'Товары в наличии'].filter(Boolean),
}))
