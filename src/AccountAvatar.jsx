import { useRef, useState } from 'react'
import paw from './assets/profile-paw.svg'
import cat from './assets/imgCat.png'
import dog from './assets/imgDog.png'
import rabbit from './assets/imgRabbit.png'
import bird from './assets/imgParrot.png'
import hamster from './assets/imgHamster.png'

const icons = [
  ['paw', 'Лапка', paw],
  ['cat', 'Кошка', cat],
  ['dog', 'Собака', dog],
  ['rabbit', 'Кролик', rabbit],
  ['bird', 'Птица', bird],
  ['hamster', 'Хомяк', hamster],
]

export default function AccountAvatar({ userId, name }) {
  const key = `petcare.avatar.${userId}`
  const [selected, setSelected] = useState(() => localStorage.getItem(key))
  const picker = useRef(null)
  const trigger = useRef(null)
  const initial = Array.from(name?.trim() ?? '')[0]?.toLocaleUpperCase('ru') ?? '?'
  const icon = icons.find(([id]) => id === selected)

  function choose(id) {
    if (id) localStorage.setItem(key, id)
    else localStorage.removeItem(key)
    setSelected(id)
    picker.current.open = false
    trigger.current.focus()
  }

  return <details className="account-avatar" ref={picker} onKeyDown={event => {
    if (event.key === 'Escape' && picker.current.open) {
      picker.current.open = false
      trigger.current.focus()
    }
  }}>
    <summary ref={trigger} aria-label="Выбрать аватар">
      {icon ? <img src={icon[2]} alt="" /> : selected === 'circle' ? null : initial}
    </summary>
    <div className="account-avatar-options" role="group" aria-label="Иконки аватара">
      <button type="button" aria-label="Первая буква имени" aria-pressed={!icon && selected !== 'circle'} onClick={() => choose(null)}>{initial}</button>
      <button type="button" className="account-avatar-circle" aria-label="Оранжевый круг" title="Оранжевый круг"
        aria-pressed={selected === 'circle'} onClick={() => choose('circle')} />
      {icons.map(([id, label, image]) =>
        <button key={id} type="button" aria-label={label} title={label} aria-pressed={selected === id} onClick={() => choose(id)}>
          <img src={image} alt="" />
        </button>
      )}
    </div>
  </details>
}
