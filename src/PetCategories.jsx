import './PetCategories.css'
import { useState } from 'react'
import imgCat from './assets/imgCat.png'
import imgHamster from './assets/imgHamster.png'
import imgDog from './assets/imgDog.png'
import imgParrot from './assets/imgParrot.png'
import imgRabbit from './assets/imgRabbit.png'
import imgImage1 from './assets/imgImage1.png'
import imgChevronRight from './assets/imgChevronRight.svg'
import imgVector4 from './assets/imgVector4.svg'
import imgVector5 from './assets/imgVector5.svg'
import guineaPig from './assets/guinea.png'
import goldfish from './assets/fish.png'
import rat from './assets/rat.png'
import chinchilla from './assets/chinchilla.png'

const cards = [
          <a key="Кошки" href="/catalog?pet=Кошки" className="pet-card" data-name="Img+bg+ text">
            <div className="pet-portrait" data-name="Img+ shape">
              <div className="pet-cat-backdrop">
                <div className="pet-backdrop-angle">
                  <div className="pet-backdrop-shape" data-name="Vector">
                    <img alt="" className="image-fill" src={imgVector4} />
                  </div>
                </div>
              </div>
              <div className="pet-cat-frame" data-name="cat">
                <div className="pet-cat-crop" data-name="cat">
                  <img alt="" className="pet-cutout" src={imgCat} />
                </div>
              </div>
            </div>
            <p className="pet-cat-label">
              Кошки
            </p>
          </a>,
          <a key="Хомяки" href="/catalog?pet=Хомяки" className="pet-card" data-name="Img+bg+ text">
            <div className="pet-portrait" data-name="Img+ shape">
              <div className="pet-hamster-backdrop">
                <div className="pet-backdrop-angle">
                  <div className="pet-backdrop-shape" data-name="Vector">
                    <img alt="" className="image-fill" src={imgVector4} />
                  </div>
                </div>
              </div>
              <div className="pet-hamster-frame" data-name="hamster">
                <img alt="" className="pet-cutout" src={imgHamster} />
              </div>
            </div>
            <p className="pet-label">
              Хомяки
            </p>
          </a>,
          <a key="Собаки" href="/catalog?pet=Собаки" className="pet-card" data-name="Img+bg+ text">
            <div className="pet-portrait" data-name="Img+ shape">
              <div className="pet-dog-layout">
                <div className="pet-dog-backdrop">
                  <div className="pet-backdrop-angle">
                    <div className="pet-dog-shape" data-name="Vector">
                      <img alt="" className="image-fill" src={imgVector5} />
                    </div>
                  </div>
                </div>
                <div className="pet-dog-frame" data-name="dog">
                  <img alt="" className="pet-cutout" src={imgDog} />
                </div>
              </div>
            </div>
            <p className="pet-label">
              Собаки
            </p>
          </a>,
          <a key="Птицы" href="/catalog?pet=Птицы" className="pet-card-feathered" data-name="Img+bg+ text">
            <div className="pet-portrait" data-name="Img+ shape">
              <div className="pet-bird-backdrop">
                <div className="pet-backdrop-angle">
                  <div className="pet-backdrop-shape" data-name="Vector">
                    <img alt="" className="image-fill" src={imgVector4} />
                  </div>
                </div>
              </div>
              <div className="pet-bird-frame" data-name="parrot">
                <div className="image-crop">
                  <img alt="" className="pet-bird-photo" src={imgParrot} />
                </div>
              </div>
            </div>
            <p className="pet-label">
              Птицы
            </p>
          </a>,
          <a key="Кролики" href="/catalog?pet=Кролики" className="pet-card-compact" data-name="Img+bg+ text">
            <div className="pet-portrait" data-name="Img+ shape">
              <div className="pet-rabbit-backdrop">
                <div className="pet-backdrop-angle">
                  <div className="pet-backdrop-shape" data-name="Vector">
                    <img alt="" className="image-fill" src={imgVector4} />
                  </div>
                </div>
              </div>
              <div className="pet-rabbit-frame" data-name="rrabbit 1">
                <div className="pet-rabbit-crop" data-name="rabbit">
                  <img alt="" className="pet-cutout" src={imgRabbit} />
                </div>
              </div>
            </div>
            <p className="pet-label">
              Кролики
            </p>
          </a>,
          <a key="Рептилии" href="/catalog?pet=Рептилии" className="pet-card-feathered" data-name="Img+bg+ text">
            <div className="pet-portrait" data-name="Img+ shape">
              <div className="pet-reptile-backdrop">
                <div className="pet-backdrop-angle">
                  <div className="pet-backdrop-shape" data-name="Vector">
                    <img alt="" className="image-fill" src={imgVector4} />
                  </div>
                </div>
              </div>
              <div className="pet-reptile-frame" data-name="image 1">
                <img alt="" className="pet-cutout" src={imgImage1} />
              </div>
            </div>
            <p className="pet-label">
              Рептилии
            </p>
          </a>,
  ...[
    ['Морские свинки', guineaPig],
    ['Рыбки', goldfish],
    ['Крысы', rat],
    ['Шиншиллы', chinchilla],
  ].map(([name, photo]) =>
    <a key={name} href={'/catalog?pet=' + encodeURIComponent(name)} className="pet-card-compact">
      <span className="pet-photo"><img className={photo === guineaPig ? 'guinea-pig' : undefined} src={photo} alt="" /></span>
      <span className="pet-label">{name}</span>
    </a>
  ),
]

export default function PetCategories() {
  const [first, setFirst] = useState(0)
  return <section className="pet-categories" aria-label="Товары по виду питомца">
    <div className="section-heading">
      <p className="pet-section-title">Товары по виду питомца</p>
      <div className="pet-controls">
        <button className="pet-arrow previous" aria-label="Предыдущий питомец" onClick={() => setFirst(i => i - 1)}>
          <img src={imgChevronRight} alt="" />
        </button>
        <button className="pet-arrow" aria-label="Следующий питомец" onClick={() => setFirst(i => i + 1)}>
          <img src={imgChevronRight} alt="" />
        </button>
      </div>
    </div>
    <div className="pet-window">
      {Array.from({length: 8}, (_, index) => {
        const slot = index - 1
        const position = first + slot
        const pet = cards[((position % cards.length) + cards.length) % cards.length]
        return <div key={position} className="pet-slot" inert={slot < 0 || slot >= 6}
          style={{transform: 'translateX(' + slot * 100 + '%)'}}>{pet}</div>
      })}
    </div>
  </section>
}
