/* =========================================================
   Calendario de Adviento — interfaz
   ========================================================= */

import * as Logic from "./advent-logic.js";

(function () {
  "use strict";

  const ALBUM_PHOTOS = [
    ...[1, 2, 3, 4, 5, 6, 7].map((number) => ({ color: "rojo", number })),
    ...[1, 2, 3, 4, 5, 6, 7].map((number) => ({ color: "verde", number })),
  ];
  const ALBUM_SURPRISE = { color: "jeje", number: 0 };
  const ALBUM_TILTS = [-2.5, 1.5, -1, 2.5, -1.5, 0.5, 2, -2, 1, -1.5, 2, -0.5, 1.5, -2];

  const INTRO_LETTER_HTML = `
    <article class="letter letter--intro" aria-label="Carta de Inge para Ale">
      <div class="letter__paper">
        <span class="letter__tape" aria-hidden="true"></span>

        <p class="letter__salutation">Holiii Ale:</p>

        <p class="letter__paragraph">
          Ingeeeeee, si estás leyendo esto, significa que ya empezó diciembre
          y que por fin puedo enseñarte algo en lo que llevo trabajando un rato.
        </p>

        <p class="letter__paragraph">
          Quise hacer este calendario porque, gracias a ti, este año ha sido
          genial y un poco loco; quería hacer algo diferente a lo típico, y
          también un poco porque me mandaste un video y me dijiste que lo
          querías. En lugar de darte un solo regalo al final, preferí
          dividirlo en 24 pedacitos para que cada día tengas una excusa para
          entrar aquí un rato.
        </p>

        <p class="letter__paragraph letter__paragraph--call">
          <span aria-hidden="true">✦</span>
          Una cosa más por añadir: tienes que abrir los regalos estando en
          llamada conmigo.
        </p>

        <h3 class="letter__heading"><span>¿Cómo funciona esto?</span></h3>

        <p class="letter__paragraph letter__paragraph--warn">
          Cada día se va a desbloquear una casilla nueva (sin hacer trampa
          intentando adelantar la fecha de tu teléfono o compu, que te
          conozco, tramposilla).
        </p>

        <p class="letter__paragraph">
          Vas a encontrar de todo un poco: desde cartas, fotos y música,
          hasta minijuegos que programé desde cero y algunos cupones que vas
          a poder cobrarme en la vida real.
        </p>

        <p class="letter__paragraph">
          No hay prisa: tómate tu tiempo para ver cada día, guarda lo que te
          guste y, si algún juego te gana, veré qué puedo hacer.
        </p>

        <p class="letter__paragraph">
          Ojalá lo disfrutes tanto abriéndolo como yo disfrutando armarlo (y
          peleándome con el código para que quedara bien).
        </p>

        <div class="letter__signoff">
          <p>Con mucho cariño,</p>
          <p class="letter__signature">
            Tu inolvidable Inge Ramón Zúñiga <span aria-hidden="true">♥</span>
          </p>
        </div>

        <span class="letter__wax" aria-hidden="true">♥</span>
      </div>
    </article>
  `;

  const GIFT_ONE_HTML = `
    <article class="letter letter--gift-one" aria-label="Carta de Inge para Ale">
      <div class="letter__paper">
        <span class="letter__tape" aria-hidden="true"></span>

        <p class="letter__salutation">Querida Ale:</p>

        <p class="letter__paragraph">
          No sé si alguna vez te he dicho con las palabras suficientes lo mucho
          que significaste para mí cuando más lo necesitaba, pero quiero que este
          pequeño detalle sea una manera de recordártelo. Llegaste a mi vida en un
          momento en el que, sin darme cuenta quizá, necesitaba mucho más de lo que
          imaginaba, y tu compañía, tu cariño y simplemente el hecho de estar ahí
          hicieron una diferencia que nunca voy a olvidar.
        </p>

        <p class="letter__paragraph">
          Quiero que sepas que eres una persona muy importante en mi vida, de esas
          que no se encuentran todos los días y que, aunque pase el tiempo, dejan
          algo bonito en uno. Me alegra muchísimo que nuestros caminos se hayan
          vuelto a cruzar, porque reencontrarte ha sido algo que genuinamente
          valoro y agradezco.
        </p>

        <p class="letter__paragraph">
          Este calendario de adviento no representa solamente un año de habernos
          conocido de nuevo, sino también todo el cariño que te tengo, repartido
          en 24 pequeños pedacitos. Cada día será una pequeña manera de recordarte
          lo especial que eres para mí, de agradecerte por lo que has sido y de
          regalarte un poquito de la alegría que tú, de alguna forma, también me
          has regalado.
        </p>

        <p class="letter__paragraph">
          Espero que cada pedacito te haga sonreír, que te recuerde lo mucho que
          vales y que, al abrir cada día, puedas sentir aunque sea un poquito del
          cariño con el que preparé todo esto.
        </p>

        <div class="letter__signoff">
          <p>Con mucho cariño,</p>
          <p class="letter__signature">
            Tu inolvidable Inge Ramón Zúñiga <span aria-hidden="true">♥</span>
          </p>
        </div>

        <span class="letter__wax" aria-hidden="true">♥</span>
      </div>
    </article>
  `;

  let albumOrder = ALBUM_PHOTOS.slice();

  function albumPhotoSrc(photo) {
    if (photo.color === "jeje") {
      return "gifts/dia-2/jeje.jpeg";
    }

    return `gifts/dia-2/${photo.color}/${photo.color}-${photo.number}.jpg`;
  }

  function albumPhotoMarkup(photo, index) {
    return `
      <figure class="color-hunt__shot color-hunt__shot--${photo.color}" style="--tilt: ${ALBUM_TILTS[index % ALBUM_TILTS.length]}deg">
        <button class="color-hunt__photo" type="button" data-photo="${index}" aria-label="Abrir foto y revolver el álbum">
          <img src="${albumPhotoSrc(photo)}" alt="Foto de la caza de colores" loading="lazy" />
        </button>
      </figure>
    `;
  }

  function albumGridMarkup(photos, offset) {
    return photos.map((photo, index) => albumPhotoMarkup(photo, offset + index)).join("");
  }

  function renderAlbumPhotos() {
    const left = document.querySelector(".color-hunt__grid--rojo");
    const right = document.querySelector(".color-hunt__grid--verde");

    if (!left || !right) {
      return;
    }

    left.innerHTML = albumGridMarkup(albumOrder.slice(0, 7), 0);
    right.innerHTML = albumGridMarkup(albumOrder.slice(7), 7);
  }

  function shuffleAlbum() {
    const before = albumOrder
      .map((photo) => `${photo.color}-${photo.number}`)
      .join("|");

    for (let attempt = 0; attempt < 3; attempt += 1) {
      for (let index = albumOrder.length - 1; index > 0; index -= 1) {
        const swap = Math.floor(Math.random() * (index + 1));
        [albumOrder[index], albumOrder[swap]] = [albumOrder[swap], albumOrder[index]];
      }

      const after = albumOrder
        .map((photo) => `${photo.color}-${photo.number}`)
        .join("|");

      if (after !== before) {
        break;
      }
    }

    renderAlbumPhotos();
  }

  function colorHuntMarkup() {
    albumOrder = ALBUM_PHOTOS.slice();

    return `
      <section class="storybook" aria-labelledby="color-hunt-title">
        <div class="storybook__ribbon" aria-hidden="true"></div>

        <div class="storybook__book">
          <div class="storybook__page storybook__page--left">
            <span class="storybook__chapter">Capítulo 02 · 30 de noviembre</span>
            <h3 id="color-hunt-title">Caza de colores</h3>
            <div class="storybook__flourish" aria-hidden="true">✦ &nbsp; ❧ &nbsp; ✦</div>
            <p class="storybook__intro">Dos paseos, un mismo día. El rojo y el verde se mezclan en las páginas de este álbum.</p>
            <p class="storybook__hint">Toca una foto para abrirla y revolver todos los colores.</p>

            <p class="storybook__caption">Primera parte · recuerdos</p>
            <div class="color-hunt__grid color-hunt__grid--rojo">${albumGridMarkup(albumOrder.slice(0, 7), 0)}</div>

            <div class="storybook__mix" aria-hidden="true">
              <span>rojo</span><i></i><span>verde</span>
            </div>
            <span class="storybook__folio" aria-hidden="true">01</span>
          </div>

          <div class="storybook__spine" aria-hidden="true"></div>

          <div class="storybook__page storybook__page--right">
            <p class="storybook__caption">Segunda parte · recuerdos</p>
            <div class="color-hunt__grid color-hunt__grid--verde">${albumGridMarkup(albumOrder.slice(7), 7)}</div>

            <div class="color-hunt__surprise">
              <p class="storybook__invitation">Y al final del libro...</p>
              <button class="color-hunt__button" id="surprise-button" type="button" aria-expanded="false" aria-controls="surprise-photo">
                La gran sorpresa
              </button>
              <figure class="color-hunt__reveal" id="surprise-photo" hidden>
                <img src="gifts/dia-2/jeje.jpeg" alt="La foto jeje de la caza de colores" data-lightbox="jeje" />
                <figcaption>Jeje ✦</figcaption>
              </figure>
            </div>
            <span class="storybook__folio" aria-hidden="true">02</span>
          </div>
        </div>
      </section>
    `;
  }

  const GIFTS = [
    {
      icon: "💌",
      title: "Una carta para ti",
      dayLabel: "Carta 01 · 1 de diciembre",
      text: "Una carta escrita para ti. Léela despacio.",
      html: GIFT_ONE_HTML,
    },
    {
      icon: "🎨",
      title: "Caza de colores",
      dayLabel: "Álbum 02 · 2 de diciembre",
      text: "Un álbum con las fotos del día y una gran sorpresa al final.",
      album: true,
      html: colorHuntMarkup(),
    },
    {
      icon: "🧪",
      title: "LabLira 8-Bit · El protocolo perdido",
      text: "16 pruebas de lógica bioquímica. Sin reflejos, con guardado automático.",
      game: true,
      html: `
        <div class="game-embed">
          <div class="game-embed__bar">
            <span class="game-embed__dot" aria-hidden="true"></span>
            <span>LabLira 8-Bit</span>
            <span class="game-embed__hint">16 pruebas · guardado automático</span>
          </div>
          <iframe
            class="game-embed__frame"
            src="games/lablira/index.html"
            title="LabLira 8-Bit: El protocolo perdido"
            loading="lazy"
          ></iframe>
        </div>
      `,
    },
    {
      icon: "🎟️",
      title: "Vale para una prenda en Lefties",
      dayLabel: "Cupón 04 · 4 de diciembre",
      text: "Elige la prenda que te apetezca y dime cuál es. Este vale es solo para ti.",
      coupon: true,
      html: `
        <article class="coupon" aria-labelledby="coupon-title">
          <div class="coupon__stub" aria-hidden="true">
            <span class="coupon__stub-text">CUPÓN · DÍA 04</span>
            <span class="coupon__stub-heart">♥</span>
          </div>

          <div class="coupon__main">
            <p class="coupon__eyebrow">Un regalo para cobrar en la vida real</p>
            <p class="coupon__brand">lefties</p>

            <h3 class="coupon__headline" id="coupon-title">
              Una prenda <span>a elegir</span>
            </h3>

            <p class="coupon__description">
              Entra, mira con calma y elige la que te haga sonreír. Tú decides
              talla, color y modelo; yo me encargo del resto.
            </p>

            <dl class="coupon__terms">
              <div>
                <dt>Para</dt>
                <dd>Ale</dd>
              </div>
              <div>
                <dt>De</dt>
                <dd>Ramón</dd>
              </div>
              <div>
                <dt>Caduca</dt>
                <dd>Nunca</dd>
              </div>
            </dl>

            <p class="coupon__code">ALE · LEFTIES · 04</p>
            <p class="coupon__note">Válido para una (1) prenda. Preséntame este cupón y es tuyo.</p>
          </div>

          <span class="coupon__stamp" aria-hidden="true">¡canjéalo!</span>
        </article>
      `,
    },
    {
      icon: "✨",
      title: "Si pudieras verte como yo te veo",
      dayLabel: "Poema 05 · 5 de diciembre",
      text: "Un poema para Ale, para que recuerdes lo hermosa que eres.",
      html: `
        <article class="poem" aria-label="Poema para Ale">
          <div class="poem__paper">
            <span class="poem__glow" aria-hidden="true"></span>
            <p class="poem__eyebrow">Para Ale.</p>
            <div class="poem__rule" aria-hidden="true"><span>✦</span></div>

            <div class="poem__body">
              <p class="poem__stanza">
                <span>Si pudieras verte por un instante</span>
                <span>a través de mis ojos,</span>
                <span>entenderías por qué hay tanta belleza</span>
                <span>en algo tan sencillo como mirarte.</span>
              </p>

              <p class="poem__stanza">
                <span>Me perdería en tus ojos color ámbar,</span>
                <span>en esa mirada que parece decir tanto</span>
                <span>sin necesidad de pronunciar palabra,</span>
                <span>en esos pequeños detalles</span>
                <span>que hacen imposible no admirarte.</span>
              </p>

              <p class="poem__stanza">
                <span>Y qué decir de tus labios,</span>
                <span>que parecen dibujados con delicadeza,</span>
                <span>con esa sonrisa que, sin proponérselo,</span>
                <span>puede convertir cualquier momento</span>
                <span>en uno digno de recordar.</span>
              </p>

              <p class="poem__stanza">
                <span>Tus pecas parecen pequeñas estrellas</span>
                <span>que encontraron su lugar en tu rostro,</span>
                <span>y tu cabello, cayendo con tanta naturalidad,</span>
                <span>enmarca una belleza que no necesita adornos.</span>
              </p>

              <p class="poem__stanza">
                <span>Pero hay algo que va más allá de tus ojos,</span>
                <span>de tus labios y de tu sonrisa;</span>
                <span>es esa manera tan tuya de ser,</span>
                <span>esa esencia que hace que tu belleza</span>
                <span>no se quede solamente en lo que se mira.</span>
              </p>

              <p class="poem__stanza">
                <span>Porque eres bonita en las fotografías,</span>
                <span>pero hay algo todavía más bonito</span>
                <span>en la persona que existe detrás de ellas.</span>
              </p>

              <p class="poem__stanza">
                <span>Y si alguna vez dudas de lo hermosa que eres,</span>
                <span>quisiera que recordaras estas palabras:</span>
                <span>hay personas que llaman la atención por su belleza,</span>
                <span>pero tú tienes esa clase de belleza</span>
                <span>que deja recuerdos incluso después de mirar.</span>
              </p>

              <p class="poem__stanza poem__stanza--closing">
                <span>Y entre tantas cosas bonitas que tiene la vida,</span>
                <span>qué suerte la mía haber coincidido contigo.</span>
              </p>
            </div>

            <div class="poem__rule poem__rule--end" aria-hidden="true"><span>♥</span></div>
            <p class="poem__signature">Ramón Zuñiga</p>
          </div>
        </article>
      `,
    },
    {
      icon: "🎟️",
      title: "Entrada al cine",
      dayLabel: "Cupón 06 · 6 de diciembre",
      text: "Una entrada para ir a ver la nueva película de Los Juegos del Hambre.",
      coupon: true,
      html: `
        <article class="coupon" aria-labelledby="coupon-title">
          <div class="coupon__stub" aria-hidden="true">
            <span class="coupon__stub-text">CUPÓN · DÍA 06</span>
            <span class="coupon__stub-heart">♥</span>
          </div>

          <div class="coupon__main">
            <p class="coupon__eyebrow">Un regalo para cobrar en la vida real</p>
            <p class="coupon__brand">juegos del hambre</p>

            <h3 class="coupon__headline" id="coupon-title">
              Una entrada <span>al cine</span>
            </h3>

            <p class="coupon__description">
              Vamos a ver la nueva película de Los Juegos del Hambre juntos.
              Palomitas, refresco y la entrada van por mi cuenta.
            </p>

            <dl class="coupon__terms">
              <div>
                <dt>Para</dt>
                <dd>Ale</dd>
              </div>
              <div>
                <dt>De</dt>
                <dd>Ramón</dd>
              </div>
              <div>
                <dt>Caduca</dt>
                <dd>Nunca</dd>
              </div>
            </dl>

            <p class="coupon__code">ALE · HAMBRE · 06</p>
            <p class="coupon__note">Válido para una (1) entrada. Preséntame este cupón y es tuyo.</p>
          </div>

          <span class="coupon__stamp" aria-hidden="true">¡canjéalo!</span>
        </article>
      `,
    },
    {
      icon: "🐢",
      title: "Salva a las tortugas",
      dayLabel: "Juego 07 · 7 de diciembre",
      text: "Limpia playas y manglares para salvar a las tortugas marinas.",
      game: true,
      html: `
        <div class="game-embed">
          <iframe
            class="game-embed__frame"
            src="games/tortugas/index.html"
            title="Salva a las tortugas · Día 7"
            loading="lazy"
          ></iframe>
        </div>
      `,
    },
    {
      icon: "🎟️",
      title: "Hacemos lo que quieras por un día",
      dayLabel: "Cupón 08 · 8 de diciembre",
      text: "Un día entero para hacer lo que tú quieras. Tú eliges el plan.",
      coupon: true,
      html: `
        <article class="coupon" aria-labelledby="coupon-title-8">
          <div class="coupon__stub" aria-hidden="true">
            <span class="coupon__stub-text">CUPÓN · DÍA 08</span>
            <span class="coupon__stub-heart">♥</span>
          </div>

          <div class="coupon__main">
            <p class="coupon__eyebrow">Un regalo para cobrar en la vida real</p>
            <p class="coupon__brand">vale especial</p>

            <h3 class="coupon__headline" id="coupon-title-8">
              Hacemos lo que <span>quieras</span>
            </h3>

            <p class="coupon__description">
              Hoy mandas tú. Elegimos el plan, el lugar y el ritmo que más te apetezca,
              y lo hacemos juntos durante un día entero.
            </p>

            <dl class="coupon__terms">
              <div>
                <dt>Para</dt>
                <dd>Ale</dd>
              </div>
              <div>
                <dt>De</dt>
                <dd>Ramón</dd>
              </div>
              <div>
                <dt>Caduca</dt>
                <dd>Nunca</dd>
              </div>
            </dl>

            <p class="coupon__code">ALE · TU DÍA · 08</p>
            <p class="coupon__note">Válido por un (1) día completo. Preséntame este cupón y es tuyo.</p>
          </div>

          <span class="coupon__stamp" aria-hidden="true">¡canjéalo!</span>
        </article>
      `,
    },
    {
      icon: "📖",
      title: "La estrella y el escudero",
      dayLabel: "Historia 09 · 9 de diciembre",
      text: "Una historia alternativa escrita para ti.",
      book: true,
      html: `
        <article class="story-book" aria-label="Historia alternativa: La estrella y el escudero">
          <div class="story-book__cover">
            <p class="story-book__eyebrow">Historia alternativa</p>
            <div class="story-book__ornament" aria-hidden="true">
              <span class="story-book__ornament-line"></span>
              <span class="story-book__ornament-star">✦</span>
              <span class="story-book__ornament-line"></span>
            </div>
            <h3 class="story-book__title">La estrella y el escudero</h3>
            <p class="story-book__subtitle">Una crónica del reino de la Costa de Occidente</p>
            <div class="story-book__ornament story-book__ornament--bottom" aria-hidden="true">
              <span class="story-book__ornament-line"></span>
              <span class="story-book__ornament-star">❦</span>
              <span class="story-book__ornament-line"></span>
            </div>
          </div>

          <div class="story-book__page">
            <p class="story-book__dropcap">
              <span class="story-book__dropcap-letter">E</span>n el año de Nuestro Señor de 1427, en el reino de la Costa de Occidente, Xitlalitl y Ramón se conocieron cuando ambos tenían dieciséis años. Ella era hija de un noble de linaje antiguo, criado en las tierras altas; él, escudero al servicio del conde de Mazatlán. Se encontraron por primera vez en el scriptorium del castillo, durante las lecciones de latín y de la Crónica de las Estrellas que el prior impartía a los jóvenes de la corte.
            </p>

            <p>Ramón llegó tarde, como era su costumbre, y ocupó el banco más cercano a la ventana. Xitlalitl, sentada en silencio, copiaba un manuscrito iluminado. Al terminar la lección, el prior los emparejó para transcribir un pasaje sobre las constelaciones. Ramón, que apenas sabía distinguir el norte del sur en el cielo, se acercó a ella.</p>

            <p class="story-book__dialogue">—¿Podríais explicarme qué significa ese nombre que lleváis? —preguntó con la voz baja.</p>

            <p>Xitlalitl alzó la vista. Sus ojos eran oscuros y serenos.</p>

            <p class="story-book__dialogue">—Significa “estrella”. Si deseáis aprender a leer el cielo, os lo mostraré en el patio, después de las vísperas.</p>

            <div class="story-book__divider" aria-hidden="true">
              <span></span><span class="story-book__divider-diamond">◆</span><span></span>
            </div>

            <p>Durante dos años se vieron casi cada día. Ramón aprendió a reconocer las estrellas; Xitlalitl aprendió que el joven escudero, detrás de su aparente descuido, memorizaba cada verso que ella recitaba. Nunca confesaron lo que sentían. Solo prolongaban las lecciones, intercambiaban pergaminos con notas escritas al margen y se encontraban en el huerto cuando la campana marcaba el silencio.</p>

            <p>A los dieciocho años, la guerra los separó. El conde ordenó a Ramón partir con la hueste hacia las fronteras del norte. Xitlalitl fue enviada al castillo de su tío, al otro lado de la sierra, para ser presentada en sociedad y, según se decía, para considerar un matrimonio conveniente. El último mensaje que se enviaron fue una carta breve de ella, sellada con cera, en la que solo escribió: <em>“Que las estrellas os guíen.”</em> Ramón respondió con una sola línea: <em>“Volveré a buscarlas.”</em></p>

            <div class="story-book__divider" aria-hidden="true">
              <span></span><span class="story-book__divider-diamond">◆</span><span></span>
            </div>

            <p>Dos años después, a los veinte, Ramón regresó al castillo principal para el torneo de primavera. Había crecido; llevaba la armadura de un caballero recién armado. Mientras esperaba su turno en el patio de armas, vio a una joven de espaldas, vestida con un manto azul, que contemplaba el cielo desde la galería. Reconoció el modo en que inclinaba la cabeza, como si escuchara un canto que solo ella podía oír.</p>

            <p>Se acercó sin anunciar su nombre.</p>

            <p class="story-book__dialogue">—¿Aún recordáis el camino de las estrellas? —preguntó.</p>

            <p>Xitlalitl se volvió. Por un instante no habló. Luego, con la misma serenidad de antaño, respondió:</p>

            <p class="story-book__dialogue story-book__dialogue--final">—Sí. Y también recuerdo a quien me las enseñó a mirar.</p>

            <p class="story-book__end" aria-hidden="true">✦ &nbsp; Fin &nbsp; ✦</p>
          </div>
        </article>
      `,
    },
    {
      icon: "🧸",
      title: "Un detalle para alguien",
      text: "Piensa en una persona a la que puedas alegrar el día con algo pequeño: una nota, un café o una llamada.",
    },
    {
      icon: "📸",
      title: "Demasiado nuestras",
      dayLabel: "Álbum 11 · 11 de diciembre",
      text: "Un cuaderno con 32 fotos nuestras. Pasa las páginas.",
      html: `
        <p style="text-align:center; margin: 1.2rem 0 0.4rem;">
          <a class="gift-link-btn" href="https://whizzu.github.io/demasiado-nuestras/" target="_blank" rel="noopener noreferrer">Demasiado nuestras</a>
        </p>
      `,
    },
    {
      icon: "🌊",
      title: "Cuando el mar está quieto",
      dayLabel: "Poema 10 · 10 de diciembre",
      text: "Un poema para Ale, entre el mar, la arena y una tortuga que vuelve a casa.",
      html: `
        <article class="poem" aria-label="Poema para Ale">
          <div class="poem__paper">
            <span class="poem__glow" aria-hidden="true"></span>
            <p class="poem__eyebrow">Para Ale.</p>
            <div class="poem__rule" aria-hidden="true"><span>✦</span></div>

            <div class="poem__body">
              <p class="poem__stanza">
                <span>Ale, el mar llega despacio a la orilla</span>
                <span>y deja en la arena un saludo que parece tuyo,</span>
                <span>porque hay algo en tu calma que se parece</span>
                <span>a la forma en que las olas regresan siempre.</span>
              </p>

              <p class="poem__stanza">
                <span>Más allá, donde el agua es más clara,</span>
                <span>una tortuga avanza con esa paciencia</span>
                <span>que tú también tienes cuando algo te importa,</span>
                <span>sin prisa, pero sin perder el camino.</span>
              </p>

              <p class="poem__stanza">
                <span>La arena guarda huellas que el viento borra,</span>
                <span>igual que se borran los días apurados,</span>
                <span>pero quedan las conchas que brillan al sol</span>
                <span>y el recuerdo de tu risa cerca del agua.</span>
              </p>

              <p class="poem__stanza">
                <span>El cielo se tiñe de colores suaves</span>
                <span>cuando el día decide descansar,</span>
                <span>y yo imagino que en algún lugar</span>
                <span>tú también miras ese mismo horizonte.</span>
              </p>

              <p class="poem__stanza">
                <span>Hay paz en el rumor constante de las olas</span>
                <span>y en saber que, en alguna playa lejana o cercana,</span>
                <span>una tortuga vuelve a casa con la misma certeza</span>
                <span>con la que yo pienso en ti cuando el mar está quieto.</span>
              </p>

              <p class="poem__stanza">
                <span>Porque hay lugares que no piden nada,</span>
                <span>solo que uno se quede un rato en silencio</span>
                <span>y deje que el mar, la arena y el sol</span>
                <span>le recuerden lo sencillo y hermoso que puede ser</span>
                <span>compartir un mismo cielo contigo.</span>
              </p>
            </div>

            <p class="poem__sign">Ramón Zuñiga</p>
          </div>
        </article>
      `,
    },
    {
      icon: "🎨",
      title: "Dibuja tu Navidad",
      text: "Saca papel y lápices y dibuja un recuerdo navideño. No importa el resultado; importa el ratito.",
    },
    {
      icon: "🎁",
      title: "Listo para envolver",
      text: "Prepara el papel, las tijeras y los lazos. Envuelve un regalo con calma y esconde una nota dentro.",
    },
    {
      icon: "🎧",
      title: "Villancicos en bucle",
      text: "Pon tus villancicos favoritos y cántalos sin vergüenza. La Navidad también se escucha.",
    },
    {
      icon: "🥐",
      title: "Desayuno de domingo",
      text: "Haz un desayuno especial: tostadas, mermelada, fruta y algo caliente. Sin prisa.",
    },
    {
      icon: "🌲",
      title: "Luces en la calle",
      text: "Sal a ver las luces del barrio. Busca el escaparate más bonito y haz una foto.",
    },
    {
      icon: "🧤",
      title: "Un gesto pequeño",
      text: "Ayuda en algo que no te toque: sostén una puerta, dona lo que no uses o llama a alguien que esté solo.",
    },
    {
      icon: "🍲",
      title: "Mesa compartida",
      text: "Cocina tu plato favorito y compártelo. La mejor receta siempre es la que se come acompañado.",
    },
    {
      icon: "📸",
      title: "Una foto para recordar",
      text: "Reúne a los tuyos y haz una foto. Guarda también la que salga movida: esas suelen ser las mejores.",
    },
    {
      icon: "🕊️",
      title: "Un deseo de paz",
      text: "Escribe un deseo para el mundo y otro para ti. Guárdalos en un lugar que vuelvas a encontrar.",
    },
    {
      icon: "🎄",
      title: "El árbol, a tu manera",
      text: "Termina de decorar el árbol con algo que te represente. Una tradición nueva empieza con un pequeño gesto.",
    },
    {
      icon: "✨",
      title: "Noche de estrellas",
      text: "Asómate a la ventana y busca una estrella. Pide un deseo en silencio y guárdalo hasta el año que viene.",
    },
    {
      icon: "🎉",
      title: "Feliz Navidad",
      text: "Hoy no hay prisa: abraza, brinda y disfruta. Gracias por acompañar este calendario hasta el final.",
    },
  ];

  const GIFT_PALETTES = [
    ["#98635a", "#bd8478", "#f3dfb8"],
    ["#2f574c", "#3f6f63", "#e2c08b"],
    ["#e2c08b", "#f3dfb8", "#98635a"],
    ["#9fd8c5", "#c7e9dc", "#173a34"],
    ["#6b5348", "#8a6d5e", "#dcb49c"],
    ["#bd8478", "#dcb49c", "#fff7f0"],
    ["#3f6f63", "#2f574c", "#7fe3d4"],
    ["#dcb49c", "#f4dccd", "#6b5348"],
  ];

  const GIFT_SIZES = [0.82, 1.18, 0.94, 1.1, 0.88, 1.22, 1, 0.9, 1.14, 0.86, 1.06, 0.96];
  const GIFT_TILTS = [-7, 6, 0, -5, 8, 3, -3, 5, -8, 2, 7, -2];

  function giftBoxMarkup(day, state) {
    const [wrap, lid, ribbon] = GIFT_PALETTES[(day - 1) % GIFT_PALETTES.length];
    const scale = GIFT_SIZES[(day - 1) % GIFT_SIZES.length];
    const tilt = GIFT_TILTS[(day - 1) % GIFT_TILTS.length];
    const check =
      state === "opened"
        ? '<path d="m16 26 3 3 6-7" fill="none" stroke="#fff7f0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"></path>'
        : "";

    return `
      <span
        class="door__emblem"
        aria-hidden="true"
        style="--wrap: ${wrap}; --lid: ${lid}; --ribbon: ${ribbon}; --gift-scale: ${scale}; --gift-tilt: ${tilt}deg"
      >
        <svg class="gift-box${state === "opened" ? " gift-box--opened" : ""}" viewBox="0 0 40 40" role="presentation">
          <rect x="7" y="17" width="26" height="17" rx="2.5" style="fill: var(--wrap)"></rect>
          <path d="M7 20.5h26" style="stroke: rgba(0, 0, 0, 0.14); stroke-width: 1"></path>
          <rect x="5" y="12.5" width="30" height="6.5" rx="2" style="fill: var(--lid)"></rect>
          <rect x="17.5" y="12.5" width="5" height="21.5" style="fill: var(--ribbon)"></rect>
          <rect x="5" y="16" width="30" height="3.2" style="fill: var(--ribbon); opacity: 0.82"></rect>
          <path d="M20 12.5c-6.5-.4-10-3.6-8.6-7 1.3-3.1 6.3-.8 8.6 7Z" style="fill: var(--ribbon)"></path>
          <path d="M20 12.5c6.5-.4 10-3.6 8.6-7-1.3-3.1-6.3-.8-8.6 7Z" style="fill: var(--ribbon)"></path>
          <circle cx="20" cy="12.5" r="2.6" style="fill: var(--ribbon)"></circle>
          <path d="M9.5 8.5h6" style="stroke: rgba(255, 255, 255, 0.55); stroke-width: 1.3; stroke-linecap: round"></path>
          ${check}
        </svg>
      </span>
    `;
  }

  const SEA_TURTLE_SVG = `
    <svg viewBox="0 0 140 70" role="presentation">
      <path d="M30 34 18 29l12 11z" style="fill: var(--skin)" />
      <path d="M44 43q-13 10-24 16 15 3 28-9z" class="sea-turtle__flipper sea-turtle__flipper--back" style="fill: var(--skin)" />
      <path d="M74 45q13 12 27 18-2-14-14-25z" class="sea-turtle__flipper" style="fill: var(--skin)" />
      <ellipse cx="68" cy="34" rx="39" ry="19" style="fill: var(--shell); stroke: var(--shell-line); stroke-width: 2" />
      <g fill="none" style="stroke: var(--shell-line); stroke-width: 1.4; opacity: 0.7">
        <path d="m68 17 13 8v16l-13 8-13-8V25z" />
        <path d="m38 24 12 7v12L38 50 26 43V31z" />
        <path d="m98 24 12 7v12l-12 7-12-7V31z" />
        <path d="M55 33h26M26 35h12M98 35h12" />
      </g>
      <path d="M100 33q8-5 14-4 9 1 11 9" style="fill: var(--skin)" />
      <ellipse cx="121" cy="33" rx="12.5" ry="9.5" style="fill: var(--skin)" />
      <circle cx="125" cy="30" r="2.4" fill="#241a17" />
      <circle cx="125.8" cy="29.3" r="0.8" fill="#fff7f0" />
      <path d="M127 39q4 2 6-1" fill="none" stroke="#7a4d43" stroke-width="1.4" stroke-linecap="round" />
      <circle cx="133" cy="25" r="1.6" style="fill: var(--shell-line); opacity: 0.7" />
      <circle cx="137" cy="21" r="1" style="fill: var(--shell-line); opacity: 0.5" />
    </svg>
  `;

  const monthShort = new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
  });

  const monthLong = new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
  });

  const els = {
    page: document.querySelector(".page"),
    introScreen: document.getElementById("intro-screen"),
    introLetter: document.getElementById("intro-letter"),
    introContinue: document.getElementById("intro-continue"),
    seasonYear: document.getElementById("season-year"),
    calendar: document.getElementById("calendar"),
    calendarHint: document.getElementById("calendar-hint"),
    seasonStatus: document.getElementById("season-status"),
    progressBar: document.getElementById("progress-bar"),
    nextGift: document.getElementById("next-gift"),
    countdownTitle: document.getElementById("countdown-title"),
    days: document.getElementById("countdown-days"),
    hours: document.getElementById("countdown-hours"),
    minutes: document.getElementById("countdown-minutes"),
    seconds: document.getElementById("countdown-seconds"),
    daysLabel: document.getElementById("countdown-days-label"),
    hoursLabel: document.getElementById("countdown-hours-label"),
    snow: document.getElementById("snow"),
    seaTurtles: document.getElementById("sea-turtles"),
    giftDialog: document.getElementById("gift-dialog"),
    giftDay: document.getElementById("gift-day"),
    giftIcon: document.getElementById("gift-icon"),
    giftTitle: document.getElementById("gift-title"),
    giftText: document.getElementById("gift-text"),
    giftHtml: document.getElementById("gift-html"),
    giftClose: document.getElementById("gift-close"),
    giftDone: document.getElementById("gift-done"),
    giftConfetti: document.getElementById("gift-confetti"),
  };

  const state = {
    openedYear: null,
    opened: new Set(),
    introRead: false,
    introVisible: null,
    calendarKey: "",
    hasRendered: false,
    statusText: "",
    hintText: "",
    nextGiftText: "",
    countdownTitleText: "",
  };

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function storageKey(year) {
    return `advent-opened-${year}`;
  }

  function readOpened(year) {
    try {
      const raw = window.localStorage.getItem(storageKey(year));
      const days = JSON.parse(raw || "[]");

      if (!Array.isArray(days)) {
        return new Set();
      }

      return new Set(
        days.filter(
          (day) => Number.isInteger(day) && day >= 1 && day <= Logic.LAST_DAY,
        ),
      );
    } catch {
      return new Set();
    }
  }

  function saveOpened() {
    try {
      const days = [...state.opened].sort((a, b) => a - b);
      window.localStorage.setItem(
        storageKey(state.openedYear),
        JSON.stringify(days),
      );
    } catch {
      // Si el navegador bloquea localStorage, el calendario sigue funcionando.
    }
  }

  function introKey(year) {
    return `advent-intro-read-${year}`;
  }

  function readIntro(year) {
    try {
      return window.localStorage.getItem(introKey(year)) === "1";
    } catch {
      return false;
    }
  }

  function updateIntroGate() {
    const shouldShow = !state.introRead;

    if (state.introVisible === shouldShow) {
      return;
    }

    state.introVisible = shouldShow;
    els.introScreen.hidden = !shouldShow;
    els.introScreen.setAttribute("aria-hidden", String(!shouldShow));
    document.body.classList.toggle("intro-locked", shouldShow);

    if (els.page) {
      els.page.inert = shouldShow;
    }
    els.giftDialog.inert = shouldShow;

    if (shouldShow && els.introContinue) {
      window.requestAnimationFrame(() => els.introContinue.focus());
    }
  }

  function markIntroRead() {
    state.introRead = true;

    try {
      window.localStorage.setItem(introKey(state.openedYear), "1");
    } catch {
      // Sin localStorage la carta se marca solo durante esta visita.
    }

    updateIntroGate();
    tick();

    const firstDoor = els.calendar.querySelector(".door:not([disabled])");

    if (firstDoor) {
      firstDoor.focus();
    }
  }

  function syncOpened(now) {
    const year = Logic.seasonYear(now);

    if (state.openedYear !== year) {
      state.openedYear = year;
      state.opened = readOpened(year);
      state.introRead = readIntro(year);
      state.introVisible = null;
      state.calendarKey = "";
    }
  }

  function formatShortDate(date) {
    return monthShort.format(date).replace(".", "");
  }

  function formatLongDate(date) {
    return monthLong.format(date);
  }

  function setText(element, text, cacheKey) {
    if (cacheKey && state[cacheKey] === text) {
      return;
    }

    element.textContent = text;

    if (cacheKey) {
      state[cacheKey] = text;
    }
  }

  function openGift(day) {
    const now = new Date();

    if (!state.introRead) {
      updateIntroGate();
      return;
    }

    if (!Logic.isUnlocked(now, day)) {
      return;
    }

    const gift = GIFTS[day - 1];

    if (!gift) {
      return;
    }

    const date = Logic.unlockDate(Logic.seasonYear(now), day);

    els.giftDay.textContent =
      gift.dayLabel || `Regalo ${pad(day)} · ${formatLongDate(date)}`;
    els.giftIcon.textContent = gift.icon;
    els.giftTitle.textContent = gift.title;
    els.giftText.textContent = gift.text;

    const card = els.giftDialog.querySelector(".gift-dialog__card");
    const isGame = Boolean(gift.game);
    const isCoupon = Boolean(gift.coupon);
    const isAlbum = Boolean(gift.album);
    const isBook = Boolean(gift.book);

    card.classList.toggle(
      "gift-dialog__card--letter",
      Boolean(gift.html) && !isGame && !isCoupon && !isAlbum && !isBook,
    );
    card.classList.toggle("gift-dialog__card--album", isAlbum);
    card.classList.toggle("gift-dialog__card--game", isGame);
    card.classList.toggle("gift-dialog__card--coupon", isCoupon);
    card.classList.toggle("gift-dialog__card--book", isBook);
    els.giftDialog.classList.toggle("gift-dialog--game", isGame);
    els.giftDialog.classList.toggle("gift-dialog--album", isAlbum);
    els.giftDialog.classList.toggle("gift-dialog--book", isBook);
    els.giftHtml.innerHTML = gift.html || "";

    markOpened(day);
    launchConfetti();

    if (!els.giftDialog.open) {
      els.giftDialog.showModal();
      document.body.classList.add("modal-open");
    }
  }

  function closeGift() {
    if (els.giftDialog.open) {
      els.giftDialog.close();
    }
  }

  function markOpened(day) {
    if (state.opened.has(day)) {
      return;
    }

    state.opened.add(day);
    saveOpened();
    paintOpenedCard(day);
  }

  function paintOpenedCard(day) {
    const button = els.calendar.querySelector(`.door[data-day="${day}"]`);

    if (!button) {
      return;
    }

    const emblem = button.querySelector(".door__emblem");
    const action = button.querySelector(".door__action");

    button.classList.remove("door--available");
    button.classList.add("door--opened");
    button.setAttribute(
      "aria-label",
      `Regalo ${day}, ya abierto. Ábrelo de nuevo.`,
    );

    if (emblem) {
      emblem.outerHTML = giftBoxMarkup(day, "opened");
    }

    if (action) {
      action.textContent = "Abierto";
    }
  }

  function doorMarkup(day, isUnlocked, isOpened, isToday) {
    const date = Logic.unlockDate(state.openedYear, day);

    let giftState = "locked";
    let action = "Bloqueado";

    if (isOpened) {
      giftState = "opened";
      action = "Abierto";
    } else if (isUnlocked) {
      giftState = "available";
      action = isToday ? "Abrir hoy" : "Abrir";
    }

    const classes = ["door"];

    if (isOpened) {
      classes.push("door--opened");
    } else if (isUnlocked) {
      classes.push("door--available");
    } else {
      classes.push("door--locked");
    }

    if (isToday) {
      classes.push("door--today");
    }

    let ariaLabel;

    if (!isUnlocked) {
      ariaLabel = `Regalo ${day}, bloqueado. Se abrirá el ${formatLongDate(date)}.`;
    } else if (isOpened) {
      ariaLabel = `Regalo ${day}, ya abierto. Ábrelo de nuevo.`;
    } else {
      ariaLabel = `Abrir el regalo del ${formatLongDate(date)}.`;
    }

    return `
      <button
        type="button"
        class="${classes.join(" ")}"
        data-day="${day}"
        aria-label="${ariaLabel}"
        ${isUnlocked ? "" : "disabled"}
      >
        <span class="door__frame" aria-hidden="true"></span>
        ${isToday ? '<span class="door__today">Hoy</span>' : ""}
        <span class="door__number">${pad(day)}</span>
        ${giftBoxMarkup(day, giftState)}
        <span class="door__date">${formatShortDate(date)}</span>
        <span class="door__action">${action}</span>
      </button>
    `;
  }

  function buildCalendar(now) {
    const year = Logic.seasonYear(now);
    const unlockedDay = Logic.availableDay(now);
    const key = `${year}:${unlockedDay}:${now.getMonth()}:${now.getDate()}`;

    if (state.calendarKey === key) {
      return;
    }

    state.calendarKey = key;

    const fragment = document.createDocumentFragment();
    const isDecember = now.getMonth() === Logic.DECEMBER;
    const today = isDecember ? now.getDate() : -1;

    for (let day = 1; day <= Logic.LAST_DAY; day += 1) {
      const wrapper = document.createElement("div");
      const isUnlocked = now >= Logic.unlockDate(year, day);
      const isOpened = isUnlocked && state.opened.has(day);
      const isToday = day === today;

      wrapper.innerHTML = doorMarkup(day, isUnlocked, isOpened, isToday);
      const button = wrapper.firstElementChild;

      button.style.setProperty("--i", String(day - 1));
      fragment.appendChild(button);
    }

    els.calendar.replaceChildren(fragment);

    if (!state.hasRendered) {
      state.hasRendered = true;
      els.calendar.classList.add("calendar--entering");

      window.setTimeout(() => {
        els.calendar.classList.remove("calendar--entering");
      }, 1600);
    }
  }

  function updateSeasonCopy(now) {
    const phase = Logic.phase(now);
    const available = Logic.availableDay(now);
    let status;
    let hint;

    if (phase === "before") {
      const days = Logic.daysUntilStart(now);
      status =
        days <= 1
          ? "Diciembre empieza mañana."
          : `Diciembre empieza en ${days} días.`;
      hint = "Las puertas se abren a medianoche, una cada día.";
    } else if (phase === "active") {
      status = `Día ${available} de 24 · ${available} ${
        available === 1 ? "regalo disponible" : "regalos disponibles"
      }.`;

      if (available === Logic.LAST_DAY) {
        hint = "Todas las puertas están abiertas. ¡Feliz Navidad!";
      } else {
        hint = `Quedan ${Logic.LAST_DAY - available} puertas por abrir.`;
      }
    } else {
      status = "Temporada completada · 24 de 24 regalos disponibles.";
      hint = "La temporada está completa. Nos vemos el próximo diciembre.";
    }

    setText(els.seasonStatus, status, "statusText");
    setText(els.calendarHint, hint, "hintText");
  }

  function updateCountdown(now) {
    const target = Logic.nextGift(now);
    const remaining = Logic.timeUntil(target.date, now);

    els.days.textContent = pad(remaining.days);
    els.hours.textContent = pad(remaining.hours);
    els.minutes.textContent = pad(remaining.minutes);
    els.seconds.textContent = pad(remaining.seconds);
    els.daysLabel.textContent = remaining.days === 1 ? "día" : "días";
    els.hoursLabel.textContent = remaining.hours === 1 ? "hora" : "horas";

    const countdownTitle = target.nextSeason
      ? "La próxima temporada llega en"
      : "El siguiente regalo se abre en";

    const nextGiftText = target.nextSeason
      ? `Nueva temporada · 1 de diciembre de ${target.year}`
      : `Regalo ${pad(target.day)} · ${formatLongDate(target.date)}`;

    setText(els.countdownTitle, countdownTitle, "countdownTitleText");
    setText(els.nextGift, nextGiftText, "nextGiftText");

    els.progressBar.style.width = `${Logic.seasonProgress(now).toFixed(2)}%`;
  }

  function tick() {
    const now = new Date();

    syncOpened(now);
    updateIntroGate();
    els.seasonYear.textContent = String(Logic.seasonYear(now));

    buildCalendar(now);
    updateSeasonCopy(now);
    updateCountdown(now);
  }

  function launchConfetti() {
    els.giftConfetti.replaceChildren();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const colors = [
      "#98635a",
      "#bd8478",
      "#c5a18b",
      "#dcb49c",
      "#e8c4b6",
      "#6b5348",
      "#f4dccd",
      "#fff7f0",
      "#e2c08b",
      "#9fd8c5",
      "#2f574c",
    ];

    for (let index = 0; index < 28; index += 1) {
      const piece = document.createElement("i");
      const width = 4 + Math.random() * 6;
      const height = 7 + Math.random() * 8;

      piece.className = "confetti";
      piece.style.setProperty("--left", `${5 + Math.random() * 90}%`);
      piece.style.setProperty("--width", `${width}px`);
      piece.style.setProperty("--height", `${height}px`);
      piece.style.setProperty("--radius", Math.random() > 0.65 ? "50%" : "1px");
      piece.style.setProperty(
        "--color",
        colors[Math.floor(Math.random() * colors.length)],
      );
      piece.style.setProperty("--duration", `${1.7 + Math.random() * 1.4}s`);
      piece.style.setProperty("--delay", `${Math.random() * 0.32}s`);
      piece.style.setProperty("--drift", `${-70 + Math.random() * 140}px`);
      piece.style.setProperty("--rotation", `${240 + Math.random() * 540}deg`);

      els.giftConfetti.appendChild(piece);
    }
  }

  function createSnow() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const count = window.innerWidth < 620 ? 22 : 38;
    const tints = [
      "255, 247, 240",
      "244, 220, 205",
      "240, 241, 238",
      "159, 216, 197",
      "226, 192, 139",
    ];
    const fragment = document.createDocumentFragment();

    for (let index = 0; index < count; index += 1) {
      const flake = document.createElement("span");
      const size = 1.5 + Math.random() * 3;

      if (index % 4 === 0) {
        flake.className = "snow__flake snow__flake--bubble";
      } else if (index % 5 === 0) {
        flake.className = "snow__flake snow__flake--star";
        flake.textContent = "✦";
      } else {
        flake.className = "snow__flake";
      }

      flake.style.setProperty("--x", `${Math.random() * 100}%`);
      flake.style.setProperty("--size", `${size}px`);
      flake.style.setProperty("--opacity", `${0.18 + Math.random() * 0.48}`);
      flake.style.setProperty("--duration", `${12 + Math.random() * 17}s`);
      flake.style.setProperty("--delay", `${-Math.random() * 26}s`);
      flake.style.setProperty("--drift", `${-50 + Math.random() * 100}px`);
      flake.style.setProperty(
        "--flake",
        `rgba(${tints[Math.floor(Math.random() * tints.length)]}, 0.9)`,
      );

      fragment.appendChild(flake);
    }

    els.snow.replaceChildren(fragment);
  }

  function createSeaTurtles() {
    if (!els.seaTurtles) {
      return;
    }

    const count = window.innerWidth < 620 ? 4 : 7;
    const shells = ["#2f574c", "#173a34", "#6b5348", "#98635a", "#3f6f63"];
    const skins = ["#86a58e", "#9fd8c5", "#bd8478", "#c5a18b"];
    const lanes = [12, 34, 58, 78, 22, 68, 46];
    const fragment = document.createDocumentFragment();

    for (let index = 0; index < count; index += 1) {
      const turtle = document.createElement("span");
      const reverse = index % 2 === 1;

      turtle.className = `sea-turtle${reverse ? " sea-turtle--reverse" : ""}`;
      turtle.style.setProperty("--y", `${lanes[index % lanes.length] + Math.random() * 5}%`);
      turtle.style.setProperty("--size", `${72 + Math.random() * 86}px`);
      turtle.style.setProperty("--opacity", `${0.14 + Math.random() * 0.18}`);
      turtle.style.setProperty("--duration", `${38 + Math.random() * 34}s`);
      turtle.style.setProperty("--delay", `${-Math.random() * 70}s`);
      turtle.style.setProperty("--bob", `${2.6 + Math.random() * 2}s`);
      turtle.style.setProperty("--paddle", `${1.1 + Math.random() * 0.9}s`);
      turtle.style.setProperty("--shell", shells[index % shells.length]);
      turtle.style.setProperty(
        "--shell-line",
        index % 3 === 0 ? "#9fd8c5" : "#f3dfb8",
      );
      turtle.style.setProperty("--skin", skins[index % skins.length]);
      turtle.innerHTML = SEA_TURTLE_SVG;
      fragment.appendChild(turtle);
    }

    els.seaTurtles.replaceChildren(fragment);
  }

  let audioContext;

  function playFart() {
    const AudioEngine = window.AudioContext || window.webkitAudioContext;

    if (!AudioEngine) {
      return;
    }

    try {
      audioContext = audioContext || new AudioEngine();

      if (audioContext.state === "suspended") {
        audioContext.resume();
      }

      const start = audioContext.currentTime;
      const duration = 0.85;
      const sampleRate = audioContext.sampleRate;
      const buffer = audioContext.createBuffer(
        1,
        Math.floor(sampleRate * duration),
        sampleRate,
      );
      const samples = buffer.getChannelData(0);

      for (let index = 0; index < samples.length; index += 1) {
        samples[index] = Math.random() * 2 - 1;
      }

      const noise = audioContext.createBufferSource();
      noise.buffer = buffer;

      const filter = audioContext.createBiquadFilter();
      filter.type = "lowpass";
      filter.Q.value = 6;
      filter.frequency.setValueAtTime(1200, start);
      filter.frequency.exponentialRampToValueAtTime(170, start + duration);

      const volume = audioContext.createGain();
      volume.gain.setValueAtTime(0.0001, start);
      volume.gain.exponentialRampToValueAtTime(0.28, start + 0.04);
      volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      const flutter = audioContext.createOscillator();
      flutter.type = "sine";
      flutter.frequency.value = 19;
      const flutterDepth = audioContext.createGain();
      flutterDepth.gain.value = 0.13;

      const rumble = audioContext.createOscillator();
      rumble.type = "sine";
      rumble.frequency.setValueAtTime(105, start);
      rumble.frequency.exponentialRampToValueAtTime(55, start + duration);
      const rumbleVolume = audioContext.createGain();
      rumbleVolume.gain.setValueAtTime(0.0001, start);
      rumbleVolume.gain.exponentialRampToValueAtTime(0.07, start + 0.05);
      rumbleVolume.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      flutter.connect(flutterDepth);
      flutterDepth.connect(volume.gain);
      noise.connect(filter);
      filter.connect(volume);
      volume.connect(audioContext.destination);
      rumble.connect(rumbleVolume);
      rumbleVolume.connect(audioContext.destination);

      noise.start(start);
      flutter.start(start);
      rumble.start(start);
      noise.stop(start + duration);
      flutter.stop(start + duration);
      rumble.stop(start + duration);
    } catch {
      // Si el navegador bloquea el audio, la foto sigue apareciendo.
    }
  }

  const photoLightbox = document.createElement("div");
  photoLightbox.className = "color-hunt__lightbox";
  photoLightbox.id = "photo-lightbox";
  photoLightbox.setAttribute("role", "dialog");
  photoLightbox.setAttribute("aria-modal", "true");
  photoLightbox.setAttribute("aria-label", "Foto ampliada");
  photoLightbox.hidden = true;
  photoLightbox.innerHTML = `
    <button class="color-hunt__lightbox-close" type="button" aria-label="Cerrar foto">×</button>
    <figure class="color-hunt__lightbox-figure">
      <img src="" alt="" />
    </figure>
    <p class="color-hunt__lightbox-hint">Toca una foto para seguir revolviendo</p>
  `;
  els.giftDialog.append(photoLightbox);

  function openPhotoLightbox(photo) {
    if (!photo) {
      return;
    }

    const image = photoLightbox.querySelector("img");
    image.src = albumPhotoSrc(photo);
    image.alt = "Foto ampliada de la caza de colores";
    photoLightbox.hidden = false;
    photoLightbox.querySelector("button").focus();
  }

  function closePhotoLightbox() {
    if (photoLightbox.hidden) {
      return;
    }

    photoLightbox.hidden = true;
    const firstPhoto = els.giftHtml.querySelector(".color-hunt__photo");

    if (firstPhoto) {
      firstPhoto.focus();
    }
  }

  photoLightbox.addEventListener("click", (event) => {
    if (
      event.target === photoLightbox ||
      event.target.closest(".color-hunt__lightbox-close")
    ) {
      closePhotoLightbox();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !photoLightbox.hidden) {
      event.preventDefault();
      closePhotoLightbox();
    }
  });

  els.giftHtml.addEventListener("click", (event) => {
    const photoButton = event.target.closest(".color-hunt__photo");

    if (photoButton) {
      const clicked = albumOrder[Number(photoButton.dataset.photo)];

      shuffleAlbum();
      openPhotoLightbox(clicked);
      return;
    }

    const surprisePhoto = event.target.closest("[data-lightbox='jeje']");

    if (surprisePhoto) {
      shuffleAlbum();
      openPhotoLightbox(ALBUM_SURPRISE);
      return;
    }

    const button = event.target.closest(".color-hunt__button");

    if (!button) {
      return;
    }

    const photo = document.getElementById("surprise-photo");

    if (photo && photo.hidden) {
      photo.hidden = false;
      button.setAttribute("aria-expanded", "true");
      button.textContent = "Otra vez jeje";
    }

    playFart();
  });


  els.calendar.addEventListener("click", (event) => {
    const button = event.target.closest(".door");

    if (!button || button.disabled) {
      return;
    }

    openGift(Number(button.dataset.day));
  });

  els.introContinue.addEventListener("click", markIntroRead);

  els.giftClose.addEventListener("click", closeGift);
  els.giftDone.addEventListener("click", closeGift);

  els.giftDialog.addEventListener("click", (event) => {
    if (event.target === els.giftDialog) {
      closeGift();
    }
  });

  els.giftDialog.addEventListener("cancel", (event) => {
    if (!photoLightbox.hidden) {
      event.preventDefault();
      closePhotoLightbox();
    }
  });

  els.giftDialog.addEventListener("close", () => {
    document.body.classList.remove("modal-open");
    els.giftConfetti.replaceChildren();
    photoLightbox.hidden = true;
  });

  window.addEventListener("storage", (event) => {
    if (!event.key) {
      return;
    }

    const now = new Date();

    if (event.key.startsWith("advent-opened-")) {
      state.opened = readOpened(Logic.seasonYear(now));
      state.calendarKey = "";
      tick();
      return;
    }

    if (event.key.startsWith("advent-intro-read-")) {
      state.introRead = readIntro(Logic.seasonYear(now));
      state.introVisible = null;
      tick();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      tick();
    }
  });

  els.introLetter.innerHTML = INTRO_LETTER_HTML;
  createSeaTurtles();
  createSnow();
  tick();
  window.setInterval(tick, 1000);
})();
