export function HeroSection() {
  const festivalTitle = 'Городской фестиваль'
  const festivalDescription =
    'Однодневное городское событие с открытыми встречами, лекциями и творческими площадками для жителей города.'
  const festivalDate = '31.12.2026 года'

  return (
    <section id="hero" className="hero-section">
      <h1 className="hero-title">{festivalTitle}</h1>
      <p className="hero-date">Дата проведения: {festivalDate}</p>
      <p className="hero-description">{festivalDescription}</p>
      <img
        className="hero-image"
        src="/festival.jpg"
        alt="Площадка городского фестиваля"
      />
    </section>
  )
}