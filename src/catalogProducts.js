import image9 from './assets/catalog-9.jpg'
import image10 from './assets/catalog-10.jpg'
import image11 from './assets/catalog-11.jpg'
import image12 from './assets/catalog-12.jpg'
import image13 from './assets/catalog-13.png'
import image14 from './assets/catalog-14.webp'
import grandinPhoto from './assets/catalog-grandin.jpg'
import grandorfPhoto from './assets/catalog-grandorf.jpg'
import abbaPhoto from './assets/catalog-abba.jpg'
import trixiePhoto from './assets/catalog-trixie.jpg'
import { products } from './products'
import { catalogVariants } from './catalogVariants'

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
// Цены взяты из опубликованных предложений на сопоставимые товары.
const items = [
  { id: 1, imageId: 1, name: 'Керамическая миска для кошек', amount: 708, pet: 'Кошки', category: 'Миски и поилки' }, // https://www.ozon.ru/product/miska-dlya-koshek-keramicheskaya-3560127414/
  { id: 2, imageId: 2, name: 'Утеплённая куртка для собак', amount: 2232, pet: 'Собаки', category: 'Одежда' }, // https://www.ozon.ru/product/uteplennaya-kurtka-dlya-sobak-5639615625/
  { id: 3, imageId: 3, name: 'Синий поводок для собак', amount: 270, pet: 'Собаки', category: 'Товары для прогулок' }, // https://www.ozon.ru/product/povodok-dlya-sobak-neylonovyy-siniy-2-metra-10mm-1856785622/
  { id: 4, imageId: 4, name: 'Сухой корм для взрослых кошек', amount: 695, pet: 'Кошки', category: 'Корма' }, // https://4lapy.ru/catalog/koshki/korm-koshki/sukhoy/
  { id: 5, imageId: 5, name: 'Стальная миска для собак', amount: 317, pet: 'Собаки', category: 'Миски и поилки' }, // https://market.yandex.ru/card/triol-miska-metall-075l/103199658334
  { id: 6, imageId: 6, name: 'Royal Canin Medium Adult', amount: 2654, pet: 'Собаки', category: 'Корма', brand: 'Royal Canin' }, // https://royalcanin.ru/shop/product/medium-adult-3004
  { id: 7, imageId: 7, name: 'Лежанка для собак с бортиками', amount: 4300, pet: 'Собаки', category: 'Лежанки и домики' }, // https://dendog.ru/catalog/lezhanki/bort
  { id: 8, imageId: 8, name: 'Royal Canin Labrador Adult', amount: 3175, pet: 'Собаки', category: 'Корма', brand: 'Royal Canin' }, // https://royalcanin.ru/shop/product/labrador-retriever-adult-2487
  { id: 9, image: image9, name: 'Когтеточка с подвесной игрушкой', amount: 850, pet: 'Кошки', category: 'Когтеточки' }, // https://zoozavr.ru/product/index/id/6691801/
  { id: 10, image: image10, name: 'Резиновый мяч для собак', amount: 370, pet: 'Собаки', category: 'Игрушки' }, // https://vetzooshop.ru/products/igrushka-dlya-sobak-duvo-myach-rezinovij-65-sm
  { id: 11, image: image11, name: 'Колесо для хомяков', amount: 694, pet: 'Хомяки', category: 'Колёса и тренажёры' }, // https://www.bagira-zoo.ru/koleso-dlya-khomyakov-ferplast-silea-besshumnoe-v-assortimente/
  { id: 12, image: image12, name: 'Сено для кроликов', amount: 99, pet: 'Кролики', category: 'Сено и травы' }, // https://zooput.ru/catalog/hay-rodents/seno_lugovoe_dlya_gryzunov_i_krolikov_triol_15_l/
  { id: 13, image: image13, name: 'Качели с бусинами для птиц', amount: 232, pet: 'Птицы', category: 'Игрушки' }, // https://www.ozon.ru/product/kacheli-dlya-popugaya-s-businkami-igrushka-dlya-ptits-v-kletku-volnistyy-popugay-kanareyka-5321881915/
  { id: 14, image: image14, name: 'Переноска для кошек', amount: 2532.9, pet: 'Кошки', category: 'Переноски' }, // https://petsmart.ru/moskva/catalog/68-perenoski
  { id: 20, photo: 1, name: 'Куриные кусочки', amount: 212, pet: 'Собаки', category: 'Лакомства' }, // https://m.integration.vs.market.yandex.net/card/derevenskiye-lakomstva-kurinyye-dolki-nezhnyye/102329562959
  { id: 21, photo: 2, name: 'Лакомство для кошек', amount: 150, pet: 'Кошки', category: 'Лакомства' }, // https://market.yandex.ru/catalog--vita-pro/62819/list
  { id: 22, photo: 3, name: 'Печенье для собак', amount: 227, pet: 'Собаки', category: 'Лакомства' }, // https://www.zooput.ru/catalog/cookies-dogs/
  { id: 23, photo: 4, name: 'Поилка для кошек', amount: 2563, pet: 'Кошки', category: 'Миски и поилки' }, // https://www.ozon.ru/product/avtomaticheskaya-poilka-fontan-dlya-koshek-3-5-litra-belaya-5093545505/
  { id: 24, photo: 5, name: 'Лежанка для кошек', amount: 1637, pet: 'Кошки', category: 'Лежанки и домики' }, // https://market.yandex.ru/offers/lezhanka-dlia-koshek/1095500189
  { id: 25, photo: 6, name: 'Домик для кошек', amount: 1199, pet: 'Кошки', category: 'Лежанки и домики' }, // https://zoozavr.ru/catalog/index/name/cat_houses/
  { id: 26, photo: 7, name: 'Мягкая переноска', amount: 759, pet: 'Кошки', category: 'Переноски' }, // https://www.ozon.ru/product/perenoska-dlya-zhivotnyh-myagkaya-4551642387/
  { id: 27, photo: 8, name: 'Рюкзак для питомцев', amount: 5011, pet: 'Кошки', category: 'Переноски' }, // https://www.zoonemo.ru/shop/products/9073/122094
  { id: 28, photo: 9, name: 'Адресник для собак', amount: 1055, pet: 'Собаки', category: 'Аксессуары' }, // https://www.ozon.ru/product/adresnik-3774414312/?from_sku=3616817400&oos_search=false
  { id: 29, photo: 10, name: 'Сумка для лакомств', amount: 320, pet: 'Собаки', category: 'Аксессуары' }, // https://market.yandex.ru/catalog--petsy/78873587/list
  { id: 30, photo: 11, name: 'Контейнер для корма', amount: 2493, pet: 'Собаки', category: 'Аксессуары' }, // https://www.petxp.ru/category/kontejnery-dlja-korma/
  { id: 31, photo: 12, name: 'Дождевик для собак', amount: 1224, pet: 'Собаки', category: 'Одежда' }, // https://zoozavr.ru/product/index/id/6173150/
  { id: 32, photo: 13, name: 'Свитер для собак', amount: 1500, pet: 'Собаки', category: 'Одежда' }, // https://market.yandex.ru/card/lionpets-sviter-dlya-sobak-r-xs-akril-yelochki-spina-20sm/103536552839
  { id: 33, photo: 14, name: 'Шлейка для собак', amount: 1484, pet: 'Собаки', category: 'Товары для прогулок' }, // https://www.ozon.ru/product/shleyka-dlya-sobak-1160370539/
  { id: 34, photo: 15, name: 'Светящийся ошейник', amount: 545, pet: 'Собаки', category: 'Товары для прогулок' }, // https://www.ozon.ru/product/svetyashchiysya-osheynik-dlya-sobak-1777816153/
  { id: 35, photo: 16, name: 'Когтеточка из картона', amount: 490, pet: 'Кошки', category: 'Когтеточки' }, // https://productcenter.ru/products/93652/kogtietochka-pan
  { id: 36, photo: 17, name: 'Угловая когтеточка', amount: 455, pet: 'Кошки', category: 'Когтеточки' }, // https://www.zooput.ru/catalog/kogtetochki/kogtetochka_iz_kovrolina_podvesnaya_uglovaya_100_kh_100_kh_440_mm/
  { id: 37, photo: 18, name: 'Деревянное колесо', amount: 2590, pet: 'Хомяки', category: 'Колёса и тренажёры' }, // https://market.yandex.ru/category/kolesa-derevyannyye-dlya-khomyaka
  { id: 38, photo: 19, name: 'Тренажёр для кошек', amount: 7238, pet: 'Кошки', category: 'Колёса и тренажёры' }, // https://market.yandex.ru/catalog--kith/76506098/list
  { id: 15, photo: 20, name: 'Щётка для собак', amount: 299, pet: 'Собаки', category: 'Уход за шерстью' }, // https://4lapy.ru/catalog/sobaki/tovary-dlya-gruminga/pukhoderki/
  { id: 39, photo: 21, name: 'Гребень для кошек', amount: 99, pet: 'Кошки', category: 'Уход за шерстью' }, // https://www.ozon.ru/product/greben-dlya-zhivotnyh-rascheska-dlya-koshek-i-sobak-ot-shersti-i-podsherstka-antikoltuny-3584108811/
  { id: 40, photo: 22, name: 'Рукавица для вычёсывания', amount: 185, pet: 'Собаки', category: 'Уход за шерстью' }, // https://xn--80acmdhewjeyl9o.xn--p1ai/katalog/vse-dlya-doma-sada-dachi/tovary-dlya-zhivotnyh/gigiena-i-uhod/rukavica-dlya-vychesyvaniya-24-sm/
  { id: 16, photo: 23, name: 'Древесный наполнитель', amount: 259, pet: 'Кошки', category: 'Наполнители' }, // https://barsik-zoo.ru/category/napolniteli-dlya-tualeta/drevesnyj-napolnitel/
  { id: 41, photo: 24, name: 'Комкующийся наполнитель', amount: 270, pet: 'Кошки', category: 'Наполнители' }, // https://zoo-ekb.ru/product/item/zoonik-komkuyuschiysya-napolnitel-dlya-koshachego-tualeta
  { id: 42, photo: 25, name: 'Бумажный наполнитель', amount: 998, pet: 'Крысы', category: 'Наполнители' }, // https://www.wildberries.ru/catalog/140021293/detail.aspx
  { id: 17, photo: 26, name: 'Клетка для морских свинок', amount: 922, pet: 'Морские свинки', category: 'Клетки и вольеры' }, // https://www.zooput.ru/catalog/enclosures-rodents/kletka_dlya_morskikh_svinok_42_kh_30_kh_36_sm/
  { id: 43, photo: 27, name: 'Клетка для хомяков', amount: 4424, pet: 'Хомяки', category: 'Клетки и вольеры' }, // https://market.yandex.ru/category/kletki-dlya-khomyaka-s-tunnelyami
  { id: 44, photo: 28, name: 'Вольер для собак', amount: 2683, pet: 'Собаки', category: 'Клетки и вольеры' }, // https://www.ozon.ru/product/voler-dlya-sobak-24-sektsiy-skladnaya-kletka-s-dveryu-dlya-zhivotnyh-1310550649/
  { id: 18, photo: 29, name: 'Фильтр для аквариума', amount: 2304, pet: 'Рыбки', category: 'Аквариумистика' }, // https://www.ozon.ru/product/filtr-dlya-akvariuma-1947959574/
  { id: 45, photo: 30, name: 'Компрессор для аквариума', amount: 1680, pet: 'Рыбки', category: 'Аквариумистика' }, // https://aqplus.ru/catalog/kompressory/
  { id: 46, photo: 31, name: 'Термометр для аквариума', amount: 579, pet: 'Рыбки', category: 'Аквариумистика' }, // https://www.ozon.ru/product/termometr-dlya-akvariuma-tsifrovoy-vneshniy-na-steklo-besprovodnoy-elektronnyy-gradusnik-s-zhk-2577630876/
  { id: 19, photo: 32, name: 'Светильник для террариума', amount: 1326, pet: 'Рептилии', category: 'Оборудование для террариумов' }, // https://www.ozon.ru/product/svetilnik-dlya-terrariuma-dlya-cherepah-yashcherits-popugaev-nasekomyh-1-lampochki-v-nabore-2663588606/
  { id: 47, photo: 33, name: 'Нагревательный коврик', amount: 811, pet: 'Рептилии', category: 'Оборудование для террариумов' }, // https://market.yandex.ru/category/termokovriki-dlya-terrariumov
  { id: 48, photo: 34, name: 'Термогигрометр', amount: 4150, pet: 'Рептилии', category: 'Оборудование для террариумов' }, // https://www.zoonemo.ru/shop/products/9138/93798
  { id: 49, photo: 35, name: 'Пелёнки для щенков', amount: 776, pet: 'Собаки', category: 'Гигиена' }, // https://joy4pet.ru/sobaki/pelenki/
  { id: 50, photo: 36, name: 'Влажные салфетки', amount: 63.99, pet: 'Кошки', category: 'Гигиена' }, // https://www.perekrestok.ru/cat/68/p/salfetki-vlaznye-teddy-pets-dla-uhoda-za-lapami-30st-3201506
  { id: 51, photo: 37, name: 'Пакеты для уборки', amount: 295, pet: 'Собаки', category: 'Гигиена' }, // https://market.yandex.ru/catalog--kotovo-polimer/63182068/list
  { id: 52, photo: 38, name: 'Кликер', amount: 368, pet: 'Собаки', category: 'Амуниция для дрессировки' }, // https://www.zoomirovo.com/catalog/sobaka/vospitanie_i_dressura/klikery_svistki/
  { id: 53, photo: 39, name: 'Свисток для собак', amount: 385, pet: 'Собаки', category: 'Амуниция для дрессировки' }, // https://www.markvet.ru/brands/trixie/
  { id: 54, photo: 40, name: 'Тренировочный барьер', amount: 4699, pet: 'Собаки', category: 'Амуниция для дрессировки' }, // https://market.yandex.ru/category/nabory-dlya-adzhiliti-dlya-sobak
  { id: 55, photo: 41, name: 'Зубная щётка для собак', amount: 530, pet: 'Собаки', category: 'Уход за зубами' }, // https://www.ozon.ru/product/zubnaya-shchetka-dlya-sobak-i-koshek-902047927/
  { id: 56, photo: 42, name: 'Зубная паста для собак', amount: 293, pet: 'Собаки', category: 'Уход за зубами' }, // https://www.ozon.ru/product/zubnaya-pasta-trixie-dlya-sobak-s-myatoy-100-g-1858289316/
  { id: 57, photo: 43, name: 'Гель для зубов кошек', amount: 608, pet: 'Кошки', category: 'Уход за зубами' }, // https://smeknem.su/p/gel-veda-my-totem-oralvet-dlya-zubov-i-polosti-rta-sobak-i-koshek-40-m-62565178/
  { id: 58, photo: 44, name: 'Мышка для кошек', amount: 249, pet: 'Кошки', category: 'Игрушки' }, // https://4lapy.ru/catalog/koshki/igrushki-koshki/myshi/
  { id: 59, photo: 45, name: 'Луговое сено', amount: 115, pet: 'Кролики', category: 'Сено и травы' }, // https://100-roz.ru/product/%D1%81%D0%B5%D0%BD%D0%BE-%D0%BB%D1%83%D0%B3%D0%BE%D0%B2%D0%BE%D0%B5-%D0%BB%D0%B0%D0%BF%D1%83%D0%BB%D1%8F-500%D0%B3/
  { id: 60, photo: 46, name: 'Сушёный подорожник', amount: 150, pet: 'Кролики', category: 'Сено и травы' }, // https://bunnyhole.orgs.biz/
  { id: 61, image: grandinPhoto, name: 'Grandin Sterilized, курица, 400 г', amount: 695, pet: 'Кошки', category: 'Корма', brand: 'Grandin' }, // https://4lapy.ru/catalog/koshki/korm-koshki/brand-grandin/
  { id: 62, image: grandorfPhoto, name: 'GRANDORF Fresh, лосось, 400 г', amount: 1007, pet: 'Кошки', category: 'Корма', brand: 'GRANDORF' }, // https://petgroup.ru/product/suhoy-korm-grandorf-fresh-dlya-kotyat-svezhee-file-lososya-s-batatom-400g
  { id: 63, image: abbaPhoto, name: 'Abba Holistic Adult Small, ягнёнок и индейка, 400 г', amount: 590, pet: 'Собаки', category: 'Корма', brand: 'Abba' },
  { id: 64, image: trixiePhoto, name: 'Кликер Trixie Soft', amount: 440, pet: 'Собаки', category: 'Амуниция для дрессировки', brand: 'Trixie' }, // https://www.markvet.ru/brands/trixie/
]

const catalogPhotos = import.meta.glob('./assets/catalog-extra/*.jpg', {
  eager: true,
  import: 'default',
})

const variantPhotos = import.meta.glob('./assets/catalog-variants/*.jpg', {
  eager: true,
  import: 'default',
})

const purchases = [84, 36, 122, 57, 98, 44, 67, 105, 29, 73, 52, 93, 32, 61]
const ratings = [4.6, 4.9, 4.5, 4.8, 4.7, 4.3, 5, 4.6, 4.8, 4.4, 4.7, 4.2, 4.5, 4.9]

const variants = items.flatMap(item => (catalogVariants[item.id] ?? []).map((option, index) => ({
  ...item,
  id: 100 + item.id * 10 + index,
  name: `${item.name}, ${option}`,
})))

export const catalogProducts = [...items, ...variants].map((item, index) => ({
  ...item,
  image: variantPhotos[`./assets/catalog-variants/${item.id}.jpg`] ??
    item.image ?? catalogPhotos[`./assets/catalog-extra/${item.photo}.jpg`] ??
    products.find(product => product.id === item.imageId)?.image,
  price: item.amount.toLocaleString('ru-RU'),
  purchases: purchases[index] ?? 10 + (index * 37) % 120,
  rating: ratings[index] ?? 4.5,
  tags: [item.category, item.brand, 'Товары в наличии'].filter(Boolean),
}))

export function selectCatalogProducts(products) {
  const categoryCounts = new Map()
  return products.filter(product => {
    if (String(product.id).startsWith('hit-')) return false

    const count = (categoryCounts.get(product.category) ?? 0) + 1
    categoryCounts.set(product.category, count)
    return count <= 5
  }).slice(0, 100)
}

export const visibleCatalogProducts = selectCatalogProducts(catalogProducts)
