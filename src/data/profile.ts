export const profile = {
  name: 'Tiago Alves Mota',
  role: 'Analista de Implantação e Suporte',
  roleSub: 'Sustentação de Sistemas',
  summary:
    'Profissional dedicado à entrega de soluções de TI eficazes, com foco em construir boas relações entre todas as pessoas envolvidas no processo e no projeto. Sempre atento a novas tecnologias que tragam eficiência e confiabilidade ao cliente.',
  highlights: [
    { value: '2009', label: 'atuando em TI desde' },
    { value: 'Tasy', label: 'implantação HTML5 · Philips' },
    { value: 'MBA', label: 'Gerenciamento de Projetos de TI' },
  ],
  competencies: [
    'Gestão de equipe de TI',
    'Suporte ao usuário',
    'Atendimento ao cliente',
    'Gerenciamento de projetos de TI',
    'Gerenciamento de ferramentas de tecnologia',
  ],
  stack: [
    'Philips Tasy HTML5',
    'Spdata',
    'Integrações WSI / TIE',
    'AppServer · AppManager',
    'Tasy Agent',
    'CUPS',
    'PACS',
    'Active Directory',
    'GLPI',
    'WkRadar',
    'Ponto Século',
    'PostgreSQL',
    'PHP · MySQL',
    'Java',
    'UML',
    'Linux · Samba',
    'Moodle · Joomla',
    'Adobe Suite',
    'Scrum',
  ],
  contact: {
    email: 'tiagoalvesmota@gmail.com',
    /** Destino do formulário de contato (FormSubmit). Pode trocar o e-mail pelo código aleatório que o FormSubmit envia após a ativação. */
    formEndpoint: 'https://formsubmit.co/ajax/tiagoalvesmota@gmail.com',
    whatsapp: '5562991537430',
    whatsappLabel: '(62) 99153-7430',
    linkedin: 'https://www.linkedin.com/in/tiagoalvesmota',
    instagram: 'https://www.instagram.com/tiagoalvesmota',
    location: 'Anápolis · GO',
  },
}

export type Experience = {
  company: string
  role: string
  period: string
  intro?: string
  groups?: { title: string; items: string[] }[]
  bullets?: string[]
}

export const experiences: Experience[] = [
  {
    company: 'Unimed Anápolis',
    role: 'Analista de Implantação e Suporte · Sustentação de Sistemas',
    period: 'abr 2022 — atual',
    intro:
      'Suporte e sustentação em sistemas e participação na implantação do sistema Tasy HTML5 (Philips).',
    groups: [
      {
        title: 'Implantação Tasy',
        items: [
          'Administração de sistemas: usuários, perfis, funções, logs, jobs e monitoramento',
          'Laboratório (Pardini)',
          'Nota fiscal eletrônica',
          'Faturamento e tesouraria',
          'Painéis de atendimento',
          'Procedimentos e proc. interno',
          'Relatórios',
          'PACS',
          'Cadastros gerais · empresa, estabelecimento e centro de custo',
          'Impressoras Zebra e monocromáticas',
          'Prospecção de novos fornecedores',
        ],
      },
      {
        title: 'Infraestrutura',
        items: ['AppManager', 'Integrações (WSI e TIE)', 'CUPS', 'AppServer', 'Tasy Agent'],
      },
    ],
  },
  {
    company: 'Santa Casa de Misericórdia de Anápolis',
    role: 'Analista de Suporte · Apoio e coordenação do departamento de TI',
    period: 'abr 2016 — abr 2022',
    bullets: [
      'Gestão do sistema hospitalar Spdata: servidor, rotinas de módulos, perfis de usuários, gerador de relatórios e painéis',
      'Implantação do prontuário eletrônico e treinamento de equipes multidisciplinares',
      'Gerenciamento de servidores de impressão, aplicação, banco de dados, arquivos e gateway',
      'Domínio Active Directory e rotinas de backup',
      'Helpdesk GLPI, folha de pagamento WkRadar e ponto eletrônico Ponto Século',
      'Coleta e análise de dados e técnicas estatísticas para diagnosticar problemas de negócio',
      'Gestão da locação de impressoras e controle de insumos',
      'Desenvolvimento de páginas web institucionais',
    ],
  },
  {
    company: 'Soluti · Certificação Digital',
    role: 'Projeto de redes',
    period: 'out 2014',
    bullets: [
      'Projeto de redes para auditoria do ITI (Instituto Nacional de Tecnologia da Informação)',
      'Implantação da rede interna e da área de aprovação de certificados digitais com estações Ubuntu e servidor de arquivos Dell',
    ],
  },
  {
    company: 'UnUEaD · Universidade Estadual de Goiás',
    role: 'Análise de requisitos · Web design',
    period: '2010 — 2014',
    bullets: [
      'Levantamento, documentação, verificação e gerência de requisitos do sistema acadêmico',
      'Customização do Moodle com JAD (Joint Application Design) e identidade visual da plataforma',
      'Interfaces web para cadastro de alunos, hotsites de eventos e portal em Joomla',
      'Diagramação de material didático e design gráfico para educação a distância',
    ],
  },
  {
    company: 'Faculdade Integrada INESUL',
    role: 'Professor · Técnico em Informática',
    period: '2009 — 2010',
    bullets: [
      'Instalação e manutenção de computadores, análise e gestão de projetos I e II',
      'Astah (UML), Bizagi e Enterprise Architect; servidores Windows/Linux e redes corporativas',
      'Orientação de TCC: compartilhamento e impressão com servidor Samba',
    ],
  },
  {
    company: 'Zoeweb · Focoindoor',
    role: 'Gerente de suporte · Editor de vídeos',
    period: '2015',
    bullets: ['Gerência de suporte em servidor de streaming (Goiânia) e edição de vídeos em agência de comunicação digital (Anápolis)'],
  },
]

export const projects = [
  {
    title: 'Implantação do Tasy',
    place: 'Unimed Anápolis',
    text: 'Documentação, parametrização, cargas iniciais e go-live do sistema de gestão hospitalar da Philips.',
    tag: 'Go-live',
  },
  {
    title: 'Prontuário eletrônico',
    place: 'Santa Casa de Anápolis',
    text: 'Implantação do prontuário eletrônico hospitalar no Spdata, com treinamento das equipes assistenciais.',
    tag: 'PEP',
  },
  {
    title: '3ª Semana da Computação',
    place: 'Faculdade Anhanguera',
    text: 'Projeto e organização do evento, plataforma de inscrição da olimpíada de algoritmos e acompanhamento em PostgreSQL.',
    tag: 'Evento',
  },
  {
    title: 'Rede para auditoria do ITI',
    place: 'Soluti',
    text: 'Projeto e implantação da rede interna e da área de aprovação de certificados digitais.',
    tag: 'Infra',
  },
  {
    title: 'Olimpíada de algoritmos',
    place: 'Faculdade Anhanguera · 2010',
    text: 'Coordenação de equipe na olimpíada de algoritmos.',
    tag: 'Liderança',
  },
  {
    title: 'Bancas e minicursos',
    place: 'INESUL · 2010',
    text: 'Avaliador de bancas de TCC do curso técnico e minicurso de design gráfico (6 h).',
    tag: 'Ensino',
  },
]

export const education = [
  { title: 'MBA em Gerenciamento de Projetos de TI', place: 'Faveni' },
  { title: 'Bacharelado em Ciência da Computação', place: 'Anhanguera Educacional · Anápolis' },
  { title: 'Gestão da Qualidade em Projetos', place: 'Faveni · capacitação' },
]

export const certifications = [
  'PMFPC™ · Fundamentos de Gerenciamento de Projetos — CertiProf (2025)',
  'Scrum Foundation',
  'CapacitaCoop — Unimed',
  'Tasy — Philips (módulos específicos)',
  'Desenvolvimento Java Desktop e Web — UEG (80 h)',
  'UML · Projetos de sistemas orientados a objetos (40 h)',
  'Engenharia de requisitos (26 h)',
  'Programação PHP e MySQL · Redes · Design gráfico — AF Sistemas',
  'Lógica de programação — SENAC',
]
