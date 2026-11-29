import { Button, Card, PageHeader } from '../components/ui'
import { AppIcon } from '../components/icons'
import { api } from '../services/api'

const images = {
  water:
    'https://images.pexels.com/photos/31166929/pexels-photo-31166929.jpeg?auto=compress&cs=tinysrgb&w=1200',
  coaster:
    'https://images.pexels.com/photos/1113927/pexels-photo-1113927.jpeg?auto=compress&cs=tinysrgb&w=900',
  cabin:
    'https://images.pexels.com/photos/16533556/pexels-photo-16533556.jpeg?auto=compress&cs=tinysrgb&w=900',
}

// Edite estes textos quando a história e os marcos oficiais do parque estiverem definidos.
const parkStory = {
  purpose: 'Um espaço pensado para reunir pessoas, natureza, lazer e experiências memoráveis.',
  history:
    'A história do Aurea Park será contada aqui. Este é o espaço preparado para você inserir a origem do parque, seus valores e os momentos que construíram essa jornada.',
  commitment:
    'Queremos que cada visita seja leve, segura e cheia de possibilidades para toda a família.',
}

export function HomePage({ navigate }) {
  const cards = [
    ['Ticket', 'Ingressos', 'Planeje uma visita especial.', 'tickets'],
    ['Crown', 'Seja associado', 'Planos individuais e familiares.', 'plans'],
    ['BedDouble', 'Hospede-se', 'Descanso nos chalés.', 'lodging'],
  ]
  return (
    <>
      <section className="hero">
        <div>
          <span className="eyebrow">BEM-VINDO AO AUREA PARK</span>
          <h1>Aurea Park: seu lugar para viver mais.</h1>
          <p>
            Um clube de lazer, entretenimento, esporte e natureza, com hospedagem em chalés para
            prolongar cada momento.
          </p>
          <div className="actions">
            <Button variant="yellow" onClick={() => navigate('park')}>
              Conhecer o parque
            </Button>
            <Button variant="light" onClick={() => navigate('tickets')}>
              Comprar ingressos
            </Button>
            <Button variant="light" onClick={() => navigate('plans')}>
              Conhecer planos
            </Button>
          </div>
        </div>
        <img src={images.water} alt="Parque aquático" />
      </section>
      <section className="section">
        <h2>Viva o parque do seu jeito</h2>
        <div className="grid">
          {cards.map(([icon, title, text, page]) => (
            <Card key={title}>
              <span className="tile-icon">
                <AppIcon name={icon} />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
              <Button variant="ghost small" onClick={() => navigate(page)}>
                Saiba mais
              </Button>
            </Card>
          ))}
        </div>
      </section>
      <div className="grid two photos">
        <PhotoCard
          image={images.coaster}
          alt="Montanha-russa"
          title="Atrações para todo mundo"
          text="Aventura e experiências ao ar livre."
          action={() => navigate('attractions')}
          label="Ver atrações"
        />
        <PhotoCard
          image={images.cabin}
          alt="Chalé"
          title="Uma pausa na natureza"
          text="Conheça a proposta de hospedagem em chalés."
          action={() => navigate('lodging')}
          label="Ver chalés"
        />
      </div>
    </>
  )
}

function PhotoCard({ image, alt, title, text, action, label }) {
  return (
    <Card>
      <img src={image} alt={alt} />
      <div>
        <h3>{title}</h3>
        <p>{text}</p>
        <Button variant="ghost small" onClick={action}>
          {label}
        </Button>
      </div>
    </Card>
  )
}

export function PublicInfoPage({ page, navigate, attractions }) {
  const content = {
    park: [
      'Um parque para viver mais',
      'Lazer, entretenimento, esporte, natureza e hospedagem em um só destino.',
    ],
    attractions: ['Atrações para todos', 'Confira experiências, horários e avisos operacionais.'],
    schedule: [
      'Programação e horários',
      'Planeje sua visita; horários definitivos serão informados pelo parque.',
    ],
    faq: ['Perguntas frequentes', 'Respostas iniciais para ajudar a planejar sua experiência.'],
  }[page] || ['Conteúdo em construção', 'Esta tela estará disponível em breve.']
  return (
    <>
      <PageHeader title={content[0]} text={content[1]} />
      {page === 'park' ? (
        <ParkPage />
      ) : page === 'attractions' ? (
        <div className="grid">
          {attractions.map((item) => (
            <Card key={item.id || item.name}>
              {item.imagePath ? (
                <img className="catalog-image" src={api.asset(item.imagePath)} alt={item.name} />
              ) : (
                <span className="tile-icon">
                  <AppIcon name="Waves" />
                </span>
              )}
              <span className="pill">{item.status}</span>
              <h3>{item.name}</h3>
              <p>
                {item.type} · {item.time}
              </p>
              {item.description ? <p>{item.description}</p> : null}
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <h3>Prepare sua visita</h3>
          <p>Informações, regras e canais oficiais serão detalhados pelo Aurea Park.</p>
          <Button variant="ghost" onClick={() => navigate('tickets')}>
            Comprar ingressos
          </Button>
        </Card>
      )}
    </>
  )
}

function ParkPage() {
  return (
    <>
      <section className="park-intro">
        <img src={images.water} alt="Área de lazer do Aurea Park" />
        <div>
          <span className="eyebrow">CONHEÇA O AUREA PARK</span>
          <h2>Um lugar para viver bem cada momento.</h2>
          <p>{parkStory.purpose}</p>
        </div>
      </section>
      <section className="park-story section">
        <div>
          <span className="eyebrow">NOSSA HISTÓRIA</span>
          <h2>Feito para criar boas lembranças.</h2>
          <p>{parkStory.history}</p>
        </div>
        <img src={images.coaster} alt="Atração do Aurea Park" />
      </section>
      <section className="park-values section">
        <img src={images.cabin} alt="Natureza e hospedagem no parque" />
        <div>
          <span className="eyebrow">NOSSO COMPROMISSO</span>
          <h2>Natureza, diversão e acolhimento.</h2>
          <p>{parkStory.commitment}</p>
        </div>
      </section>
    </>
  )
}
