import { changeHelpQuantity } from './cart'
import dogFood from './assets/product-6.jpg'
import catFood from './assets/product-4.jpg'
import grandinFood from './assets/catalog-grandin.jpg'
import grandorfFood from './assets/catalog-grandorf.jpg'
import abbaFood from './assets/catalog-abba.jpg'
import shelterPhoto from './assets/shelter-photo.svg'
import redPinePhoto from './assets/shelter-red-pine.jpg'
import iskraPhoto from './assets/shelter-iskra.jpg'
import kozhukhovoPhoto from './assets/shelter-kozhukhovo.jpg'

export const shelters = [
  { id: 'west', name: 'Приют «Кошкин дом»', address: '5-й Путеводный пер., 139, Ростов-на-Дону', photo: shelterPhoto,
    description: 'Приют заботится о собаках и кошках, которые ждут свой дом.' },
  { id: 'east', name: 'Приют «Красная Сосна»', address: 'Москва, ул. Красная Сосна, 30, стр. 7', photo: redPinePhoto,
    description: 'Муниципальный приют для собак. Волонтёры помогают подопечным привыкнуть к людям и найти семью.' },
  { id: 'iskra', name: 'Приют «Искра»', address: 'Москва, ул. Искры, 23А', photo: iskraPhoto,
    description: 'Московский приют для собак и кошек. Волонтёры помогают животным найти дом.' },
  { id: 'kozhukhovo', name: 'Приют «Кожухово»', address: 'Москва, Проектируемый проезд 265', photo: kozhukhovoPhoto,
    description: 'Волонтёры Кожуховского приюта заботятся о собаках и кошках и помогают им найти семью.' },
]

export const needs = [
  { id: 'shelter-dog', shelter: 'east', name: 'Сухой корм для собак, 1 кг', price: 390, image: dogFood },
  { id: 'shelter-cat-large', shelter: 'west', name: 'Сухой корм для кошек, 2,5 кг', price: 790, image: grandinFood },
  { id: 'shelter-cat', shelter: 'west', name: 'Сухой корм для кошек, 2,5 кг', price: 790, image: catFood },
  { id: 'shelter-cat-small', shelter: 'west', name: 'Сухой корм для кошек, 4 кг', price: 990, image: grandorfFood },
  { id: 'iskra-cat-food', shelter: 'iskra', name: 'Сухой корм для кошек, 2,5 кг', price: 790, image: catFood, demo: true },
  { id: 'kozhukhovo-dog-food', shelter: 'kozhukhovo', name: 'Сухой корм для собак, 1 кг', price: 390, image: abbaFood, demo: true },
]

export const available = 8

export function updateHelp(need, quantity, change) {
  const max = need.available ?? available
  const next = Math.max(0, Math.min(Math.max(max, quantity), quantity + change))
  if (change > 0 && quantity >= max) return
  changeHelpQuantity(need, next - quantity)
}
