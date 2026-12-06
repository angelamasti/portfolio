const siteEnglish = new URLSearchParams(location.search).get('lang') === 'en';
const englishCases = {
  "01": [
    "Nirva",
    "Nirva is a jewelry-based AI assistant that combines emotional well-being technology with the aesthetics of fine jewelry. In my website design concept, I showcased both sides of the product through interactive features, animations and 3D visualization, and designed a step-by-step product configurator for creating a personalized piece of jewelry",
    "2026 · Website design · Configurator"
  ],
  "03": [
    "PSG Academy Russia",
    "PSG Academy Russia is a youth football academy managed by the legendary French club Paris Saint-Germain. I designed a website that combines football-inspired aesthetics with engaging interactions and thoughtfully crafted UX — the project received high praise from PSG Academy’s management company in Paris",
    "2026 · Corporate website"
  ],
  "04": [
    "Skorey Zaley",
    "Skorey Zaley is a fuel card service with its own digital infrastructure for transport businesses. I designed three products within the ecosystem: a web platform with dedicated dashboards for managers and dispatchers, a mobile app for drivers, and a corporate website, addressing the specific needs of each audience",
    "2026 · Account portal · Mobile app · Website"
  ],
  "02": [
    "Delti",
    "Delti helps businesses increase their visibility in AI-generated responses. In two days, I developed a visual identity, a landing page and social media assets, combining a friendly tone with a tech-forward aesthetic",
    "2026 · Landing page · Social media"
  ],
  "06": [
    "Vash Lombard",
    "Vash Lombard is a digital product ecosystem that brings together pawnshop services and e-commerce. I designed a corporate website with over 30 pages, an online store and a customer portal, mapping out user journeys from calculating loan costs to managing pledged assets",
    "2026 · Portal · Account dashboard · Online store"
  ],
  "08": [
    "Ariant",
    "Ariant is the largest meat producer in the Urals, with its own production ecosystem. I built the website design concept around interactive storytelling, bringing the holding company’s diverse business areas together into a single visual narrative",
    "2026 · Corporate website"
  ],
  "05": [
    "Mono",
    "Mono is a website concept for a construction company, created as part of a design challenge for an international design studio. Inspired by the idea of unity behind the name, I brought the company’s three business areas together in a single interactive screen and brought the concept to life using Claude Code",
    "2026 · Design concept"
  ],
  "07": [
    "FC Baltika Fan Shop",
    "The FC Baltika Fan Shop is the football club’s official online store for merchandise and fan gear. I designed the homepage, product catalog and product detail page, combining the team’s visual identity with a seamless online shopping experience",
    "2025 · E-commerce · Account dashboard"
  ]
};

if (siteEnglish) {
  const copy = new Map(Object.entries({
    "Ангела Масти — Портфолио": "Angela Masti — Portfolio",
    "Ангела": "Angela",
    "Масти": "Masti",
    "Портфолио": "Portfolio",
    "Веб-дизайн": "Web design",
    "Загрузка портфолио": "Loading portfolio",
    "Ангела Масти": "Angela Masti",
    "Язык": "Language",
    "Английская версия появится позже": "English",
    "Меню": "Menu",
    "Добро пожаловать в моё портфолио": "Welcome to my portfolio",
    "Разделы": "Sections",
    "Проекты": "Projects",
    "Обо мне": "About",
    "Отзывы": "Testimonials",
    "Связаться": "Get in touch",
    "Смотреть резюме": "View CV",
    "Контакты": "Contact",
    "Закрыть контакты": "Close contact details",
    "С 2024 года": "Designing since 2024",
    "Создаю сайты и интерфейсы для производства, спорта, ритейла, финансов и IT, совмещая творческие идеи с юзабилити": "I design websites and interfaces for manufacturing, sports, retail, finance and tech, combining creative ideas with clear usability",
    "Версия вступления": "Intro for each audience",
    "Для всех": "Everyone",
    "Арт-директорам": "Art directors",
    "Проджект-менеджерам": "Project managers",
    "Избранные проекты": "Selected projects",
    "Ариант": "Ariant",
    "Ваш ломбард": "Vash Lombard",
    "ФК Балтика": "FC Baltika",
    "Приложение топливной карты": "Fuel card app",
    "Задизайнено мной": "Selected work",
    "Nirva — ИИ-ассистент в формате украшения, который объединяет технологии эмоционального благополучия и эстетику ювелирного украшения. В дизайн-концепции сайта я раскрыла обе стороны продукта через интерактив, анимации и 3D-визуализацию, а на странице товара предусмотрела пошаговый конфигуратор для создания индивидуального украшения": "Nirva is a jewelry-based AI assistant that combines emotional well-being technology with the aesthetics of fine jewelry. In my website design concept, I showcased both sides of the product through interactive features, animations and 3D visualization, and designed a step-by-step product configurator for creating a personalized piece of jewelry",
    "2026 · Дизайн сайта · конфигуратор": "2026 · Website design · Configurator",
    "Смотреть проект": "View project",
    "Номер проекта": "Project number",
    "Немного обо мне": "A little about me",
    "Мне нравится искать в каждом проекте то, что отличает его от других, и передавать это через дизайн. Мой любимый момент — когда сайт чем-то удивляет, и хочется задержаться на нём чуть дольше": "I like finding what makes each project different and bringing it out through design. My favourite moment is when a site surprises you and makes you want to stay a little longer",
    "Портрет Ангелы Масти на фоне красного занавеса": "Portrait of Angela Masti against a red curtain",
    "У любого бизнеса и продукта есть свой": "Every business and product",
    "характер. Для каждого из них мне": "has a character of its own.",
    "интересно найти свой уникальный способ": "I enjoy finding a distinctive way for each",
    "общаться с пользователем через сайт": "one to connect with people through a website",
    "Опыт": "Experience",
    "2+ года": "2+ years",
    "с 2024": "since 2024",
    "Индустрии": "Industries",
    "Промышленность, спорт,": "Manufacturing, sports,",
    "ритейл, финансы и IT": "retail, finance and tech",
    "Я стараюсь создавать дизайн, который": "I aim to create designs that stay with people",
    "остаётся в памяти после того, как человек": "after they close the tab, whether it's a feeling,",
    "закрывает вкладку, — как ощущение, образ": "an image or a detail they want",
    "или деталь, к которой хочется вернуться": "to come back to",
    "Экспертиза": "Expertise",
    "Стек": "Tools",
    "Что говорят о работе со мной": "What people say about working with me",
    "Выбрать отзыв": "Choose a testimonial",
    "Отзыв: Анастасия Донцова": "Testimonial by Anastasia Dontsova",
    "Отзыв: Владислав Нефёдов": "Testimonial by Vladislav Nefyodov",
    "Отзыв: Павел Печёрских": "Testimonial by Pavel Pecherskikh",
    "Мне нравится работать с Ангелой, потому что она замечает, что именно делает бизнес или продукт особенным, и предлагает креативные идеи, которые помогают передать это через дизайн сайта": "I enjoy working with Angela because she notices what makes a business or product special and comes up with creative ways to show that through the design of its website",
    "Анастасия Донцова": "Anastasia Dontsova",
    "На этом всё": "That's all, folks",
    "Ещё здесь?": "Still here?",
    "Пора пообщаться": "Let's talk",
    "Пора": "Let's",
    "пообщаться": "talk",
    "Ангела М": "Angela M",
    "[ X ] Закрыть": "[ X ] Close",
    "Скачать PDF": "Download PDF",
    "Екатеринбург": "Yekaterinburg",
    "Удалённо": "Remote",
    "Проектирую многостраничные сайты, интернет-магазины и связанные с ними сервисы — личные кабинеты, десктопные и мобильные приложения. Веду дизайн от структуры и концепции до передачи макетов и проверки реализации. Провожу брифинги и защищаю решения перед заказчиками на русском и английском.": "I design multipage websites, online stores and related products, including account portals and desktop and mobile apps. I take projects from information architecture and concept through design handoff and implementation review. I lead briefings and present design decisions to clients in Russian and English.",
    "Разделы резюме": "CV sections",
    "Опыт работы": "Work experience",
    "Навыки и образование": "Skills & education",
    "Окт–дек 2026": "Oct–Dec 2026",
    "Разработала концепцию главной страницы и страницу товара с конфигуратором. Вела презентации и переговоры с заказчиком на английском. Сайт в разработке": "I designed the homepage concept and a product page with a configurator. I presented the work and negotiated with the client in English. The site is in development.",
    "Разработала фирменный стиль, лендинг и smm-материалы для сервиса по продвижению бизнесов в нейросетях. Лендинг в разработке": "I designed the visual identity, landing page and social media assets for a service that helps businesses gain visibility in AI-generated responses. The landing page is in development.",
    "SMM-материалы.": "Social media assets.",
    "Готовила макеты для сториз, постов и кейсов в Instagram, LinkedIn, Awwwards для клиентских и студийных проектов.": "I designed stories, posts and case studies for Instagram, LinkedIn and Awwwards for client and studio projects.",
    "Фев 2025–окт 2026": "Feb 2025–Oct 2026",
    "Спроектировала более 10 сайтов и порталов": "Designed more than 10 websites and portals",
    "для промышленных компаний и спортивных клубов, среди которых": "for industrial companies and sports clubs, including",
    "ВК «Динамо-ЛО»": "Dynamo-LO Volleyball Club",
    "ФК «Балтика»": "FC Baltika",
    "ЮАИЗ": "YuAIZ",
    ". Вела дизайн от создания структуры и прототипов до согласования концепции с клиентом, подготовки адаптивов и передачи в разработку. Собирала UI-киты в Figma, проводила дизайн-ревью реализации.": ". I led the work from site structure and prototypes through client approval, responsive layouts and developer handoff. I built UI kits in Figma and reviewed the implementation.",
    "Разработала структуру, прототипы и визуальную концепцию многостраничного сайта футбольной академии. Спроектировала все страницы и адаптивы, напрямую согласовывала дизайн с клиентом.": "I developed the structure, prototypes and visual concept for the football academy’s multipage website. I designed all pages and responsive layouts and reviewed the work directly with the client.",
    "Ваш Ломбард": "Vash Lombard",
    "Спроектировала 3 из 4 продуктов в экосистеме ломбарда: корпоративный сайт на 30+ страниц, интернет-магазин и личный кабинет со сценариями менеджмента займов и имущества. В запущенный MVP вошли главная страница, калькулятор займа, интернет-магазин, базовая версия кабинета.": "I designed three of the four products in the pawnshop’s ecosystem: a 30+ page corporate site, an online store and a customer portal for managing loans and pledged assets. The MVP included the homepage, loan calculator, online store and a basic customer portal.",
    "Скорей Залей": "Skorey Zaley",
    "Ариант": "Ariant",
    "Спроектировала 3 продукта для экосистемы компании, обслуживающей топливные карты: кабинет менеджера УК и кабинет диспетчера для управления топливными картами, мобильное приложение водителя, корпоративный сайт. Проект готовится к релизу": "I designed three products for a fuel card provider: a web platform with dashboards for management company staff and dispatchers, a mobile app for drivers and a corporate site. The project is being prepared for launch.",
    "Авг 2024–фев 2025": "Aug 2024–Feb 2025",
    "Разрабатывала корпоративные сайты и лендинги, собирала сайты на Tilda.": "I designed corporate websites and landing pages and built sites in Tilda.",
    "Проводила UX-аудит на основе данных Яндекс.Метрики, находила проблемные участки страниц и предлагала изменения для роста конверсии.": "I ran UX audits using Yandex Metrica data, identified friction points and proposed changes to improve conversion.",
    "Проводила брифинги с зарубежными заказчиками и защищала дизайн-решения на английском.": "I led briefings with international clients and presented design decisions in English.",
    "Веб-дизайн и UX/UI": "Web design & UX/UI",
    "Анализ целевой аудитории": "Audience research",
    "Построение структуры сайта и пользовательских сценариев": "Information architecture and user flows",
    "Интерактивные прототипы": "Interactive prototypes",
    "Визуальные концепции": "Visual concepts",
    "Адаптивный дизайн": "Responsive design",
    "Дизайн-ревью": "Design reviews",
    "Инструменты": "Tools",
    "Ui-kit, переменные, компоненты, auto layout": "UI kits, variables, components and auto layout.",
    "Моделирование простых объектов и сцен, создание анимаций и трансформаций с помощью шейдеров и нод.": "Modelling simple objects and scenes, and creating animations and transformations with shaders and nodes.",
    "Для креативов и видео: Nano Banana, Midjourney, Kling. Для кода: Claude Code, Codex.": "For visuals and video: Nano Banana, Midjourney and Kling. For code: Claude Code and Codex.",
    "Английский": "English",
    "Свободный уровень с опытом переговоров, брифингов и презентаций.": "Fluent, with experience in negotiations, briefings and presentations.",
    "Образование": "Education",
    "УрФУ.": "Ural Federal University.",
    "Международные отношения, бакалавриат 2017–2021.": "BA in International Relations, 2017–2021.",
    "Веб-дизайн, 2024. Маркетинг, 2023.": "Web Design, 2024. Marketing, 2023.",
    "Галерея проекта": "Project gallery",
    "Галерея проекта. Используйте стрелки для перемещения.": "Project gallery. Use the arrow keys to navigate.",
    "Вернуться назад": "Go back",
    "Потяни, чтобы посмотреть": "Drag to explore",
    "Агентство": "Agency",
    "Год": "Year",
    "Ссылка": "Link",
    "Открыть сайт": "Visit website",
    "В разработке": "In development",
    "Подробнее о проекте": "About the project"
}));
  const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const value = node.textContent.trim();
    if (copy.has(value)) node.textContent = node.textContent.replace(value, () => copy.get(value));
  }

  for (const element of document.querySelectorAll('[aria-label], [title], [alt], [data-section]')) {
    for (const attribute of ['aria-label', 'title', 'alt', 'data-section']) {
      const value = element.getAttribute(attribute);
      if (copy.has(value)) element.setAttribute(attribute, copy.get(value));
    }
  }
  document.querySelector('.review-quote').lang = 'en';
  document.documentElement.lang = 'en';
  document.title = 'Angela Masti. Portfolio';
  document.querySelector('.resume-download').download = 'Angela Masti - CV.pdf';
}

for (const link of document.querySelectorAll('[data-language]')) {
  const selected = link.dataset.language === document.documentElement.lang;
  link.textContent = selected ? `[ ${link.dataset.language.toUpperCase()} ]` : link.dataset.language.toUpperCase();
  if (selected) link.setAttribute('aria-current', 'true');
  else link.removeAttribute('aria-current');
}
