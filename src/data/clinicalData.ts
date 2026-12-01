import {
  AnatomicalRegion,
  ExerciseItem,
  NdiSection,
  PathologyProtocol,
  Patient,
  PatientMaterial,
  QuickGuide,
  SocialContent,
  SpecialTest,
} from '../types';

export const ANATOMICAL_REGIONS: AnatomicalRegion[] = [
  'Coluna',
  'Ombro',
  'Cotovelo',
  'Joelho',
  'Quadril',
  'Tornozelo',
  'Mão',
  'Postural',
  'Auriculoterapia',
  'Ventosaterapia',
  'Cone Hindu',
  'Fisioterapia Respiratória',
  'Reabilitação Vestibular',
];

export const PATHOLOGY_PROTOCOLS: PathologyProtocol[] = [
  {
    id: 'lombalgia-mecanica',
    title: 'Lombalgia Mecânica',
    region: 'Coluna',
    subtitle: 'Dor lombar inespecífica de origem mecânica ou miofascial',
    cid10: 'M54.5',
    phases: {
      'Fase Aguda': {
        label: 'Fase Aguda',
        timeframe: '0 a 14 dias',
        objectives: [
          'Reduzir dor aguda e espasmo muscular protetor',
          'Orientar modificação de cargas sem repouso absoluto no leito',
          'Restaurar mobilidade lombopélvica suave dentro da tolerância',
        ],
        analgesiaAndResources: [
          'Termoterapia superficial (calor úmido 15–20 min) para relaxamento miofascial',
          'TENS convencional (80–100 Hz, 100–200 µs) por 20–30 minutos',
          'Terapia manual suave: liberação miofascial paravertebral e quadrado lombar',
        ],
        kinesiotherapy: [
          'Basculação pélvica em decúbito dorsal (2x10 repetições)',
          'Mobilização em flexão/extensão suave (Cat-Cow amplitude confortável)',
          'Caminhada fracionada em terreno plano (10–15 min, 2x ao dia)',
        ],
        precautions: [
          'Evitar flexão lombar repetida com carga axial no período matinal',
          'Monitorar sinais de bandeira vermelha (déficit motor, anestesia em sela)',
        ],
        progressionCriteria: [
          'Redução da EVA em pelo menos 2 pontos',
          'Capacidade de manter posição sentada por 30 minutos sem irradiação',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Subaguda',
        timeframe: '2 a 6 semanas',
        objectives: [
          'Melhorar controle motor lombopélvico e ativação profunda do core',
          'Restaurar amplitude completa de flexão, extensão e rotação lombar',
          'Reintroduzir atividades de vida diária sem medo do movimento',
        ],
        analgesiaAndResources: [
          'Mobilização articular póstero-anterior (PA) graus II–III conforme rigidez',
          'Liberação de glúteo médio, piriforme e flexores de quadril',
        ],
        kinesiotherapy: [
          'Dead Bug progressivo com controle respiratório (3x8 por lado)',
          'Bird-Dog com manutenção da coluna neutra (3x8 por lado)',
          'Ponte glútea bipodal evoluindo para unipodal (3x12)',
          'Mobilidade torácica em livro aberto (2x10 por lado)',
        ],
        precautions: [
          'Controlar fadiga muscular para evitar compensação em hiperextensão lombar',
        ],
        progressionCriteria: [
          'EVA ≤ 3/10 durante exercícios ativos',
          'Bom controle lombopélvico no teste de elevação de perna estendida ativa',
        ],
      },
      'Fase Funcional': {
        label: 'Fase Funcional',
        timeframe: '6+ semanas',
        objectives: [
          'Aumentar resistência muscular de tronco, quadril e cadeia posterior',
          'Treinar padrões funcionais de levantamento de carga (hip hinge)',
          'Prevenir recidivas com programa autônomo de manutenção',
        ],
        analgesiaAndResources: [
          'Recursos analgésicos apenas sob demanda; foco prioritário em exercício ativo',
        ],
        kinesiotherapy: [
          'Levantamento terra romeno (RDL) com carga progressiva (3x10)',
          'Prancha frontal e lateral (3x30–45s)',
          'Agachamento goblet e passada controlada (3x10)',
          'Farmer Walk unilateral para estabilidade anti-inclinação (3x20m)',
        ],
        precautions: [
          'Progredir volume ou carga em no máximo 10–15% por semana',
        ],
        progressionCriteria: [
          'Retorno integral às tarefas laborais e esportivas sem dor limitante',
        ],
      },
    },
  },
  {
    id: 'hernia-discal-lombar',
    title: 'Hérnia Discal Lombar',
    region: 'Coluna',
    subtitle: 'Protrusão ou extrusão discal com ou sem radiculopatia ciática',
    cid10: 'M51.1',
    phases: {
      'Fase Aguda': {
        label: 'Fase Aguda',
        timeframe: '0 a 3 semanas',
        objectives: [
          'Promover centralização dos sintomas radiculares',
          'Reduzir sensibilização neural e dor irradiada em membro inferior',
          'Identificar preferência direcional (frequentemente extensão)',
        ],
        analgesiaAndResources: [
          'Exercícios de preferência direcional (McKenzie — extensão em prono progressiva)',
          'Tração manual lombar suave intermitente',
          'TENS burst ou convencional em trajeto paravertebral/radicular',
        ],
        kinesiotherapy: [
          'Extensão passiva em decúbito ventral (esfinge) 5x30s se centralizar dor',
          'Deslizamento neural do nervo ciático (sliders suaves, sem tensionamento extremo)',
          'Ativação isométrica de transverso abdominal em decúbito dorsal',
        ],
        precautions: [
          'Evitar flexão lombar sustentada, torção combinada e tosse/espirro sem apoio',
          'Encaminhamento médico imediato em caso de perda de força progressiva ou síndrome da cauda equina',
        ],
        progressionCriteria: [
          'Centralização da dor para a região lombar',
          'Melhora do teste de Lasègue em ≥ 15°',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Subaguda',
        timeframe: '3 a 8 semanas',
        objectives: [
          'Estabilização segmentar lombo-pélvica sob carga baixa',
          'Reintrodução gradual de flexão lombar sem sintomas periféricos',
          'Fortalecimento de glúteos e estabilizadores de quadril',
        ],
        analgesiaAndResources: [
          'Mobilização neural progressiva conforme tolerância',
          'Mobilidade de quadril para reduzir sobrecarga compensatória lombar',
        ],
        kinesiotherapy: [
          'Bird-Dog e Dead Bug com coluna neutra (3x8)',
          'Ponte glútea com faixa elástica (3x12)',
          'Curl-up modificado de McGill (3x8 com 6s de sustentação)',
        ],
        precautions: [
          'Interromper exercício se ocorrer periferalização dos sintomas para perna/pé',
        ],
        progressionCriteria: [
          'Ausência de dor irradiada nas últimas 72 horas',
          'Tolerância a 45 min de caminhada contínua',
        ],
      },
      'Fase Funcional': {
        label: 'Fase Funcional',
        timeframe: '8+ semanas',
        objectives: [
          'Recondicionamento global de força e resistência axial',
          'Retorno seguro ao trabalho físico e práticas esportivas',
        ],
        analgesiaAndResources: [
          'Educação continuada em gerenciamento de carga e pausas ativas',
        ],
        kinesiotherapy: [
          'Hip hinge com bastão evoluindo para kettlebell leve (3x10)',
          'Pallof Press em pé (3x12 por lado)',
          'Step-up lateral e agachamento com controle de tronco (3x10)',
        ],
        precautions: [
          'Manter progressão gradual de impacto e cargas axiais elevadas',
        ],
        progressionCriteria: [
          'Teste funcional simétrico e autonomia completa no autocuidado',
        ],
      },
    },
  },
  {
    id: 'estenose-canal-lombar',
    title: 'Estenose do Canal Lombar',
    region: 'Coluna',
    subtitle: 'Estreitamento do canal vertebral com claudicação neurogênica',
    cid10: 'M48.0',
    phases: {
      'Fase Aguda': {
        label: 'Fase Aguda',
        timeframe: '0 a 3 semanas',
        objectives: [
          'Aliviar sintomas de claudicação neurogênica em ortostatismo e marcha',
          'Utilizar posições de descarga em flexão lombar controlada',
        ],
        analgesiaAndResources: [
          'Exercícios de flexão de Williams e posição de descarga lombar',
          'Calor local e terapia manual descompressiva em flexão',
        ],
        kinesiotherapy: [
          'Abraçar joelhos ao peito em decúbito dorsal (3x30s)',
          'Bicicleta ergométrica com tronco levemente inclinado à frente (10–15 min)',
          'Inclinação pélvica posterior ativa (3x12)',
        ],
        precautions: [
          'Evitar extensão lombar sustentada que agrava parestesia ou peso nos membros inferiores',
        ],
        progressionCriteria: [
          'Aumento da distância tolerada na marcha sem necessidade de sentar',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Subaguda',
        timeframe: '3 a 8 semanas',
        objectives: [
          'Fortalecer abdômen, glúteos e quadríceps para sustentar postura ereta',
          'Melhorar mobilidade de flexores de quadril para reduzir hiperlordose compensatória',
        ],
        analgesiaAndResources: [
          'Alongamento de iliopsoas e reto femoral sem hiperextensão lombar',
        ],
        kinesiotherapy: [
          'Marcha intervalada em esteira com leve inclinação (4–6%)',
          'Dead Bug adaptado com lombar apoiada (3x10)',
          'Sentar e levantar da cadeira controlado (3x12)',
        ],
        precautions: [
          'Respeitar pausas curtas sentadas sempre que sintomas atingirem EVA > 4',
        ],
        progressionCriteria: [
          'Marcha contínua ≥ 15 minutos com sintomas controlados',
        ],
      },
      'Fase Funcional': {
        label: 'Fase Funcional',
        timeframe: '8+ semanas',
        objectives: [
          'Otimizar capacidade aeróbia, equilíbrio e independência funcional',
        ],
        analgesiaAndResources: [
          'Programa domiciliar de manutenção 3x por semana',
        ],
        kinesiotherapy: [
          'Treino de marcha comunitária progressiva',
          'Fortalecimento de membros inferiores em cadeia fechada (3x12)',
          'Treino de equilíbrio unipodal com apoio progressivamente reduzido',
        ],
        precautions: [
          'Reavaliar periodicamente sensibilidade distal e força de dorsiflexores',
        ],
        progressionCriteria: [
          'Melhora clinicamente relevante no índice de incapacidade funcional',
        ],
      },
    },
  },
  {
    id: 'cervicalgia-mecanica',
    title: 'Cervicalgia Mecânica',
    region: 'Coluna',
    subtitle: 'Dor cervical associada a sobrecarga postural e disfunção escapular',
    cid10: 'M54.2',
    phases: {
      'Fase Aguda': {
        label: 'Fase Aguda',
        timeframe: '0 a 10 dias',
        objectives: [
          'Modular dor cervical e cefaleia cervicogênica',
          'Reduzir tensão em trapézio superior, elevador da escápula e suboccipitais',
        ],
        analgesiaAndResources: [
          'Liberação miofascial suboccipital e de trapézio superior',
          'Tração cervical manual suave',
          'Termoterapia local (15 min) ou TENS cervical de baixa intensidade',
        ],
        kinesiotherapy: [
          'Retração cervical suave (Chin Tuck) em decúbito dorsal (3x10)',
          'Mobilidade ativa livre em rotação e inclinação sem dor aguda',
          'Respiração diafragmática para reduzir recrutamento de escalenos',
        ],
        precautions: [
          'Evitar manipulações bruscas sem triagem vascular e ligamentar prévia',
        ],
        progressionCriteria: [
          'Melhora de ≥ 20% na amplitude de rotação cervical',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Subaguda',
        timeframe: '2 a 6 semanas',
        objectives: [
          'Fortalecer flexores cervicais profundos e estabilizadores escapulares',
          'Restaurar mobilidade da coluna torácica alta',
        ],
        analgesiaAndResources: [
          'Mobilização torácica póstero-anterior e em extensão sobre rolo',
        ],
        kinesiotherapy: [
          'Flexão craniocervical com controle motor (3x10, 5s isometria)',
          'Remada baixa com elástico enfatizando trapézio inferior/médio (3x12)',
          'Wall Slides com ativação de serrátil anterior (3x10)',
        ],
        precautions: [
          'Corrigir ergonomia de tela na altura dos olhos e pausas a cada 50 minutos',
        ],
        progressionCriteria: [
          'Redução do escore NDI em pelo menos 5 pontos (10%)',
        ],
      },
      'Fase Funcional': {
        label: 'Fase Funcional',
        timeframe: '6+ semanas',
        objectives: [
          'Resistência muscular cervical e escapular para jornadas de trabalho e esporte',
        ],
        analgesiaAndResources: [
          'Autogerenciamento com pausas ativas e mobilidade torácica diária',
        ],
        kinesiotherapy: [
          'Isometria multidirecional cervical com resistência manual/elástica (3x8)',
          'Y-T-W em prono ou inclinado (3x10 cada)',
          'Carregamento unilateral controlado (3x20m)',
        ],
        precautions: [
          'Manter progressão gradual em exercícios acima da cabeça',
        ],
        progressionCriteria: [
          'NDI ≤ 10% e retorno pleno às atividades sem recidiva',
        ],
      },
    },
  },
  {
    id: 'sindrome-impacto-ombro',
    title: 'Síndrome do Impacto do Ombro',
    region: 'Ombro',
    subtitle: 'Dor subacromial durante elevação e atividades acima da cabeça',
    cid10: 'M75.4',
    phases: {
      'Fase Aguda': {
        label: 'Fase Aguda',
        timeframe: '0 a 2 semanas',
        objectives: [
          'Reduzir irritabilidade do espaço subacromial e dor noturna',
          'Manter amplitude passiva e ativo-assistida abaixo de 90°',
        ],
        analgesiaAndResources: [
          'Crioterapia 15 min após esforços ou se dor inflamatória',
          'Mobilização glenoumeral inferior e posterior graus I–II',
          'Liberação de peitoral menor e cápsula posterior',
        ],
        kinesiotherapy: [
          'Exercícios pendulares de Codman (2 min, 2x/dia)',
          'Isometria submáxima de rotadores externos e abdutores em neutro (4x15s)',
          'Deslizamento escapular em retração e depressão (3x12)',
        ],
        precautions: [
          'Evitar elevação repetitiva acima de 90° com rotação interna (arco doloroso)',
        ],
        progressionCriteria: [
          'Ausência de dor noturna e EVA ≤ 3 em repouso',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Subaguda',
        timeframe: '2 a 6 semanas',
        objectives: [
          'Restaurar ritmo escapuloumeral e centragem da cabeça umeral',
          'Iniciar fortalecimento isotônico do manguito rotador e serrátil anterior',
        ],
        analgesiaAndResources: [
          'Alongamento de cápsula posterior (Sleeper Stretch adaptado ou Cross-Body)',
          'Mobilidade torácica em extensão',
        ],
        kinesiotherapy: [
          'Rotação externa com elástico a 0° de abdução com toalha sob axila (3x12)',
          'Wall Slide com faixa elástica em punhos (3x10)',
          'Serrátil Punch em decúbito dorsal ou em pé com elástico (3x15)',
          'Elevação no plano da escápula (Scaption) com carga leve (3x12)',
        ],
        precautions: [
          'Evitar elevação compensatória do trapézio superior durante os exercícios',
        ],
        progressionCriteria: [
          'ADM ativa de elevação ≥ 150° sem arco doloroso intenso',
        ],
      },
      'Fase Funcional': {
        label: 'Fase Funcional',
        timeframe: '6 a 12 semanas',
        objectives: [
          'Fortalecimento do manguito em ângulos elevados (90°/90°)',
          'Estabilidade dinâmica e retorno ao esporte ou trabalho overhead',
        ],
        analgesiaAndResources: [
          'Aquecimento ativo específico de manguito antes de treinos',
        ],
        kinesiotherapy: [
          'Rotação externa em 90° de abdução com elástico (3x12)',
          'Remada alta escapular e Face Pull controlado (3x12)',
          'Estabilização rítmica em cadeia fechada na parede ou bola (3x30s)',
        ],
        precautions: [
          'Progredir volume de arremesso ou carga overhead de forma escalonada',
        ],
        progressionCriteria: [
          'Força de rotadores externos ≥ 90% do membro contralateral sem dor',
        ],
      },
    },
  },
  {
    id: 'tendinopatia-manguito',
    title: 'Tendinopatia do Manguito Rotador',
    region: 'Ombro',
    subtitle: 'Sobrecarga tendínea de supraespinhal e/ou infraespinhal',
    cid10: 'M75.1',
    phases: {
      'Fase Aguda': {
        label: 'Fase Aguda',
        timeframe: '0 a 2 semanas',
        objectives: [
          'Reduzir carga compressiva e dor reativa do tendão',
          'Promover analgesia via contrações isométricas sustentadas',
        ],
        analgesiaAndResources: [
          'Gestão de carga (reduzir movimentos overhead repetitivos)',
          'Mobilidade torácica e liberação miofascial periescapular',
        ],
        kinesiotherapy: [
          'Isometria de rotação externa a 30–40% da força máxima (5x30–45s)',
          'Isometria de abdução no plano escapular em 30° (4x30s)',
          'Retração escapular controlada sem dor (3x12)',
        ],
        precautions: [
          'Respeitar dor aceitável ≤ 3/10 durante exercício que cede em até 24h',
        ],
        progressionCriteria: [
          'Dor matinal reduzida e tolerância plena às isometrias',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Subaguda',
        timeframe: '2 a 8 semanas',
        objectives: [
          'Estimular remodelamento tendíneo através de carga lenta e progressiva (HSR)',
        ],
        analgesiaAndResources: [
          'Monitoramento da resposta em 24 horas pós-sessão',
        ],
        kinesiotherapy: [
          'Rotação externa em decúbito lateral com haltere (3s concêntrico / 3s excêntrico, 3x10)',
          'Abdução no plano da escápula com ritmo lento (3x10)',
          'Prancha inclinada com toque alternado no ombro (3x12)',
        ],
        precautions: [
          'Não pular para exercícios pliométricos antes de consolidar força lenta',
        ],
        progressionCriteria: [
          'Testes resistidos de Jobe e rotação externa indolores ou com desconforto mínimo',
        ],
      },
      'Fase Funcional': {
        label: 'Fase Funcional',
        timeframe: '8+ semanas',
        objectives: [
          'Restaurar potência, controle excêntrico e tolerância à demanda esportiva',
        ],
        analgesiaAndResources: [
          'Manutenção de fortalecimento escapular 2x/semana',
        ],
        kinesiotherapy: [
          'Desaceleração excêntrica de rotação interna com elástico (3x12)',
          'Desenvolvimento controlado no plano escapular (3x10)',
          'Rebote controlado com bola leve na parede (3x20s)',
        ],
        precautions: [
          'Controlar picos súbitos de volume semanal de treino',
        ],
        progressionCriteria: [
          'Retorno completo às atividades esportivas e ocupacionais',
        ],
      },
    },
  },
  {
    id: 'capsulite-adesiva',
    title: 'Capsulite Adesiva',
    region: 'Ombro',
    subtitle: 'Restrição global de ADM ativa e passiva (ombro congelado)',
    cid10: 'M75.0',
    phases: {
      'Fase Aguda': {
        label: 'Fase Dolorosa (Congelamento)',
        timeframe: 'Meses 1 a 3',
        objectives: [
          'Priorizar alívio da dor e qualidade do sono',
          'Evitar alongamentos agressivos que intensificam a sinovite capsular',
        ],
        analgesiaAndResources: [
          'Calor úmido pré-exercício (15–20 min)',
          'TENS analgésico e mobilização grau I–II indolor',
        ],
        kinesiotherapy: [
          'Pendulares de Codman suaves (2–3 min, 3x/dia)',
          'Elevação ativo-assistida com bastão em decúbito dorsal até início da dor (3x10)',
          'Rotação externa suave com bastão no limite tolerável (3x10)',
        ],
        precautions: [
          'Nunca forçar ganho de ADM além da barreira dolorosa aguda',
        ],
        progressionCriteria: [
          'Estabilização da dor em repouso e redução da irritabilidade noturna',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Congelada (Rigidez)',
        timeframe: 'Meses 3 a 9',
        objectives: [
          'Ganho progressivo de extensibilidade capsular (inferior, anterior e posterior)',
          'Preservar força escapulotorácica e do manguito rotador',
        ],
        analgesiaAndResources: [
          'Mobilização articular graus III–IV (deslizamento inferior e posterior)',
          'Termoterapia profunda ou calor local antes dos alongamentos sustentados',
        ],
        kinesiotherapy: [
          'Alongamento em flexão na mesa ou parede sustentado 30–45s (4x)',
          'Rotação externa na porta com controle escapular (4x30s)',
          'Polia de teto assistida para flexão e abdução (3x15)',
        ],
        precautions: [
          'Manter frequência diária domiciliar de alongamentos de baixa carga e longa duração',
        ],
        progressionCriteria: [
          'Ganho consistente de rotação externa ≥ 35° e flexão ≥ 130°',
        ],
      },
      'Fase Funcional': {
        label: 'Fase de Descongelamento',
        timeframe: 'Meses 9+',
        objectives: [
          'Recuperar amplitude terminal funcional e força global do membro superior',
        ],
        analgesiaAndResources: [
          'Mobilização final de arco combinada com movimento ativo (MWM)',
        ],
        kinesiotherapy: [
          'Fortalecimento completo de manguito com elástico e halteres (3x12)',
          'Treino funcional de alcance posterior e acima da cabeça (3x10)',
        ],
        precautions: [
          'Acompanhar simetria escapular durante elevação total',
        ],
        progressionCriteria: [
          'ADM funcional simétrica para vestuário, higiene e trabalho',
        ],
      },
    },
  },
  {
    id: 'epicondilite-lateral',
    title: 'Epicondilite Lateral',
    region: 'Cotovelo',
    subtitle: 'Tendinopatia dos extensores do punho (cotovelo de tenista)',
    cid10: 'M77.1',
    phases: {
      'Fase Aguda': {
        label: 'Fase Aguda',
        timeframe: '0 a 2 semanas',
        objectives: [
          'Reduzir dor à preensão e irritabilidade na inserção do ERCC',
          'Orientar adaptação ergonômica de teclado, mouse e cargas',
        ],
        analgesiaAndResources: [
          'Mobilização com movimento (MWM de Mulligan — glide lateral de cotovelo)',
          'Liberação miofascial do ventre dos extensores do antebraço',
          'Órtese de contraforça temporária durante tarefas inevitáveis de preensão',
        ],
        kinesiotherapy: [
          'Isometria de extensão de punho em posição neutra (5x30–45s a 40% esforço)',
          'Mobilidade neural radial suave se houver componente neurogênico',
        ],
        precautions: [
          'Evitar preensão forte com cotovelo em extensão completa e pronação',
        ],
        progressionCriteria: [
          'Redução da dor à preensão indolor em ≥ 30%',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Subaguda',
        timeframe: '2 a 8 semanas',
        objectives: [
          'Promover adaptação tendínea com treino excêntrico e isotônico lento',
          'Fortalecer cintura escapular para reduzir sobrecarga distal',
        ],
        analgesiaAndResources: [
          'Alongamento leve de extensores pós-treino sem dor aguda',
        ],
        kinesiotherapy: [
          'Excêntrico de extensores de punho com haltere (3x15, descida em 4s)',
          'Tyler Twist com barra flexível (3x15)',
          'Pronossupinação controlada com martelo/bastão (3x12)',
          'Fortalecimento de trapézio inferior e manguito rotador',
        ],
        precautions: [
          'Manter desconforto durante exercício ≤ 3/10 sem piora no dia seguinte',
        ],
        progressionCriteria: [
          'Teste de Cozen e preensão funcional praticamente indolores',
        ],
      },
      'Fase Funcional': {
        label: 'Fase Funcional',
        timeframe: '8+ semanas',
        objectives: [
          'Retorno à preensão de alta carga, ferramentas e esportes de raquete',
        ],
        analgesiaAndResources: [
          'Manutenção de treino de antebraço 2x/semana',
        ],
        kinesiotherapy: [
          'Preensão progressiva (Farmer Carry leve a moderado)',
          'Exercícios integrados de punho, cotovelo e ombro com elásticos',
        ],
        precautions: [
          'Revisar empunhadura de raquete ou ergonomia laboral',
        ],
        progressionCriteria: [
          'Força de preensão simétrica (≥ 90%) sem sintomas',
        ],
      },
    },
  },
  {
    id: 'sindrome-patelofemoral',
    title: 'Síndrome Patelofemoral',
    region: 'Joelho',
    subtitle: 'Dor anterior no joelho ao agachar, correr ou subir/descer escadas',
    cid10: 'M22.2',
    phases: {
      'Fase Aguda': {
        label: 'Fase Aguda',
        timeframe: '0 a 2 semanas',
        objectives: [
          'Reduzir estresse compressivo na articulação patelofemoral',
          'Ativar quadríceps e glúteo médio sem provocar dor anterior',
        ],
        analgesiaAndResources: [
          'Bandagem patelar (taping de McConnell) para alívio imediato em tarefas dolorosas',
          'Crioterapia 15 min se houver dor pós-atividade',
          'Mobilização patelar suave e liberação de retináculo lateral/trato iliotibial',
        ],
        kinesiotherapy: [
          'Isometria de quadríceps em extensão (4x30s)',
          'Elevação da perna reta (SLR) em 4 planos (3x12)',
          'Clam Shell com foco em glúteo médio (3x15)',
        ],
        precautions: [
          'Evitar agachamentos profundos e escadas repetitivas enquanto EVA > 4',
        ],
        progressionCriteria: [
          'EVA ≤ 3 ao caminhar e descer pequenos degraus',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Subaguda',
        timeframe: '2 a 6 semanas',
        objectives: [
          'Fortalecer quadríceps e abdutores/rotadores externos de quadril',
          'Corrigir valgo dinâmico em tarefas unipodais',
        ],
        analgesiaAndResources: [
          'Biofeedback visual no espelho durante controle de alinhamento do joelho',
        ],
        kinesiotherapy: [
          'Mini-agachamento (0° a 45°) com faixa elástica nos joelhos (3x12)',
          'Step-down anterior controlado em degrau baixo (3x10)',
          'Cadeira extensora em arco protegido (90° a 45°) (3x12)',
          'Caminhada lateral com mini-band (3x15 passos por lado)',
        ],
        precautions: [
          'Priorizar qualidade do alinhamento patela-segundo dedo do pé',
        ],
        progressionCriteria: [
          'Step-down em degrau de 15 cm sem valgo dinâmico e EVA ≤ 2',
        ],
      },
      'Fase Funcional': {
        label: 'Fase Funcional',
        timeframe: '6+ semanas',
        objectives: [
          'Tolerância a carga completa em agachamento, escadas e corrida',
        ],
        analgesiaAndResources: [
          'Reeducação de cadência na corrida (+5–7% cadência se corredor)',
        ],
        kinesiotherapy: [
          'Agachamento búlgaro controlado (3x10)',
          'Agachamento unipodal parcial (3x8)',
          'Saltos bilaterais evoluindo para aterrissagem unipodal controlada',
        ],
        precautions: [
          'Progredir quilometragem de corrida em no máximo 10% por semana',
        ],
        progressionCriteria: [
          'Retorno completo ao esporte e escadas sem dor anterior',
        ],
      },
    },
  },
  {
    id: 'lesao-lca',
    title: 'Lesão de LCA (Pós-Operatório)',
    region: 'Joelho',
    subtitle: 'Reabilitação estruturada pós-reconstrução do ligamento cruzado anterior',
    cid10: 'S83.5',
    phases: {
      'Fase Aguda': {
        label: 'Fase 1 (0–4 semanas)',
        timeframe: '0 a 4 semanas',
        objectives: [
          'Controlar edema e dor pós-operatória',
          'Alcançar 0° de extensão completa precocemente (prioridade máxima)',
          'Reativar contração voluntária do quadríceps (Vastus Medialis)',
        ],
        analgesiaAndResources: [
          'Crioterapia + elevação + compressão elástica (protocolo PEACE & LOVE)',
          'Eletroestimulação neuromuscular (NMES/FES) em quadríceps',
          'Mobilização patelar em todos os sentidos para prevenir artrofibrose',
        ],
        kinesiotherapy: [
          'Bomba de tornozelo e extensão passiva com calcanhar apoiado (5x5 min/dia)',
          'Isometria de quadríceps sobre toalha + SLR sem lag extensor (3x15)',
          'Deslizamento de calcanhar assistido visando 90–110° de flexão',
          'Treino de marcha com muletas conforme liberação cirúrgica',
        ],
        precautions: [
          'Evitar hiperextensão forçada e rotação tibial com pé fixo no solo',
          'Verificar sinais de infecção ou TVP em cada atendimento',
        ],
        progressionCriteria: [
          'Extensão passiva simétrica (0°), flexão ≥ 110°, SLR sem atraso extensor',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase 2 (5–12 semanas)',
        timeframe: '5 a 12 semanas',
        objectives: [
          'Normalizar marcha sem muletas e sem claudicação',
          'Recuperar ADM completa e iniciar fortalecimento progressivo em cadeia fechada',
        ],
        analgesiaAndResources: [
          'Bicicleta estacionária sem resistência elevada para lubrificação articular',
        ],
        kinesiotherapy: [
          'Leg press bilateral evoluindo para unilateral (0–70°) (3x12)',
          'Mini-agachamento, ponte glútea e flexão de joelho para isquiotibiais (3x12)',
          'Equilíbrio unipodal em superfície firme evoluindo para instável (3x30s)',
          'Step-up frontal e lateral controlado (3x10)',
        ],
        precautions: [
          'Monitorar derrame articular após aumento de carga (teste do rechaço)',
        ],
        progressionCriteria: [
          'Marcha normal, ADM completa, ausência de edema pós-treino',
        ],
      },
      'Fase Funcional': {
        label: 'Retorno Funcional (4–9+ meses)',
        timeframe: '16 a 36+ semanas',
        objectives: [
          'Simetria de força ≥ 90% (LSI) em quadríceps e isquiotibiais',
          'Introduzir corrida linear, pliometria e mudanças de direção',
        ],
        analgesiaAndResources: [
          'Testes objetivos: Hop Tests (Single, Triple, Crossover) e dinamometria',
        ],
        kinesiotherapy: [
          'Fortalecimento unilateral pesado (búlgaro, RDL unilateral, nórdico)',
          'Pliometria progressiva: saltos bilaterais → unipodais com controle de valgo',
          'Agilidade e corte reativo específico do esporte',
        ],
        precautions: [
          'Retorno ao esporte pivô apenas após ≥ 9 meses e critérios funcionais atingidos',
        ],
        progressionCriteria: [
          'LSI ≥ 90% em força e Hop Tests + prontidão psicológica (ACL-RSI)',
        ],
      },
    },
  },
  {
    id: 'lesao-meniscal',
    title: 'Lesão Meniscal',
    region: 'Joelho',
    subtitle: 'Manejo conservador ou pós-artroscopia de menisco medial/lateral',
    cid10: 'M23.2',
    phases: {
      'Fase Aguda': {
        label: 'Fase Aguda',
        timeframe: '0 a 3 semanas',
        objectives: [
          'Controlar derrame articular e dor na interlinha articular',
          'Restaurar extensão completa e marcha simétrica',
        ],
        analgesiaAndResources: [
          'Crioterapia 15–20 min e compressão leve',
          'NMES em quadríceps se houver inibição artrogênica',
        ],
        kinesiotherapy: [
          'Isometria de quadríceps e isquiotibiais em ângulos indolores (3x15)',
          'Mobilidade ativo-assistida de flexão até 90° sem dor aguda',
          'Elevação da perna reta (3x12)',
        ],
        precautions: [
          'Evitar agachamento profundo (>90°) e rotação do joelho sob descarga de peso',
        ],
        progressionCriteria: [
          'Edema mínimo, extensão completa e marcha indolor',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Subaguda',
        timeframe: '3 a 8 semanas',
        objectives: [
          'Fortalecer cadeia cinética inferior e controle proprioceptivo',
        ],
        analgesiaAndResources: [
          'Bicicleta ergométrica com banco ajustado para evitar flexão excessiva',
        ],
        kinesiotherapy: [
          'Agachamento parcial (0–60°) e Leg Press controlado (3x12)',
          'Fortalecimento de glúteo médio e máximo (3x15)',
          'Treino proprioceptivo unipodal em solo firme (3x30s)',
        ],
        precautions: [
          'Respeitar restrições específicas se houver sutura meniscal (carga/flexão)',
        ],
        progressionCriteria: [
          'ADM indolor e boa estabilidade em apoio unipodal',
        ],
      },
      'Fase Funcional': {
        label: 'Fase Funcional',
        timeframe: '8+ semanas',
        objectives: [
          'Retorno progressivo a impacto, corrida e gestos esportivos',
        ],
        analgesiaAndResources: [
          'Avaliação funcional de saltos e controle de aterrissagem',
        ],
        kinesiotherapy: [
          'Afundo, step-down e fortalecimento excêntrico de membros inferiores',
          'Trote progressivo em linha reta evoluindo para mudanças de direção',
        ],
        precautions: [
          'Monitorar travamentos mecânicos ou derrame recorrente',
        ],
        progressionCriteria: [
          'Simetria funcional ≥ 90% e ausência de dor na interlinha articular',
        ],
      },
    },
  },
  {
    id: 'tendinopatia-patelar',
    title: 'Tendinopatia Patelar',
    region: 'Joelho',
    subtitle: 'Dor localizada no polo inferior da patela (joelho do saltador)',
    cid10: 'M76.5',
    phases: {
      'Fase Aguda': {
        label: 'Fase Isométrica / Analgésica',
        timeframe: '0 a 2 semanas',
        objectives: [
          'Analgesia tendínea imediata e modulação da carga esportiva (saltos)',
        ],
        analgesiaAndResources: [
          'Redução temporária de atividades de alto armazenamento de energia (saltos/sprints)',
        ],
        kinesiotherapy: [
          'Isometria de quadríceps a 60° na cadeira extensora ou Spanish Squat (5x45s, 70% esforço, 2 min descanso)',
        ],
        precautions: [
          'Evitar alongamentos agressivos e massagem friccional profunda no tendão irritado',
        ],
        progressionCriteria: [
          'Dor no teste de agachamento em prancha inclinada (Decline Squat) ≤ 3/10',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Isotônica Pesada (HSR)',
        timeframe: '2 a 8 semanas',
        objectives: [
          'Aumentar rigidez e capacidade de carga do tendão patelar',
        ],
        analgesiaAndResources: [
          'Controle de resposta dolorosa em 24h (teste matinal de agachamento)',
        ],
        kinesiotherapy: [
          'Agachamento lento pesado (3s descida / 3s subida, 4x8–10)',
          'Leg Press unilateral lento e controlado (3x10)',
          'Agachamento em prancha inclinada 25° com carga progressiva (3x12)',
        ],
        precautions: [
          'Realizar sessões pesadas em dias alternados (48h de recuperação tendínea)',
        ],
        progressionCriteria: [
          'Força de quadríceps restaurada e dor ≤ 2/10 após cargas pesadas',
        ],
      },
      'Fase Funcional': {
        label: 'Armazenamento de Energia / Esporte',
        timeframe: '8+ semanas',
        objectives: [
          'Reintroduzir ciclo alongamento-encurtamento e saltos esportivos',
        ],
        analgesiaAndResources: [
          'Manutenção de carga HSR 1–2x/semana durante a temporada',
        ],
        kinesiotherapy: [
          'Saltos no lugar, salto em caixa com aterrissagem suave (3x8)',
          'Saltos horizontais e aceleração/desaceleração progressiva',
        ],
        precautions: [
          'Intercalar dias de alta carga elástica com dias leves',
        ],
        progressionCriteria: [
          'Pontuação VISA-P ≥ 80 e retorno pleno aos saltos sem rigidez matinal',
        ],
      },
    },
  },
  {
    id: 'impacto-femoroacetabular',
    title: 'Impacto Femoroacetabular (IFA)',
    region: 'Quadril',
    subtitle: 'Dor inguinal anterior à flexão profunda e rotação interna do quadril',
    cid10: 'M25.55',
    phases: {
      'Fase Aguda': {
        label: 'Fase Aguda',
        timeframe: '0 a 3 semanas',
        objectives: [
          'Reduzir pinçamento anterior e irritação labral',
          'Evitar posições extremas de flexão (>90°) com rotação interna e adução',
        ],
        analgesiaAndResources: [
          'Mobilização articular com tração inferior/lateral com cinto (Mulligan)',
          'Liberação miofascial de tensor da fáscia lata, reto femoral e adutores',
        ],
        kinesiotherapy: [
          'Ativação isométrica de glúteo médio e máximo sem dor inguinal',
          'Clam Shell em amplitude livre de pinçamento (3x15)',
          'Ponte glútea bipodal com controle pélvico (3x12)',
        ],
        precautions: [
          'Evitar alongamentos forçados puxando o joelho ao peito em rotação interna',
        ],
        progressionCriteria: [
          'Redução da dor ao permanecer sentado por 40 minutos',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Subaguda',
        timeframe: '3 a 8 semanas',
        objectives: [
          'Fortalecer estabilizadores profundos do quadril, core e cadeia posterior',
        ],
        analgesiaAndResources: [
          'Mobilidade controlada de extensão de quadril e coluna torácica',
        ],
        kinesiotherapy: [
          'Ponte glútea unilateral (3x10)',
          'Monster Walk com mini-band (3x12 passos por lado)',
          'Dead Bug e prancha lateral para controle lombopélvico (3x10)',
        ],
        precautions: [
          'Ajustar profundidade de agachamento acima do ponto de pinçamento',
        ],
        progressionCriteria: [
          'Teste FADIR menos reativo e boa estabilidade unipodal',
        ],
      },
      'Fase Funcional': {
        label: 'Fase Funcional',
        timeframe: '8+ semanas',
        objectives: [
          'Retorno funcional a corrida, ciclismo e mudanças de direção',
        ],
        analgesiaAndResources: [
          'Educação biomecânica para agachamento com base mais aberta e leve rotação externa',
        ],
        kinesiotherapy: [
          'Levantamento terra romeno (RDL) e afundo controlado (3x10)',
          'Treino de controle rotacional em apoio unipodal (3x10)',
        ],
        precautions: [
          'Manter progressão gradual de amplitude em flexão sob carga',
        ],
        progressionCriteria: [
          'Simetria de força de quadril ≥ 90% e ausência de dor inguinal limitante',
        ],
      },
    },
  },
  {
    id: 'entorse-tornozelo',
    title: 'Entorse Lateral de Tornozelo',
    region: 'Tornozelo',
    subtitle: 'Lesão ligamentar lateral (LTFA/LFC) por mecanismo de inversão',
    cid10: 'S93.4',
    phases: {
      'Fase Aguda': {
        label: 'Fase Aguda',
        timeframe: '0 a 7 dias',
        objectives: [
          'Controlar edema, dor e proteger ligamento em cicatrização com carga precoce protegida',
        ],
        analgesiaAndResources: [
          'Protocolo PEACE & LOVE (proteção funcional com tornozeleira semi-rígida se grau II)',
          'Drenagem manual retrógrada e elevação do membro',
          'Aplicar Regras de Ottawa para descartar necessidade de radiografia',
        ],
        kinesiotherapy: [
          'Flexão plantar e dorsiflexão ativas suaves sem inversão (3x15)',
          'Alfabeto com o pé dentro da zona indolor',
          'Descarga parcial progressiva conforme tolerância na marcha',
        ],
        precautions: [
          'Evitar inversão passiva forçada nos primeiros 10–14 dias',
        ],
        progressionCriteria: [
          'Marcha sem claudicação evidente e redução significativa do edema',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Subaguda',
        timeframe: '1 a 4 semanas',
        objectives: [
          'Restaurar dorsiflexão completa (fundamental para evitar recidiva)',
          'Fortalecer fibulares, tibial posterior e musculatura intrínseca do pé',
        ],
        analgesiaAndResources: [
          'Mobilização talocrural com movimento (MWM em dorsiflexão)',
        ],
        kinesiotherapy: [
          'Mobilidade de dorsiflexão na parede (Knee-to-Wall) (3x15)',
          'Eversão resistida com faixa elástica (3x15)',
          'Elevação de calcanhar bilateral evoluindo para unilateral (3x12)',
          'Equilíbrio unipodal olhos abertos → fechados (4x30s)',
        ],
        precautions: [
          'Monitorar dor em pinçamento anterior durante dorsiflexão',
        ],
        progressionCriteria: [
          'Diferença de dorsiflexão ≤ 1,5 cm no teste Knee-to-Wall',
        ],
      },
      'Fase Funcional': {
        label: 'Fase Funcional',
        timeframe: '4+ semanas',
        objectives: [
          'Propriocepção avançada, agilidade e prevenção de instabilidade crônica',
        ],
        analgesiaAndResources: [
          'Uso preventivo de bandagem/órtese nos primeiros treinos com bola',
        ],
        kinesiotherapy: [
          'Star Excursion Balance Test (treino multidirecional) (3x6 por direção)',
          'Saltos laterais (Skater Jumps) com estabilização por 2s (3x10)',
          'Corrida em zigue-zague e desacelerações controladas',
        ],
        precautions: [
          'Garantir controle dinâmico antes de liberar terrenos irregulares',
        ],
        progressionCriteria: [
          'Hop tests simétricos ≥ 90% e confiança total no tornozelo',
        ],
      },
    },
  },
  {
    id: 'fascite-plantar',
    title: 'Fascite / Fasciopatia Plantar',
    region: 'Tornozelo',
    subtitle: 'Dor em pontada na região plantar medial do calcâneo nos primeiros passos',
    cid10: 'M72.2',
    phases: {
      'Fase Aguda': {
        label: 'Fase Aguda',
        timeframe: '0 a 3 semanas',
        objectives: [
          'Reduzir dor nos primeiros passos matinais e sobrecarga compressiva no calcâneo',
        ],
        analgesiaAndResources: [
          'Bandagem Low-Dye para suporte temporário do arco plantar',
          'Crioterapia com garrafa congelada sob a planta do pé (10 min)',
          'Orientação de calçado com amortecimento e pequeno drop',
        ],
        kinesiotherapy: [
          'Alongamento específico da fáscia plantar antes de levantar da cama (3x30s)',
          'Alongamento de gastrocnêmio e sóleo (3x30s)',
          'Short Foot (ativação do arco plantar intrínseco) (3x10)',
        ],
        precautions: [
          'Evitar andar descalço em pisos rígidos durante a fase altamente irritável',
        ],
        progressionCriteria: [
          'Redução da dor matinal nos primeiros 5 passos em ≥ 2 pontos na EVA',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase de Carga Progressiva',
        timeframe: '3 a 10 semanas',
        objectives: [
          'Estimular remodelamento da fáscia plantar com treino de alta carga (protocolo Rathleff)',
        ],
        analgesiaAndResources: [
          'Mobilização de primeira articulação metatarsofalângica',
        ],
        kinesiotherapy: [
          'Elevação de calcanhar unilateral com toalha enrolada sob os dedos (3s subida / 2s topo / 3s descida, 3x12 em dias alternados)',
          'Fortalecimento de sóleo sentado com carga (3x12)',
        ],
        precautions: [
          'Realizar protocolo de alta carga a cada 48 horas para permitir síntese de colágeno',
        ],
        progressionCriteria: [
          'Tolerância a 40 min em pé/caminhada sem dor reativa no dia seguinte',
        ],
      },
      'Fase Funcional': {
        label: 'Fase Funcional',
        timeframe: '10+ semanas',
        objectives: [
          'Retorno seguro à corrida, esportes de impacto e longas jornadas em pé',
        ],
        analgesiaAndResources: [
          'Manutenção semanal de fortalecimento de panturrilha e pé intrínseco',
        ],
        kinesiotherapy: [
          'Elevação de calcanhar com mochila/carga adicional (4x8)',
          'Pliometria leve em ponta dos pés e retorno intervalado à corrida',
        ],
        precautions: [
          'Progressão gradual de impacto e superfícies',
        ],
        progressionCriteria: [
          'Ausência de dor matinal e retorno integral às atividades',
        ],
      },
    },
  },
  {
    id: 'tunel-carpo',
    title: 'Síndrome do Túnel do Carpo',
    region: 'Mão',
    subtitle: 'Compressão do nervo mediano no punho com parestesia em 1º–3º dedos',
    cid10: 'G56.0',
    phases: {
      'Fase Aguda': {
        label: 'Fase Aguda',
        timeframe: '0 a 3 semanas',
        objectives: [
          'Reduzir pressão intracarpal e parestesia noturna',
          'Diminuir edema sinovial dos tendões flexores',
        ],
        analgesiaAndResources: [
          'Uso de tala noturna mantendo punho em posição neutra (0°)',
          'Ultrassom terapêutico pulsado ou laserterapia no túnel do carpo',
          'Orientação ergonômica para evitar flexão/extensão extrema sustentada',
        ],
        kinesiotherapy: [
          'Deslizamento tendíneo dos flexores dos dedos (6 posições, 3x10)',
          'Deslizamento neural suave do nervo mediano (sliders sem provocar formigamento intenso)',
        ],
        precautions: [
          'Evitar exercícios de preensão máxima e vibração intensa na fase irritável',
        ],
        progressionCriteria: [
          'Redução dos despertares noturnos por formigamento',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Subaguda',
        timeframe: '3 a 8 semanas',
        objectives: [
          'Melhorar excursão neural, mobilidade do carpo e resistência da mão',
        ],
        analgesiaAndResources: [
          'Mobilização dos ossos do carpo e liberação da fáscia palmar',
        ],
        kinesiotherapy: [
          'Neurodinâmica progressiva do nervo mediano (3x10)',
          'Fortalecimento leve de pinça e preensão com massa terapêutica (3x12)',
          'Mobilidade cervical e torácica para descartar dupla compressão',
        ],
        precautions: [
          'Monitorar atrofia tenar ou perda sensitiva fixa (critério de avaliação cirúrgica)',
        ],
        progressionCriteria: [
          'Testes de Phalen e Tinel menos reativos e destreza fina preservada',
        ],
      },
      'Fase Funcional': {
        label: 'Fase Funcional',
        timeframe: '8+ semanas',
        objectives: [
          'Retorno completo às demandas manuais e prevenção de recidiva ocupacional',
        ],
        analgesiaAndResources: [
          'Rotina de pausas ativas e deslizamento tendíneo no ambiente de trabalho',
        ],
        kinesiotherapy: [
          'Fortalecimento integrado de punho, antebraço e cintura escapular (3x12)',
        ],
        precautions: [
          'Manter ergonomia de punho neutro ao digitar e manipular cargas',
        ],
        progressionCriteria: [
          'Sintomas controlados e função manual completa',
        ],
      },
    },
  },
  {
    id: 'desequilibrio-postural',
    title: 'Síndrome Cruzada Superior / Hipercifose',
    region: 'Postural',
    subtitle: 'Anteriorização cefálica, protração de ombros e rigidez torácica',
    cid10: 'M40.2',
    phases: {
      'Fase Aguda': {
        label: 'Fase Inicial (Consciência)',
        timeframe: '0 a 3 semanas',
        objectives: [
          'Reduzir rigidez torácica e encurtamento de peitoral maior/menor',
          'Desenvolver percepção postural ativa sem rigidez artificial',
        ],
        analgesiaAndResources: [
          'Liberação miofascial de peitoral menor, trapézio superior e suboccipitais',
          'Orientação de variação postural e ergonomia do posto de trabalho',
        ],
        kinesiotherapy: [
          'Extensão torácica sobre rolo de espuma (3x10)',
          'Alongamento de peitoral no batente da porta (3x30s)',
          'Retração cervical (Chin Tuck) com alinhamento escapular (3x10)',
        ],
        precautions: [
          'Evitar hiperextensão lombar compensatória ao tentar estender a torácica',
        ],
        progressionCriteria: [
          'Aumento perceptível da mobilidade torácica e redução de fadiga cervical ao fim do dia',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase de Fortalecimento',
        timeframe: '3 a 8 semanas',
        objectives: [
          'Fortalecer romboides, trapézio médio/inferior e flexores profundos cervicais',
        ],
        analgesiaAndResources: [
          'Lembretes de pausas ativas a cada hora',
        ],
        kinesiotherapy: [
          'Wall Angels (deslizamento de braços na parede) (3x10)',
          'Remada baixa com elástico e pausa isométrica de 2s (3x12)',
          'Y-T-W inclinado ou em decúbito ventral (3x10)',
        ],
        precautions: [
          'Focar em depressão e retração escapular sem tensionar pescoço',
        ],
        progressionCriteria: [
          'Boa resistência dos extensores torácicos em atividades prolongadas',
        ],
      },
      'Fase Funcional': {
        label: 'Fase de Manutenção',
        timeframe: '8+ semanas',
        objectives: [
          'Integrar controle postural dinâmico aos treinos e rotina diária',
        ],
        analgesiaAndResources: [
          'Rotina autônoma de 10 minutos 3x por semana',
        ],
        kinesiotherapy: [
          'Face Pull com rotação externa (3x12)',
          'Levantamento terra e remadas com controle escapulotorácico (3x10)',
        ],
        precautions: [
          'Estimular movimento frequente — a melhor postura é a próxima postura',
        ],
        progressionCriteria: [
          'Autonomia postural e ausência de dores cervicotorácicas recorrentes',
        ],
      },
    },
  },
  // ==================== AURICULOTERAPIA ====================
  {
    id: 'auriculo-dor-musculoesqueletica',
    title: 'Auriculoterapia — Dor Musculoesquelética',
    region: 'Auriculoterapia',
    subtitle: 'Neuromodulação auricular para analgesia em coluna, ombro, joelho e dores miofasciais',
    cid10: 'R52.2',
    phases: {
      'Fase Aguda': {
        label: 'Fase Aguda (Crise Álgica)',
        timeframe: 'Sessões 1 a 3 (semanal)',
        objectives: [
          'Promover analgesia rápida por estímulo reflexo do sistema nervoso autônomo',
          'Reduzir espasmo muscular reativo e hiperexcitabilidade nociceptiva',
          'Potencializar os ganhos da terapia manual e da cinesioterapia',
        ],
        analgesiaAndResources: [
          'Higienização do pavilhão auricular com álcool 70% e inspeção de pontos reativos com apalpador',
          'Pontos base (Triângulo Cibernético): Shen Men, Rim e Simpático (SNV)',
          'Pontos específicos: região anatômica correspondente (Coluna Lombar/Cervical, Ombro ou Joelho), Relaxamento Muscular e Subcórtex',
          'Aplicação com sementes de mostarda, esferas de cristal ou agulhas semipermanentes (conforme tolerância)',
        ],
        kinesiotherapy: [
          'Orientar o paciente a pressionar suavemente os pontos por 20–30 segundos, 3 vezes ao dia',
          'Associar respiração diafragmática lenta durante a autoestimulação auricular',
          'Manter exercícios de mobilidade leve prescritos para o segmento doloroso',
        ],
        precautions: [
          'Avaliar integridade da pele auricular; não aplicar sobre lesões, dermatites ou sinais infecciosos',
          'Remover imediatamente em caso de dor pulsante, calor local intenso ou reação alérgica ao micropore',
          'Atenção especial a gestantes (evitar pontos uterinos/hormonais e estímulos intensos)',
        ],
        progressionCriteria: [
          'Redução da dor (EVA) em ≥ 2 pontos após as primeiras 48–72 horas',
          'Diminuição da sensibilidade dolorosa à palpação dos pontos reflexos',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Subaguda (Consolidação)',
        timeframe: 'Sessões 4 a 6',
        objectives: [
          'Consolidar modulação álgica e reduzir recorrência de tensão miofascial',
          'Alternar o pavilhão auricular (direito/esquerdo) preservando trofismo cutâneo',
        ],
        analgesiaAndResources: [
          'Manter Shen Men e Rim, ajustando pontos secundários (Fígado para tensão tendínea, Baço para fadiga muscular)',
          'Troca semanal das sementes com intervalo de 12–24h para descanso da pele',
        ],
        kinesiotherapy: [
          'Integrar a sessão de auriculoterapia ao final do treino de fortalecimento ativo',
          'Autoestimulação antes de atividades laborais que costumam desencadear fadiga',
        ],
        precautions: [
          'Orientar secagem suave da orelha após o banho sem friccionar o adesivo',
        ],
        progressionCriteria: [
          'Manutenção de EVA ≤ 2/10 ao longo da semana entre atendimentos',
        ],
      },
      'Fase Funcional': {
        label: 'Fase de Manutenção',
        timeframe: 'Quinzenal / Mensal',
        objectives: [
          'Prevenir recidivas álgicas e sustentar bem-estar físico em fases de maior demanda',
        ],
        analgesiaAndResources: [
          'Protocolo enxuto (4 a 5 pontos-chave): Shen Men, Rim, Subcórtex e ponto segmentar de suporte',
        ],
        kinesiotherapy: [
          'Manutenção do programa autônomo de exercícios e higiene postural',
        ],
        precautions: [
          'Reavaliar mapa auricular completo em caso de surgimento de nova queixa',
        ],
        progressionCriteria: [
          'Alta clínica com autonomia funcional e controle duradouro da dor',
        ],
      },
    },
  },
  {
    id: 'auriculo-ansiedade-insonia',
    title: 'Auriculoterapia — Ansiedade, Estresse e Sono',
    region: 'Auriculoterapia',
    subtitle: 'Regulação neurovegetativa para tensão emocional, bruxismo e distúrbios do sono',
    cid10: 'G47.0',
    phases: {
      'Fase Aguda': {
        label: 'Fase Inicial (Regulação)',
        timeframe: 'Sessões 1 a 4 (semanal)',
        objectives: [
          'Modular hiperatividade simpática e promover relaxamento parassimpático',
          'Melhorar latência e qualidade do sono reparador',
          'Reduzir somatizações musculares em cervical, trapézio e ATM',
        ],
        analgesiaAndResources: [
          'Pontos principais: Shen Men, Rim, Simpático, Ansiedade (I e II), Coração e Subcórtex',
          'Ponto complementar para sono: Pineal / Insônia e Tronco Cerebral',
          'Utilizar sementes ou esferas de ouro/cristal com fixação hipoalergênica',
        ],
        kinesiotherapy: [
          'Autoestimulação suave por 30 segundos antes de deitar associada à respiração 4-6 (inspira 4s, expira 6s)',
          'Alongamento cervical e mandibular leve antes do sono',
        ],
        precautions: [
          'Não substituir acompanhamento médico/psicológico; atuar de forma integrativa',
          'Orientar retirada das sementes após 5 a 7 dias para higiene auricular',
        ],
        progressionCriteria: [
          'Relato de menor agitação noturna e redução dos despertares',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Intermediária',
        timeframe: 'Sessões 5 a 8',
        objectives: [
          'Estabilizar ciclo sono-vigília e resposta ao estresse cotidiano',
        ],
        analgesiaAndResources: [
          'Alternância de orelha semanal com ajuste fino (Fígado se irritabilidade, Estômago se somatização gástrica)',
        ],
        kinesiotherapy: [
          'Manter rotina de higiene do sono e pausas respiratórias durante o expediente',
        ],
        precautions: [
          'Evitar excesso de pontos (>7–8 por orelha) para manter resposta reflexa eficaz',
        ],
        progressionCriteria: [
          'Melhora sustentada da qualidade do sono por ≥ 2 semanas consecutivas',
        ],
      },
      'Fase Funcional': {
        label: 'Fase de Manutenção',
        timeframe: 'Quinzenal',
        objectives: [
          'Sustentar equilíbrio neurovegetativo e prevenção de recaídas de tensão',
        ],
        analgesiaAndResources: [
          'Protocolo de manutenção com Shen Men, Rim, Coração e Ansiedade',
        ],
        kinesiotherapy: [
          'Autonomia em técnicas de respiração diafragmática e relaxamento muscular progressivo',
        ],
        precautions: [
          'Reavaliar necessidade de retorno semanal em períodos de estresse elevado',
        ],
        progressionCriteria: [
          'Qualidade de sono preservada e redução estável da tensão cervical/ATM',
        ],
      },
    },
  },
  {
    id: 'auriculo-cefaleia-enxaqueca',
    title: 'Auriculoterapia — Cefaleia Tensional e Enxaqueca',
    region: 'Auriculoterapia',
    subtitle: 'Redução da frequência e intensidade de crises cefálicas e tensão suboccipital',
    cid10: 'G44.2',
    phases: {
      'Fase Aguda': {
        label: 'Fase de Crise / Alta Frequência',
        timeframe: 'Sessões 1 a 3',
        objectives: [
          'Aliviar intensidade da cefaleia e fotofobia/tensão craniofacial',
          'Reduzir tensão reflexa em musculatura suboccipital e temporal',
        ],
        analgesiaAndResources: [
          'Pontos base: Shen Men, Rim, Simpático e Subcórtex',
          'Pontos específicos conforme topografia da dor: Occipital, Temporal (Tai Yang), Frontal ou Vértex + Fígado',
          'Associar liberação miofascial suboccipital suave quando indicado',
        ],
        kinesiotherapy: [
          'Pressionar suavemente os pontos Subcórtex e região cefálica correspondente ao primeiro sinal de dor',
          'Exercícios suaves de retração cervical (Chin Tuck) e relaxamento de ombros',
        ],
        precautions: [
          'Encaminhar para avaliação médica imediata em cefaleia súbita em trovoada, febre, rigidez de nuca ou déficit visual/motor novo',
        ],
        progressionCriteria: [
          'Redução da intensidade ou frequência semanal de crises de cefaleia',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Preventiva',
        timeframe: 'Sessões 4 a 8',
        objectives: [
          'Espaçar crises e modular gatilhos musculares e de estresse',
        ],
        analgesiaAndResources: [
          'Alternância de pavilhão auricular mantendo Shen Men, Subcórtex, Fígado e ponto cervical/ATM',
        ],
        kinesiotherapy: [
          'Fortalecimento de flexores cervicais profundos e mobilidade torácica',
        ],
        precautions: [
          'Acompanhar diário de cefaleia (frequência, duração e uso de analgésicos)',
        ],
        progressionCriteria: [
          'Redução ≥ 50% nos dias de cefaleia por mês',
        ],
      },
      'Fase Funcional': {
        label: 'Fase de Manutenção',
        timeframe: 'Quinzenal / Mensal',
        objectives: [
          'Manter controle preventivo e autogerenciamento de tensão cervical',
        ],
        analgesiaAndResources: [
          'Sessões mensais de reforço em períodos de sobrecarga laboral',
        ],
        kinesiotherapy: [
          'Rotina ergonômica e pausas ativas consolidadas',
        ],
        precautions: [
          'Manter hidratação e higiene do sono como parte do plano preventivo',
        ],
        progressionCriteria: [
          'Controle duradouro com impacto mínimo nas atividades diárias',
        ],
      },
    },
  },
  // ==================== VENTOSATERAPIA ====================
  {
    id: 'ventosa-liberacao-miofascial',
    title: 'Ventosaterapia — Liberação Miofascial e Pontos-Gatilho',
    region: 'Ventosaterapia',
    subtitle: 'Descompressão miofascial por pressão negativa para contraturas cervicais, dorsais e lombares',
    cid10: 'M79.1',
    phases: {
      'Fase Aguda': {
        label: 'Fase Aguda (Hipersensibilidade)',
        timeframe: 'Sessões 1 a 2',
        objectives: [
          'Promover descompressão tecidual suave e aumento da microcirculação local',
          'Reduzir rigidez fascial e dor em pontos-gatilho sem gerar irritação excessiva',
        ],
        analgesiaAndResources: [
          'Higienização prévia da pele e aplicação de creme ou óleo vegetal neutro para deslizamento',
          'Técnica deslizante (flash/deslizamento suave) com sucção leve (1 a 2 bombeadas) por 3–5 minutos',
          'Ventosa fixa leve sobre pontos tensos (trapézio superior, romboides, paravertebrais) por 3 a 5 minutos',
        ],
        kinesiotherapy: [
          'Mobilidade ativa imediata pós-ventosa (aproveitar janela de analgesia e deslizamento fascial)',
          'Cat-Cow, rotação torácica ou mobilidade escapular controlada (2x10)',
        ],
        precautions: [
          'Contraindicada sobre pele lesionada, varizes calibrosas, trombose venosa, uso de anticoagulantes plenos, abdômen/lombar de gestantes e sobre artéria carótida',
          'Orientar o paciente sobre as marcas hiperêmicas/equimoses transitórias (reabsorção em 3 a 7 dias)',
        ],
        progressionCriteria: [
          'Redução da dor à palpação de pontos-gatilho e melhora imediata de ADM',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Subaguda (Descompressão + Movimento)',
        timeframe: 'Sessões 3 a 6',
        objectives: [
          'Restaurar deslizamento entre planos miofasciais durante o movimento ativo',
          'Combinar liberação com fortalecimento estabilizador duradouro',
        ],
        analgesiaAndResources: [
          'Ventosa fixa com sucção moderada (5–8 minutos) associada a movimento ativo-assistido sob a ventosa (Dynamic Cupping)',
          'Deslizamento miofascial longitudinal ao longo das fibras musculares',
        ],
        kinesiotherapy: [
          'Movimentos ativos com a ventosa posicionada (ex: elevação de ombro ou flexão/extensão cervical leve, 2x8)',
          'Seguir imediatamente com fortalecimento de trapézio inferior, manguito ou core (3x12)',
        ],
        precautions: [
          'Não ultrapassar 10 minutos na mesma posição fixa para evitar flictenas (bolhas)',
          'Evitar reaplicar sobre hematomas ainda escuros da sessão anterior',
        ],
        progressionCriteria: [
          'ADM simétrica e redução sustentada da sensação de peso/tensão muscular',
        ],
      },
      'Fase Funcional': {
        label: 'Fase Funcional (Manutenção)',
        timeframe: 'Quinzenal / Sob demanda',
        objectives: [
          'Prevenir aderências miofasciais recorrentes em pacientes com alta carga ocupacional ou esportiva',
        ],
        analgesiaAndResources: [
          'Aplicação direcionada apenas nas cadeias sobrecarregadas seguida de exercícios funcionais',
        ],
        kinesiotherapy: [
          'Fortalecimento global e mobilidade autônoma como base principal do tratamento',
        ],
        precautions: [
          'Hidratação adequada pós-sessão e evitar exposição solar direta sobre marcas recentes',
        ],
        progressionCriteria: [
          'Função preservada e baixa dependência de recursos passivos',
        ],
      },
    },
  },
  {
    id: 'ventosa-recuperacao-esportiva',
    title: 'Ventosaterapia — Recuperação Muscular Esportiva',
    region: 'Ventosaterapia',
    subtitle: 'Descompressão de fáscia, alívio de dor muscular tardia (DOMS) e mobilidade em atletas',
    cid10: 'M62.8',
    phases: {
      'Fase Aguda': {
        label: 'Pós-Esforço Imediato (24–48h)',
        timeframe: 'Sessão de Recovery',
        objectives: [
          'Reduzir sensação de fadiga, rigidez pós-treino e dor muscular tardia',
          'Estimular perfusão local e drenagem tecidual sem sobrecarga mecânica',
        ],
        analgesiaAndResources: [
          'Deslizamento suave em sentido proximal (drenagem) em quadríceps, isquiotibiais, panturrilha ou dorso (5–8 min)',
          'Sucção leve a moderada evitando marcas excessivas antes de competições',
        ],
        kinesiotherapy: [
          'Mobilidade articular leve de quadril, tornozelo e coluna torácica pós-aplicação',
        ],
        precautions: [
          'Não aplicar sobre rupturas musculares agudas (graus I–III) ou hematomas traumáticos recentes',
        ],
        progressionCriteria: [
          'Redução subjetiva da fadiga muscular e melhora da amplitude de movimento',
        ],
      },
      'Fase Subaguda': {
        label: 'Preparação e Mobilidade Fascial',
        timeframe: 'Semanal no ciclo de treino',
        objectives: [
          'Otimizar deslizamento da banda iliotibial, cadeia posterior e cintura escapular',
        ],
        analgesiaAndResources: [
          'Ventosa dinâmica (Dynamic Cupping): posicionar copos sobre região restrita enquanto o atleta realiza flexo-extensão controlada (2x10)',
        ],
        kinesiotherapy: [
          'Ativação neuromuscular específica logo após a remoção das ventosas (glúteo médio, core, manguito)',
        ],
        precautions: [
          'Evitar sessões muito intensas nas 24h anteriores a provas de máxima performance',
        ],
        progressionCriteria: [
          'Melhora mensurável de testes de mobilidade (ex: Knee-to-Wall, elevação de ombro)',
        ],
      },
      'Fase Funcional': {
        label: 'Manutenção de Temporada',
        timeframe: 'Quinzenal',
        objectives: [
          'Sustentar qualidade tecidual ao longo de ciclos de alto volume esportivo',
        ],
        analgesiaAndResources: [
          'Protocolo combinado de ventosaterapia deslizante + liberação manual focal',
        ],
        kinesiotherapy: [
          'Programa contínuo de força excêntrica e estabilidade articular',
        ],
        precautions: [
          'Monitorar sinais de sobrecarga tendínea que exigem gestão de carga além da liberação',
        ],
        progressionCriteria: [
          'Continuidade dos treinos sem perda de rendimento por rigidez miofascial',
        ],
      },
    },
  },
  {
    id: 'ventosa-lombalgia-toracolombar',
    title: 'Ventosaterapia — Lombalgia e Fáscia Toracolombar',
    region: 'Ventosaterapia',
    subtitle: 'Alívio de rigidez lombar e espasmo paravertebral integrado à estabilização segmentar',
    cid10: 'M54.5',
    phases: {
      'Fase Aguda': {
        label: 'Fase Aguda',
        timeframe: 'Sessões 1 a 3',
        objectives: [
          'Diminuir espasmo protetor em paravertebrais lombares e quadrado lombar',
          'Facilitar a execução indolor dos exercícios iniciais de mobilidade',
        ],
        analgesiaAndResources: [
          'Posicionamento em decúbito ventral com travesseiro sob abdômen para conforto lombar',
          'Ventosas médias bilaterais sobre paravertebrais (nunca diretamente sobre processos espinhosos) com sucção leve/moderada por 5 minutos',
        ],
        kinesiotherapy: [
          'Basculação pélvica e Cat-Cow suave imediatamente após retirada das ventosas (2x10)',
        ],
        precautions: [
          'Avaliar sinais neurológicos radiculares antes da aplicação; evitar pressão forte sobre áreas hiperalgésicas',
        ],
        progressionCriteria: [
          'Queda ≥ 2 pontos na EVA e maior facilidade na flexão/extensão ativa',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Subaguda',
        timeframe: 'Sessões 4 a 6',
        objectives: [
          'Integrar descompressão toracolombar e glútea ao fortalecimento de estabilizadores',
        ],
        analgesiaAndResources: [
          'Deslizamento miofascial lombar e aplicação fixa em glúteo médio/máximo por 5–8 minutos',
        ],
        kinesiotherapy: [
          'Dead Bug, Bird-Dog e Ponte Glútea (3x10–12) logo após a liberação',
        ],
        precautions: [
          'Respeitar intervalo mínimo de 5–7 dias antes de repetir ventosa fixa na mesma região',
        ],
        progressionCriteria: [
          'Controle lombopélvico estável e retorno pleno às atividades diárias',
        ],
      },
      'Fase Funcional': {
        label: 'Fase Funcional',
        timeframe: 'Sob demanda',
        objectives: [
          'Manter mobilidade lombar e autonomia preventiva sem dependência de terapia passiva',
        ],
        analgesiaAndResources: [
          'Uso pontual apenas em sobrecargas musculares específicas',
        ],
        kinesiotherapy: [
          'Treino de força funcional (RDL, agachamento, pranchas) 2–3x/semana',
        ],
        precautions: [
          'Reforçar educação em movimento e controle de carga ocupacional',
        ],
        progressionCriteria: [
          'Alta com plano preventivo estabelecido',
        ],
      },
    },
  },
  // ==================== CONE HINDU ====================
  {
    id: 'cone-hindu-congestao-sinusal',
    title: 'Cone Hindu — Congestão Nasal, Rinite e Sinusite',
    region: 'Cone Hindu',
    subtitle: 'Terapia integrativa auricular com calor suave e relaxamento craniofacial para alívio de pressão sinusal',
    cid10: 'J30.4',
    phases: {
      'Fase Aguda': {
        label: 'Fase Aguda (Desconforto Sinusal)',
        timeframe: '1 a 2 sessões (intervalo de 7 dias)',
        objectives: [
          'Promover sensação de alívio da pressão em seios da face e região auricular',
          'Estimular relaxamento local, vasodilatação suave e conforto respiratório',
        ],
        analgesiaAndResources: [
          'Anamnese rigorosa e inspeção otoscópica/visual prévia descartando perfuração timpânica, otite ativa ou secreção',
          'Paciente em decúbito lateral confortável com proteção ignífuga (protetor auricular e toalha úmida ao redor do cabelo/rosto)',
          'Aplicação de 1 cone hindu (cera de abelha e própolis) por ouvido, mantendo posição vertical segura e controle contínuo da chama até a marca de segurança (extinção em recipiente com água)',
          'Associar drenagem manual suave em seios frontais, maxilares e região cervical anterior após a aplicação',
        ],
        kinesiotherapy: [
          'Exercícios de respiração nasal lenta e diafragmática (3x5 ciclos) pós-procedimento',
          'Orientação de lavagem nasal isotônica com soro fisiológico 0,9% em domicílio',
        ],
        precautions: [
          'CONTRAINDICADO em perfuração de membrana timpânica, otite média/externa ativa, tubos de ventilação, cirurgias otológicas recentes ou alergia à cera de abelha/própolis',
          'Nunca deixar o paciente sozinho durante a combustão; manter água sempre ao lado para apagar o cone',
          'Esclarecer que o resíduo interno do cone é composto majoritariamente pela própria cera do cone, não substituindo remoção otorrinolaringológica de rolha de cerume',
        ],
        progressionCriteria: [
          'Relato de redução da sensação de peso facial e melhora do conforto respiratório nasal',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase de Consolidação',
        timeframe: 'Sessões 2 a 4 (quinzenal)',
        objectives: [
          'Manter conforto das vias aéreas superiores em períodos sazonais ou alérgicos',
        ],
        analgesiaAndResources: [
          'Aplicação bilateral segura associada a liberação de trapézio superior, suboccipitais e musculatura facial',
        ],
        kinesiotherapy: [
          'Rotina de respiração nasal diafragmática e mobilidade cervical suave',
        ],
        precautions: [
          'Orientar o paciente a evitar vento frio direto ou entrada de água no ouvido nas primeiras 12 horas pós-sessão',
        ],
        progressionCriteria: [
          'Melhora sustentada da qualidade respiratória e redução de cefaleias sinusais',
        ],
      },
      'Fase Funcional': {
        label: 'Fase de Manutenção',
        timeframe: 'Mensal / Sazonal',
        objectives: [
          'Suporte integrativo preventivo em mudanças bruscas de clima ou crises alérgicas leves',
        ],
        analgesiaAndResources: [
          'Aplicação bilateral preventiva com protocolo completo de biossegurança',
        ],
        kinesiotherapy: [
          'Higiene nasal contínua e controle ambiental de alérgenos',
        ],
        precautions: [
          'Encaminhar ao otorrinolaringologista caso haja hipoacusia persistente, dor de ouvido ou febre',
        ],
        progressionCriteria: [
          'Bem-estar respiratório e auricular mantido',
        ],
      },
    },
  },
  {
    id: 'cone-hindu-plenitude-tensao',
    title: 'Cone Hindu — Plenitude Auricular e Tensão Craniofacial',
    region: 'Cone Hindu',
    subtitle: 'Conforto auricular não infeccioso associado a relaxamento de ATM e coluna cervical',
    cid10: 'H93.8',
    phases: {
      'Fase Aguda': {
        label: 'Fase Inicial',
        timeframe: '1 a 2 sessões',
        objectives: [
          'Reduzir sensação de ouvido tampado de origem tensional/tubária leve',
          'Promover relaxamento da musculatura periauricular e mastigatória (masseter/temporal)',
        ],
        analgesiaAndResources: [
          'Triagem de contraindicações otológicas antes do procedimento',
          'Aplicação bilateral de cone hindu sob supervisão integral com barreira de proteção',
          'Liberação miofascial suave de masseter, pterigoideos externos e esternocleidomastoideo',
        ],
        kinesiotherapy: [
          'Exercícios de relaxamento mandibular (língua no palato, abertura controlada sem estalos, 2x10)',
          'Mobilidade cervical suave em inclinação e rotação indolor',
        ],
        precautions: [
          'Não aplicar em presença de otalgia aguda, secreção, vertigem súbita ou zumbido pulsátil sem avaliação médica prévia',
        ],
        progressionCriteria: [
          'Alívio da sensação de pressão auricular e redução da tensão em ATM/cervical',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Intermediária',
        timeframe: 'Quinzenal',
        objectives: [
          'Associar terapia manual cervical/ATM para evitar retorno da tensão periauricular',
        ],
        analgesiaAndResources: [
          'Reaplicação quinzenal conforme resposta clínica + termoterapia cervical se rigidez',
        ],
        kinesiotherapy: [
          'Retração cervical (Chin Tuck) e controle escapular (3x10)',
        ],
        precautions: [
          'Manter avaliação de sinais otológicos antes de cada nova aplicação',
        ],
        progressionCriteria: [
          'Ausência de desconforto auricular tensional durante a rotina semanal',
        ],
      },
      'Fase Funcional': {
        label: 'Fase de Manutenção',
        timeframe: 'Mensal',
        objectives: [
          'Manutenção do relaxamento craniofacial e prevenção de sobrecarga de ATM',
        ],
        analgesiaAndResources: [
          'Sessão de bem-estar sob demanda integrada a orientações posturais',
        ],
        kinesiotherapy: [
          'Autoliberação suave de masseter e higiene postural em tela',
        ],
        precautions: [
          'Acompanhamento odontológico/fonoaudiológico se bruxismo severo associado',
        ],
        progressionCriteria: [
          'Conforto duradouro e autocuidado estabelecido',
        ],
      },
    },
  },
  {
    id: 'cone-hindu-estresse-sono',
    title: 'Cone Hindu — Relaxamento, Estresse e Sono',
    region: 'Cone Hindu',
    subtitle: 'Protocolo integrativo de desaceleração autonômica e alívio de tensão mental',
    cid10: 'Z73.3',
    phases: {
      'Fase Aguda': {
        label: 'Fase Inicial',
        timeframe: 'Sessões 1 a 3 (semanal)',
        objectives: [
          'Induzir resposta de relaxamento profundo e desaceleração respiratória',
          'Diminuir fadiga mental e tensão muscular em pescoço e ombros',
        ],
        analgesiaAndResources: [
          'Ambiente calmo, iluminação suave e checagem completa de segurança',
          'Aplicação bilateral de cone hindu seguida de massagem craniana e cervical suave (10 min)',
          'Pode ser combinado com auriculoterapia (Shen Men e Ansiedade) ao término da sessão',
        ],
        kinesiotherapy: [
          'Respiração diafragmática com expiração prolongada (4s inspira / 6s expira, 5 minutos)',
        ],
        precautions: [
          'Respeitar rigorosamente todas as contraindicações otológicas e alergias a derivados apícolas',
        ],
        progressionCriteria: [
          'Sensação imediata de relaxamento e melhora da qualidade do sono na noite da sessão',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase de Consolidação',
        timeframe: 'Quinzenal',
        objectives: [
          'Sustentar rotina de gerenciamento de estresse e sono restaurador',
        ],
        analgesiaAndResources: [
          'Sessão quinzenal associada à liberação miofascial cervicotorácica',
        ],
        kinesiotherapy: [
          'Prática diária de 5 minutos de respiração guiada e alongamento suave pré-sono',
        ],
        precautions: [
          'Atenção a sinais de ansiedade/depressão moderada a grave que requerem abordagem multidisciplinar',
        ],
        progressionCriteria: [
          'Redução percebida do nível de estresse semanal',
        ],
      },
      'Fase Funcional': {
        label: 'Fase de Manutenção',
        timeframe: 'Mensal',
        objectives: [
          'Manter equilíbrio físico e mental em rotinas de alta exigência',
        ],
        analgesiaAndResources: [
          'Sessão mensal de manutenção integrativa',
        ],
        kinesiotherapy: [
          'Autonomia em higiene do sono, respiração e atividade física regular',
        ],
        precautions: [
          'Reavaliar integridade auricular a cada retorno',
        ],
        progressionCriteria: [
          'Bem-estar sustentado e rotina de autocuidado ativa',
        ],
      },
    },
  },
  // ==================== FISIOTERAPIA RESPIRATÓRIA ====================
  {
    id: 'resp-hipersecrecao-desobstrucao',
    title: 'Fisioterapia Respiratória — Hipersecreção e Desobstrução Brônquica',
    region: 'Fisioterapia Respiratória',
    subtitle: 'Higiene brônquica, mobilização de secreções e otimização da ventilação pulmonar',
    cid10: 'J42',
    phases: {
      'Fase Aguda': {
        label: 'Fase Aguda (Secreção Ativa)',
        timeframe: 'Diário / 3–5x por semana',
        objectives: [
          'Mobilizar e eliminar secreções de vias aéreas periféricas e centrais',
          'Reduzir trabalho respiratório, sibilos/roncos e risco de atelectasia',
          'Monitorar SpO₂, frequência respiratória e ausculta pulmonar antes e após atendimento',
        ],
        analgesiaAndResources: [
          'Ausculta pulmonar pré e pós-conduta + oximetria de pulso contínua',
          'Ciclo Ativo das Técnicas Respiratórias (CATR): controle respiratório → expansão torácica → TEF (Huffing)',
          'ELTGOL (Expiração Lenta Total com a Glote Aberta em Infralateral) para secreções de médias/pequenas vias',
          'Dispositivos de pressão expiratória positiva oscilatória (Flutter / Shaker / Acapella) conforme indicação',
        ],
        kinesiotherapy: [
          'Tosse assistida ou dirigida (Huffing em médio e alto volume) evitando colapso bronquial',
          'Padrão ventilatório diafragmático controlado entre ciclos de desobstrução',
          'Hidratação oral orientada para fluidificação do muco (se sem restrição hídrica)',
        ],
        precautions: [
          'Interromper e acionar avaliação médica em queda persistente de SpO₂ < 90% (ou < 88% em DPOC retentor), hemoptise ativa, pneumotórax não drenado ou instabilidade hemodinâmica',
          'Evitar tapotagem vigorosa em pacientes com osteoporose grave, broncoespasmo severo ou dor torácica aguda',
        ],
        progressionCriteria: [
          'Ausculta pulmonar mais limpa (redução de roncos/estertores), expectoração eficaz e SpO₂ estável',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Subaguda (Reexpansão)',
        timeframe: '2–3x por semana',
        objectives: [
          'Restaurar volumes pulmonares, complacência torácica e ventilação basal',
        ],
        analgesiaAndResources: [
          'Padrões reexpansivos (inspiração fracionada, sustentação máxima inspiratória)',
          'Espirometria de incentivo orientada a fluxo/volume quando indicado',
        ],
        kinesiotherapy: [
          'Exercícios respiratórios associados à elevação de membros superiores (3x10)',
          'Caminhada monitorada com controle de dispneia (Escala de Borg modificada 3–4)',
        ],
        precautions: [
          'Monitorar fadiga e evitar hiperventilação/tontura durante séries inspiratórias',
        ],
        progressionCriteria: [
          'Murmúrio vesicular simétrico, redução significativa da secreção e boa tolerância a esforços leves',
        ],
      },
      'Fase Funcional': {
        label: 'Fase Funcional (Recondicionamento)',
        timeframe: 'Semanal / Domiciliar',
        objectives: [
          'Recuperar capacidade aeróbia e treinar autonomia de higiene brônquica preventiva',
        ],
        analgesiaAndResources: [
          'Ensino de autogerenciamento com CATR/Shaker em domicílio quando necessário',
        ],
        kinesiotherapy: [
          'Treinamento aeróbio progressivo e fortalecimento de membros inferiores/superiores (3x12)',
        ],
        precautions: [
          'Orientar sinais precoces de exacerbação infecciosa (mudança de cor/volume do escarro, febre)',
        ],
        progressionCriteria: [
          'Retorno integral às atividades cotidianas sem dispneia limitante',
        ],
      },
    },
  },
  {
    id: 'resp-dpoc-dispneia',
    title: 'Fisioterapia Respiratória — DPOC e Controle da Dispneia',
    region: 'Fisioterapia Respiratória',
    subtitle: 'Reabilitação pulmonar para redução de hiperinsuflação dinâmica e ganho de tolerância ao esforço',
    cid10: 'J44.9',
    phases: {
      'Fase Aguda': {
        label: 'Fase de Controle da Dispneia',
        timeframe: 'Semanas 1 a 3',
        objectives: [
          'Reduzir sensação de falta de ar (Escala mMRC/Borg) e aprisionamento aéreo',
          'Ensinar posições de alívio e controle expiratório eficaz',
        ],
        analgesiaAndResources: [
          'Respiração com freno labial (expiração prolongada 1:2 ou 1:3) para manter pressão positiva intrabronquial',
          'Posicionamento de inclinação anterior do tronco com apoio de membros superiores para otimizar diafragma',
          'Monitorização de SpO₂, FC e Escala de Borg antes, durante e após exercícios',
        ],
        kinesiotherapy: [
          'Treino respiratório diafragmático associado ao freno labial (3x8 ciclos)',
          'Exercícios metabólicos e sentar-levantar controlado com ritmo respiratório coordenado (3x8)',
        ],
        precautions: [
          'Respeitar prescrição de oxigenoterapia suplementar se paciente usuário; evitar dessaturação sustentada < 88%',
        ],
        progressionCriteria: [
          'Domínio da técnica de freno labial durante deslocamentos e redução da dispneia em AVDs',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase de Treino Muscular e Aeróbio',
        timeframe: 'Semanas 4 a 8',
        objectives: [
          'Aumentar força de musculatura inspiratória (TMI) e periférica',
          'Ampliar distância percorrida no Teste de Caminhada de 6 Minutos (TC6M)',
        ],
        analgesiaAndResources: [
          'Treinamento Muscular Inspiratório (Threshold/PowerBreathe a 30–50% da PImáx, 2x30 respirações)',
        ],
        kinesiotherapy: [
          'Caminhada intervalada ou bicicleta estacionária mantendo Borg 4–5 (20–30 min)',
          'Fortalecimento de quadríceps, glúteos e membros superiores com elásticos/halteres (3x10–12)',
        ],
        precautions: [
          'Realizar pausas recuperativas sempre que Borg > 6 ou queda relevante de SpO₂',
        ],
        progressionCriteria: [
          'Ganho ≥ 30 metros no TC6M e melhora da autonomia nas tarefas domésticas',
        ],
      },
      'Fase Funcional': {
        label: 'Fase de Manutenção Pulmonar',
        timeframe: 'Contínuo (2–3x/semana)',
        objectives: [
          'Sustentar condicionamento cardiorrespiratório e prevenir internações por exacerbações',
        ],
        analgesiaAndResources: [
          'Reavaliação periódica de TC6M, PImáx e qualidade de vida',
        ],
        kinesiotherapy: [
          'Programa contínuo combinado (aeróbio + força + TMI) adaptado ao ambiente domiciliar',
        ],
        precautions: [
          'Manter vacinação, adesão medicamentosa inalatória e revisão da técnica dos dispositivos',
        ],
        progressionCriteria: [
          'Estabilidade clínica prolongada e maior independência funcional',
        ],
      },
    },
  },
  {
    id: 'resp-pos-infeccao-pos-op',
    title: 'Fisioterapia Respiratória — Reexpansão Pós-Infecção / Pós-Operatório',
    region: 'Fisioterapia Respiratória',
    subtitle: 'Recuperação de capacidade vital, prevenção de atelectasia e retorno pós-cirurgia torácica/abdominal',
    cid10: 'Z48.8',
    phases: {
      'Fase Aguda': {
        label: 'Fase Inicial (Reexpansão Precoce)',
        timeframe: 'Dias 1 a 14',
        objectives: [
          'Prevenir atelectasias basais e complicações pulmonares pós-operatórias ou pós-pneumonia',
          'Promover tosse eficaz protegendo incisão cirúrgica (quando aplicável)',
        ],
        analgesiaAndResources: [
          'Inspiração fracionada em tempos e sustentação máxima inspiratória (SMI) 3s',
          'Contenção manual da incisão com travesseiro durante a tosse/huffing (splinting)',
          'Sedestação precoce e ortostatismo assistido conforme liberação clínica',
        ],
        kinesiotherapy: [
          'Exercícios de expansão costal bilateral e diafragmática (3x10 a cada 2–3h)',
          'Bomba de tornozelo e deambulação precoce assistida no corredor/quarto',
        ],
        precautions: [
          'Monitorar dor incisional, sinais vitais, febre e saturação periférica',
        ],
        progressionCriteria: [
          'Ausência de sinais de hipoventilação basal, SpO₂ ≥ 94% em ar ambiente e deambulação segura',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase de Recuperação Funcional',
        timeframe: 'Semanas 2 a 6',
        objectives: [
          'Restaurar mobilidade da caixa torácica e resistência cardiorrespiratória',
        ],
        analgesiaAndResources: [
          'Mobilização suave de cintura escapular e coluna torácica integrada à respiração',
        ],
        kinesiotherapy: [
          'Caminhada progressiva (15 → 30 min) e fortalecimento global leve (3x12)',
          'Treino respiratório com resistência inspiratória leve se fadiga persistente',
        ],
        precautions: [
          'Respeitar restrições cirúrgicas de carga abdominal ou esternal (ex: 6–8 semanas pós-esternotomia)',
        ],
        progressionCriteria: [
          'Retorno às AVDs sem fadiga desproporcional ou dispneia',
        ],
      },
      'Fase Funcional': {
        label: 'Fase de Retorno Pleno',
        timeframe: '6+ semanas',
        objectives: [
          'Consolidar condicionamento físico completo e retorno ao trabalho/esporte',
        ],
        analgesiaAndResources: [
          'Alta com orientações de condicionamento aeróbio regular',
        ],
        kinesiotherapy: [
          'Treino aeróbio moderado e fortalecimento progressivo',
        ],
        precautions: [
          'Progredir intensidade de forma escalonada monitorando recuperação da FC',
        ],
        progressionCriteria: [
          'Capacidade funcional e respiratória restabelecidas ao nível pré-evento',
        ],
      },
    },
  },
  // ==================== REABILITAÇÃO VESTIBULAR ====================
  {
    id: 'vestibular-vppb',
    title: 'Reabilitação Vestibular — VPPB (Vertigem Posicional)',
    region: 'Reabilitação Vestibular',
    subtitle: 'Reposicionamento canalítico para vertigem rotatória breve desencadeada por movimentos cefálicos',
    cid10: 'H81.1',
    phases: {
      'Fase Aguda': {
        label: 'Fase Aguda (Reposicionamento)',
        timeframe: 'Sessões 1 a 3',
        objectives: [
          'Identificar o canal semicircular acometido (posterior, horizontal ou anterior) via testes posicionais',
          'Reposicionar otocônias para o utrículo eliminando a vertigem posicional e o nistagmo',
        ],
        analgesiaAndResources: [
          'Avaliação diagnóstica: Manobra de Dix-Hallpike (canal posterior) e Supine Roll Test (canal horizontal)',
          'Canal Posterior (mais frequente): Manobra de Epley (ou Semont) respeitando 30–60s em cada posição após cessar nistagmo',
          'Canal Horizontal: Manobra de Lempert (Barbecue Roll) ou Manobra de Gufoni',
        ],
        kinesiotherapy: [
          'Reavaliação do teste posicional após breve repouso sentado ou no retorno de 48–72h',
          'Orientar movimentação normal sem medo excessivo, apenas evitando movimentos cervicais bruscos no mesmo dia',
        ],
        precautions: [
          'Triar bandeiras vermelhas centrais (HINTS, diplopia, disartria, ataxia de tronco severa, cefaleia súbita — encaminhar imediatamente)',
          'Cautela em instabilidade cervical severa, estenose carotídea importante ou descolamento de retina recente',
        ],
        progressionCriteria: [
          'Teste de Dix-Hallpike / Roll Test negativo (ausência de vertigem rotatória e nistagmo)',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Subaguda (Tontura Residual)',
        timeframe: 'Semanas 1 a 3 pós-manobra',
        objectives: [
          'Tratar tontura residual leve e recuperar confiança nos movimentos da cabeça e do corpo',
        ],
        analgesiaAndResources: [
          'Reavaliação de equilíbrio estático/dinâmico e controle oculomotor',
        ],
        kinesiotherapy: [
          'Exercícios de Brandt-Daroff apenas se indicado para dessensibilização/habituação residual',
          'Treino de estabilização do olhar (RVO x1 horizontal e vertical, 3x30–60s)',
          'Marcha com rotação suave da cabeça para os lados (3x10m)',
        ],
        precautions: [
          'Sintomas leves e passageiros durante exercícios são esperados, devendo ceder em até 15–20 minutos',
        ],
        progressionCriteria: [
          'Ausência de tontura ao deitar, virar na cama ou olhar para cima',
        ],
      },
      'Fase Funcional': {
        label: 'Fase Funcional (Prevenção)',
        timeframe: 'Alta / Acompanhamento',
        objectives: [
          'Restaurar segurança completa na marcha, direção e atividades físicas',
        ],
        analgesiaAndResources: [
          'Orientação clara de retorno precoce em caso de recidiva futura de vertigem rotatória',
        ],
        kinesiotherapy: [
          'Treino de equilíbrio dinâmico em diferentes superfícies e contextos visuais',
        ],
        precautions: [
          'Evitar automanobras sem diagnóstico preciso do lado e canal envolvidos',
        ],
        progressionCriteria: [
          'DHI (Dizziness Handicap Inventory) normalizado e confiança plena nas AVDs',
        ],
      },
    },
  },
  {
    id: 'vestibular-hipofuncao-unilateral',
    title: 'Reabilitação Vestibular — Hipofunção Vestibular (Labirintite / Neurite)',
    region: 'Reabilitação Vestibular',
    subtitle: 'Compensação vestibular central por adaptação do RVO, substituição e treino de equilíbrio',
    cid10: 'H81.2',
    phases: {
      'Fase Aguda': {
        label: 'Fase Aguda (Adaptação Inicial)',
        timeframe: 'Semanas 1 a 2',
        objectives: [
          'Promover compensação central precoce reduzindo oscilopsia e instabilidade visual',
          'Estimular o reflexo vestíbulo-ocular (RVO) em ambiente controlado e seguro',
        ],
        analgesiaAndResources: [
          'Avaliação de acuidade visual dinâmica, Head Impulse Test (HIT), Romberg e marcha (DGI/FGA)',
          'Educação ao paciente: a melhora ocorre pela exposição gradual ao movimento, não pelo repouso total',
        ],
        kinesiotherapy: [
          'Exercício RVO x1 sentado (fixar alvo fixo à frente enquanto gira a cabeça horizontal e verticalmente por 30–60s, 3–5x/dia)',
          'Movimentos oculares sacádicos e perseguição lenta entre dois pontos (2x10)',
          'Equilíbrio em pé com pés juntos (olhos abertos → fechados próximo a apoio seguro, 3x30s)',
        ],
        precautions: [
          'Ajustar velocidade para provocar tontura leve a moderada (3–4/10) que cessa em até 20 minutos; não exagerar provocando náusea intensa',
          'Evitar uso prolongado de supressores vestibulares sem reavaliação médica, pois atrasam a compensação central',
        ],
        progressionCriteria: [
          'Realização de RVO x1 sentado por 60s com alvo nítido e sintomas mínimos',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Subaguda (Progressão Dinâmica)',
        timeframe: 'Semanas 3 a 6',
        objectives: [
          'Aumentar ganho do RVO em pé e desafiar integração somatossensorial/visual',
        ],
        analgesiaAndResources: [
          'Progressão de complexidade visual (fundo padronizado/listrado) e redução de base de suporte',
        ],
        kinesiotherapy: [
          'RVO x1 em pé (base estreita ou semi-tandem) e RVO x2 (alvo e cabeça movendo-se em direções opostas, 3x45s)',
          'Equilíbrio sobre almofada/espuma (superfície instável) com rotação cefálica (3x30s)',
          'Marcha em linha reta com giro de cabeça horizontal e vertical (3x15m)',
        ],
        precautions: [
          'Garantir segurança contra quedas durante todos os exercícios em superfície instável',
        ],
        progressionCriteria: [
          'Melhora significativa no DGI/FGA e redução ≥ 18 pontos no DHI',
        ],
      },
      'Fase Funcional': {
        label: 'Fase Funcional (Ambientes Complexos)',
        timeframe: '6+ semanas',
        objectives: [
          'Recuperar segurança em supermercados, multidões, escadas e esportes',
        ],
        analgesiaAndResources: [
          'Dessensibilização optocinética (ambientes visualmente movimentados) controlada',
        ],
        kinesiotherapy: [
          'Marcha com obstáculos, giros rápidos de 180° e dupla tarefa cognitiva/motora',
          'Retorno gradual a corrida, natação ou esportes com mudança rápida de direção',
        ],
        precautions: [
          'Progredir exposição a ambientes movimentados gradualmente',
        ],
        progressionCriteria: [
          'Acuidade visual dinâmica normalizada e autonomia total fora de casa',
        ],
      },
    },
  },
  {
    id: 'vestibular-equilibrio-idoso',
    title: 'Reabilitação Vestibular — Tontura Crônica e Prevenção de Quedas',
    region: 'Reabilitação Vestibular',
    subtitle: 'Integração vestibular, visual e proprioceptiva para estabilidade postural e marcha segura',
    cid10: 'R42',
    phases: {
      'Fase Aguda': {
        label: 'Fase Inicial (Segurança e Base)',
        timeframe: 'Semanas 1 a 3',
        objectives: [
          'Reduzir medo de cair e melhorar percepção plantar e estratégia de tornozelo/quadril',
          'Estabilizar o olhar durante mudanças posturais simples',
        ],
        analgesiaAndResources: [
          'Triagem de risco de quedas: Timed Up and Go (TUG), Escala de Berg ou Mini-BESTest',
          'Orientação domiciliar de segurança (iluminação noturna, remoção de tapetes soltos, barras de apoio)',
        ],
        kinesiotherapy: [
          'Transferência de peso ântero-posterior e látero-lateral com apoio próximo (3x10)',
          'RVO x1 sentado em ritmo confortável (3x30s)',
          'Sentar e levantar da cadeira com controle visual (3x10)',
        ],
        precautions: [
          'Avaliar hipotensão ortostática, polifarmácia e acuidade visual; realizar sempre com supervisão próxima',
        ],
        progressionCriteria: [
          'Estabilidade em pé com pés juntos por 30s sem apoio manual',
        ],
      },
      'Fase Subaguda': {
        label: 'Fase Intermediária (Integração Sensorial)',
        timeframe: 'Semanas 4 a 8',
        objectives: [
          'Treinar equilíbrio sob conflito sensorial e fortalecer cadeia extensora de membros inferiores',
        ],
        analgesiaAndResources: [
          'Treino em diferentes texturas (solo firme → tapete/espuma) com redução progressiva de pista visual',
        ],
        kinesiotherapy: [
          'Posição tandem / semi-tandem com rotação suave da cabeça (3x30s)',
          'Marcha contornando cones com paradas rápidas e mudanças de direção (3x12m)',
          'Fortalecimento de panturrilha, glúteo médio e quadríceps (3x12)',
        ],
        precautions: [
          'Ajustar desafio para manter zona segura sem provocar pânico ou queda',
        ],
        progressionCriteria: [
          'Redução do tempo no teste TUG e melhora de ≥ 4 pontos na Escala de Berg',
        ],
      },
      'Fase Funcional': {
        label: 'Fase Funcional (Autonomia Comunitária)',
        timeframe: '8+ semanas',
        objectives: [
          'Manter independência em calçadas, escadas, transporte e atividades sociais',
        ],
        analgesiaAndResources: [
          'Programa domiciliar de equilíbrio e força 3x por semana',
        ],
        kinesiotherapy: [
          'Marcha com dupla tarefa (caminhar carregando objeto ou respondendo perguntas)',
          'Treino de degraus e recuperação de passo reativo',
        ],
        precautions: [
          'Reavaliação trimestral preventiva do equilíbrio e revisão de calçados seguros',
        ],
        progressionCriteria: [
          'Marcha confiante, redução do risco de quedas e autonomia preservada',
        ],
      },
    },
  },
];

export const QUICK_GUIDES: QuickGuide[] = [
  {
    id: 'guia-lombalgia-aguda',
    title: 'Lombalgia Aguda — Guia Rápido',
    region: 'Coluna',
    summary: 'Foco em analgesia, educação contra medo do movimento e manutenção de atividade leve.',
    immediateFocus: [
      'Tranquilizar o paciente: >85% das lombalgias agudas têm evolução favorável sem lesão grave.',
      'Evitar repouso absoluto no leito; incentivar caminhadas curtas fracionadas.',
      'Aplicar calor superficial e terapia manual suave para reduzir espasmo protetor.',
    ],
    recommendedExercises: ['Basculação pélvica', 'Cat-Cow em amplitude indolor', 'Caminhada leve 10–15 min'],
    redFlags: ['Perda de controle esfincteriano ou anestesia em sela', 'Fraqueza motora progressiva (pé caído)', 'História de câncer ou trauma de alta energia'],
    homeAdvice: 'Alternar posições a cada 40 minutos e utilizar calor úmido por 15 minutos ao final do dia.',
  },
  {
    id: 'guia-hernia-discal',
    title: 'Hérnia Discal Lombar — Conduta',
    region: 'Coluna',
    summary: 'Testar preferência direcional (centralização) e modular sensibilização radicular.',
    immediateFocus: [
      'Avaliar movimentos repetidos em extensão e flexão buscando centralização da dor.',
      'Reduzir tempo sentado com flexão lombar sustentada na fase irritável.',
      'Introduzir deslizamento neural (sliders) suave sem provocar parestesia residual.',
    ],
    recommendedExercises: ['Extensão em prono (Esfinge)', 'Sliders do nervo ciático', 'Ativação de core neutro'],
    redFlags: ['Síndrome da cauda equina', 'Déficit motor progressivo em miótomos L4/L5/S1'],
    homeAdvice: 'Usar rolo lombar ao sentar e evitar levantar cargas do chão nos primeiros dias.',
  },
  {
    id: 'guia-estenose-lombar',
    title: 'Estenose do Canal Lombar — Conduta',
    region: 'Coluna',
    summary: 'Priorizar flexão lombar controlada, bicicleta ergométrica e fortalecimento de membros inferiores.',
    immediateFocus: [
      'Utilizar posições de flexão para ampliar momentaneamente o canal e aliviar claudicação.',
      'Prescrever condicionamento em bicicleta estacionária com tronco levemente fletido.',
    ],
    recommendedExercises: ['Flexão de joelhos ao peito', 'Bicicleta estacionária', 'Inclinação pélvica posterior'],
    redFlags: ['Alteração de marcha com espasticidade ou sinais mielopáticos'],
    homeAdvice: 'Realizar pausas curtas sentado durante caminhadas longas antes que a dor se torne intensa.',
  },
  {
    id: 'guia-cervicalgia',
    title: 'Cervicalgia Mecânica — Conduta',
    region: 'Coluna',
    summary: 'Associar terapia manual torácica/cervical com ativação dos flexores profundos.',
    immediateFocus: [
      'Liberação de suboccipitais, trapézio superior e mobilização torácica alta.',
      'Treinar flexão craniocervical suave (Chin Tuck) com baixa carga.',
    ],
    recommendedExercises: ['Chin Tuck supino', 'Mobilidade torácica', 'Remada escapular leve'],
    redFlags: ['Tontura intensa, diplopia, disartria ou queda súbita (5 Ds)', 'Trauma cervical recente'],
    homeAdvice: 'Ajustar monitor na altura dos olhos e evitar uso prolongado do celular com pescoço fletido.',
  },
  {
    id: 'guia-impacto-ombro',
    title: 'Síndrome do Impacto do Ombro — Conduta',
    region: 'Ombro',
    summary: 'Descomprimir espaço subacromial, restaurar discinese escapular e fortalecer manguito.',
    immediateFocus: [
      'Reduzir atividades repetitivas acima de 90° na fase de dor aguda.',
      'Iniciar isometrias de rotadores externos e controle de serrátil anterior.',
    ],
    recommendedExercises: ['Pendulares de Codman', 'Isometria de rotação externa', 'Wall Slides com faixa'],
    redFlags: ['Perda súbita de elevação após trauma (suspeita de ruptura maciça do manguito)'],
    homeAdvice: 'Evitar dormir sobre o ombro afetado e apoiar o antebraço em travesseiro ao repousar.',
  },
  {
    id: 'guia-capsulite-adesiva',
    title: 'Capsulite Adesiva — Conduta',
    region: 'Ombro',
    summary: 'Adequar intensidade à fase clínica: analgesia na fase dolorosa, ganho de ADM na fase rígida.',
    immediateFocus: [
      'Na fase dolorosa: respeitar irritabilidade e focar em calor + movimentos pendulares.',
      'Na fase rígida: mobilização capsular sustentada e alongamentos diários de baixa carga.',
    ],
    recommendedExercises: ['Elevação assistida com bastão', 'Rotação externa na porta', 'Polia de teto'],
    redFlags: ['História de neoplasia, febre ou perda de peso inexplicada'],
    homeAdvice: 'Realizar sessões curtas (5–10 min) de mobilidade suave 3 vezes ao dia, sem dor lancinante.',
  },
  {
    id: 'guia-epicondilite',
    title: 'Epicondilite Lateral — Conduta',
    region: 'Cotovelo',
    summary: 'Isometrias analgésicas evoluindo para fortalecimento excêntrico/HSR de extensores.',
    immediateFocus: [
      'Avaliar resposta imediata à mobilização MWM lateral de cotovelo com preensão.',
      'Ajustar carga laboral e introduzir isometria de extensão de punho.',
    ],
    recommendedExercises: ['Isometria de punho neutro', 'Excêntrico com haltere leve', 'Tyler Twist'],
    redFlags: ['Bloqueio articular mecânico ou edema articular difuso'],
    homeAdvice: 'Ao levantar objetos, preferir a palma voltada para cima (supinação) para reduzir tensão extensora.',
  },
  {
    id: 'guia-patelofemoral',
    title: 'Síndrome Patelofemoral — Conduta',
    region: 'Joelho',
    summary: 'Combinar fortalecimento de quadríceps + quadril com controle de valgo dinâmico.',
    immediateFocus: [
      'Fortalecer abdutores/rotadores externos de quadril e quadríceps em arco confortável.',
      'Utilizar taping patelar como coadjuvante para permitir treino indolor.',
    ],
    recommendedExercises: ['Clam Shell', 'Mini-agachamento alinhado', 'Step-down controlado'],
    redFlags: ['Derrame articular volumoso, travamento ou instabilidade verdadeira'],
    homeAdvice: 'Evitar permanecer horas com o joelho fletido >90° sem estender periodicamente.',
  },
  {
    id: 'guia-lca',
    title: 'Lesão de LCA — Conduta Pós-Operatória',
    region: 'Joelho',
    summary: 'Prioridade absoluta nas primeiras semanas: extensão 0°, controle de edema e ativação de quadríceps.',
    immediateFocus: [
      'Garantir extensão passiva simétrica desde o primeiro dia pós-operatório.',
      'Associar NMES/FES às contrações voluntárias de quadríceps para vencer inibição artrogênica.',
    ],
    recommendedExercises: ['Extensão passiva com calcanhar elevado', 'Isometria de quadríceps + SLR', 'Deslizamento de calcanhar'],
    redFlags: ['Febre, secreção purulenta, dor/edema súbito na panturrilha (TVP)'],
    homeAdvice: 'Aplicar gelo por 15–20 minutos com perna elevada 3 a 4 vezes ao dia e nunca colocar travesseiro embaixo do joelho.',
  },
  {
    id: 'guia-menisco',
    title: 'Lesão Meniscal — Conduta',
    region: 'Joelho',
    summary: 'Controlar irritação articular, fortalecer cadeia inferior e evitar torções sob carga.',
    immediateFocus: [
      'Controlar derrame e restaurar extensão simétrica.',
      'Fortalecer quadríceps e glúteos em amplitudes indolores (0–60° inicialmente).',
    ],
    recommendedExercises: ['Elevação da perna reta', 'Leg press arco curto', 'Equilíbrio unipodal'],
    redFlags: ['Joelho travado em flexão (lesão em alça de balde)'],
    homeAdvice: 'Evitar agachar de cócoras ou girar o tronco mantendo o pé apoiado no chão.',
  },
  {
    id: 'guia-entorse-tornozelo',
    title: 'Entorse de Tornozelo — Conduta',
    region: 'Tornozelo',
    summary: 'Carga precoce protegida, restauração rápida da dorsiflexão e treino proprioceptivo.',
    immediateFocus: [
      'Aplicar Regras de Ottawa para triagem de fratura.',
      'Mobilizar dorsiflexão precocemente e iniciar fortalecimento de fibulares.',
    ],
    recommendedExercises: ['Knee-to-Wall', 'Eversão com faixa elástica', 'Equilíbrio unipodal progressivo'],
    redFlags: ['Dor óssea na borda posterior dos maléolos, base do 5º metatarso ou navicular; incapacidade de dar 4 passos'],
    homeAdvice: 'Manter pé elevado nos momentos de descanso e evitar superfícies irregulares até recuperar equilíbrio unipodal.',
  },
  {
    id: 'guia-fascite-plantar',
    title: 'Fascite Plantar — Conduta',
    region: 'Tornozelo',
    summary: 'Alívio da dor matinal com alongamento específico e remodelamento por carga alta.',
    immediateFocus: [
      'Alongar a fáscia plantar antes de apoiar o pé no chão pela manhã.',
      'Iniciar protocolo de elevação de calcanhar com toalha sob os dedos (Rathleff).',
    ],
    recommendedExercises: ['Alongamento específico da fáscia', 'Elevação de calcanhar com toalha', 'Short Foot'],
    redFlags: ['Parestesia plantar difusa (suspeita de síndrome do túnel do tarso) ou dor noturna constante'],
    homeAdvice: 'Evitar andar descalço em pisos frios e duros; usar calçado macio ao sair da cama.',
  },
  {
    id: 'guia-auriculoterapia',
    title: 'Auriculoterapia — Guia Rápido de Aplicação',
    region: 'Auriculoterapia',
    summary: 'Higienização, triângulo cibernético (Shen Men, Rim, Simpático) e seleção de pontos segmentares.',
    immediateFocus: [
      'Realizar assepsia com álcool 70% e mapear pontos dolorosos/reativos com apalpador antes da fixação.',
      'Utilizar até 5–7 pontos por orelha, iniciando pelos pontos mestres (Shen Men, Rim e Simpático).',
      'Alternar o pavilhão auricular a cada semana dando pausa de 12–24h para a pele.',
    ],
    recommendedExercises: ['Autoestimulação suave por 20–30s (3x/dia)', 'Respiração diafragmática durante o estímulo'],
    redFlags: ['Infecção ou lesão cutânea no pavilhão auricular', 'Alergia intensa ao adesivo ou dor pulsante local'],
    homeAdvice: 'Secar a orelha com leves toques após o banho e retirar as sementes em até 5–7 dias.',
  },
  {
    id: 'guia-ventosaterapia',
    title: 'Ventosaterapia — Guia Rápido de Segurança e Conduta',
    region: 'Ventosaterapia',
    summary: 'Descompressão miofascial deslizante ou fixa combinada imediatamente com movimento ativo.',
    immediateFocus: [
      'Iniciar com sucção leve/moderada; nunca ultrapassar 8–10 minutos em ponto fixo para evitar bolhas.',
      'Posicionar ventosas sobre ventres musculares e fáscia, evitando proeminências ósseas e vasos calibrosos.',
      'Aproveitar a janela pós-ventosa para exercícios ativos de mobilidade e estabilização.',
    ],
    recommendedExercises: ['Dynamic Cupping (movimento ativo sob a ventosa)', 'Mobilidade articular + ativação imediata'],
    redFlags: ['Uso de anticoagulantes plenos, TVP, pele lesionada ou gestação (região lombar/abdominal)'],
    homeAdvice: 'Manter boa hidratação, evitar exposição solar sobre marcas recentes e não estranhar manchas transitórias (3–7 dias).',
  },
  {
    id: 'guia-cone-hindu',
    title: 'Cone Hindu — Guia Rápido e Biossegurança',
    region: 'Cone Hindu',
    summary: 'Protocolo seguro de aplicação auricular bilateral com triagem otológica rigorosa prévia.',
    immediateFocus: [
      'Confirmar ausência de perfuração timpânica, otite ativa, secreção ou cirurgia otológica recente.',
      'Utilizar barreira protetora ignífuga, toalha úmida e recipiente com água sempre ao alcance.',
      'Associar drenagem facial/cervical suave e respiração nasal após o procedimento.',
    ],
    recommendedExercises: ['Respiração nasal diafragmática (3x5 ciclos)', 'Relaxamento mandibular e cervical suave'],
    redFlags: ['Otalgia aguda, febre, secreção auricular, perfuração timpânica ou vertigem súbita'],
    homeAdvice: 'Evitar vento frio direto e entrada de água no ouvido nas primeiras 12 horas após a sessão.',
  },
  {
    id: 'guia-fisio-respiratoria',
    title: 'Fisioterapia Respiratória — Guia Rápido',
    region: 'Fisioterapia Respiratória',
    summary: 'Monitoramento de SpO₂ e ausculta, higiene brônquica eficaz (CATR/ELTGOL) e controle de dispneia.',
    immediateFocus: [
      'Avaliar SpO₂, frequência respiratória, Escala de Borg e ausculta pulmonar antes e após cada conduta.',
      'Priorizar Ciclo Ativo da Respiração (CATR), ELTGOL e Huffing para desobstrução com menor fadiga.',
      'Aplicar freno labial e treino inspiratório progressivo em pacientes com dispneia aos esforços.',
    ],
    recommendedExercises: ['Freno labial (expiração 1:2)', 'Ciclo Ativo da Respiração + Huffing', 'Caminhada monitorada (Borg 3–4)'],
    redFlags: ['Dessaturação persistente (<90% ou <88% em DPOC), hemoptise ativa, dor torácica súbita ou esforço respiratório grave'],
    homeAdvice: 'Manter hidratação adequada (se liberado), realizar padrões respiratórios 2x/dia e observar mudanças na secreção.',
  },
  {
    id: 'guia-reab-vestibular',
    title: 'Reabilitação Vestibular — Guia Rápido',
    region: 'Reabilitação Vestibular',
    summary: 'Diferenciar VPPB (reposicionamento) de hipofunção vestibular (adaptação RVO e equilíbrio).',
    immediateFocus: [
      'Triar sinais centrais antes de qualquer manobra; executar Dix-Hallpike e Supine Roll Test para confirmar VPPB.',
      'Em VPPB de canal posterior: Manobra de Epley; em hipofunção: iniciar RVO x1 precocemente.',
      'Dosar exercícios gerando tontura leve/moderada que cessa em até 20 minutos.',
    ],
    recommendedExercises: ['RVO x1 horizontal e vertical (3x30–60s)', 'Equilíbrio semi-tandem/espuma', 'Marcha com giro de cabeça'],
    redFlags: ['Diplopia, disartria, disfagia, fraqueza facial/membros, cefaleia súbita intensa ou incapacidade de ficar em pé (suspeita central)'],
    homeAdvice: 'Realizar os exercícios de olhar prescritos diariamente em local seguro com apoio próximo.',
  },
];

export const EXERCISES_LIBRARY: ExerciseItem[] = [
  {
    id: 'ex-bird-dog',
    name: 'Bird-Dog',
    region: 'Coluna',
    category: 'Estabilidade',
    objective: 'Estabilização lombopélvica, controle antirotacional e ativação de multífidos e glúteo máximo.',
    execution: 'Em quatro apoios, alinhar punhos sob ombros e joelhos sob quadris. Ativar levemente o abdômen mantendo a coluna neutra. Estender simultaneamente o braço direito e a perna esquerda sem girar a pelve nem hiperestender a lombar. Sustentar 3 segundos e retornar com controle.',
    dosage: '3 séries de 8–10 repetições por lado · Pausa 45s',
    progression: 'Sustentar 5–8s no topo ou realizar com faixa elástica leve nos pés.',
  },
  {
    id: 'ex-dead-bug',
    name: 'Dead Bug',
    region: 'Coluna',
    category: 'Estabilidade',
    objective: 'Ativação profunda do transverso abdominal e estabilidade anterior do tronco sem sobrecarga compressiva.',
    execution: 'Em decúbito dorsal, quadris e joelhos fletidos a 90° e braços estendidos em direção ao teto. Pressionar suavemente a lombar contra o colchonete. Estender lentamente a perna direita e o braço esquerdo mantendo a lombar estável. Retornar à posição inicial expirando suavemente.',
    dosage: '3 séries de 8 repetições alternadas por lado · Ritmo lento',
    progression: 'Aproximar mais o calcanhar do solo ou segurar anilha leve entre as mãos.',
  },
  {
    id: 'ex-ponte-glutea',
    name: 'Ponte Glútea (Bridge)',
    region: 'Coluna',
    category: 'Fortalecimento',
    objective: 'Fortalecimento de glúteo máximo, isquiotibiais e controle da extensão do quadril.',
    execution: 'Deitado em decúbito dorsal, joelhos flexionados e pés apoiados na largura do quadril. Contrair glúteos e elevar a pelve até formar uma linha reta entre ombros, quadris e joelhos sem arquear excessivamente a lombar. Segurar 2 segundos no topo e descer devagar.',
    dosage: '3 séries de 12–15 repetições · 2s isometria no topo',
    progression: 'Evoluir para Ponte Glútea Unilateral ou com mini-band acima dos joelhos.',
  },
  {
    id: 'ex-chin-tuck',
    name: 'Retração Cervical (Chin Tuck)',
    region: 'Coluna',
    category: 'Estabilidade',
    objective: 'Ativação dos flexores cervicais profundos e correção da anteriorização cefálica.',
    execution: 'Deitado de costas (ou sentado ereto), olhar fixo à frente. Realizar um suave movimento de levar o queixo para trás (como fazer um leve "queixo duplo"), alongando a nuca sem inclinar a cabeça para cima nem tensionar a parte anterior do pescoço. Sustentar 5 segundos.',
    dosage: '3 séries de 10 repetições · 5s de sustentação',
    progression: 'Elevar a cabeça 1 cm do apoio mantendo a retração (flexão craniocervical).',
  },
  {
    id: 'ex-cat-cow',
    name: 'Mobilidade Toracolombar (Gato-Camelo)',
    region: 'Coluna',
    category: 'Mobilidade',
    objective: 'Lubrificação articular vertebral, redução de rigidez matinal e dissociação lombopélvica.',
    execution: 'Em quatro apoios, inspirar suavemente arqueando a coluna e abrindo o peito em extensão confortável. Expirar empurrando o chão com as mãos e arredondando suavemente as costas em flexão. Executar movimentos lentos e fluidos sem forçar dor.',
    dosage: '2 séries de 10–12 ciclos respiratórios lentos',
    progression: 'Segmentar o movimento iniciando exclusivamente pela pelve ou pela torácica.',
  },
  {
    id: 'ex-codman',
    name: 'Exercício Pendular de Codman',
    region: 'Ombro',
    category: 'Mobilidade',
    objective: 'Descompressão suave do espaço subacromial e mobilidade passiva na fase dolorosa.',
    execution: 'Em pé, inclinar o tronco à frente apoiando a mão sadia em uma mesa ou cadeira. Deixar o braço afetado completamente relaxado e pendente. Usar o balanço suave do corpo para gerar pequenos círculos horários, anti-horários e movimentos ântero-posteriores sem contrair ativamente o ombro.',
    dosage: '2 minutos por direção · 2 a 3 vezes ao dia',
    progression: 'Transicionar para elevação ativo-assistida com bastão assim que a dor permitir.',
  },
  {
    id: 'ex-rotacao-externa-elastico',
    name: 'Rotação Externa com Faixa Elástica',
    region: 'Ombro',
    category: 'Fortalecimento',
    objective: 'Fortalecimento específico de infraespinhal e redondo menor (manguito rotador posterior).',
    execution: 'Em pé, cotovelo fletido a 90° junto ao tronco com uma pequena toalha enrolada entre o braço e a costela. Segurar a faixa elástica presa lateralmente e girar o antebraço para fora mantendo a escápula encaixada e o punho neutro. Retornar lentamente em 3 segundos.',
    dosage: '3 séries de 12–15 repetições · Ritmo 2-1-3',
    progression: 'Aumentar resistência da faixa ou evoluir para rotação externa em 90° de abdução.',
  },
  {
    id: 'ex-wall-slides',
    name: 'Wall Slides (Deslizamento na Parede)',
    region: 'Ombro',
    category: 'Estabilidade',
    objective: 'Ativação de serrátil anterior, rotação superior escapular e controle do ritmo escapuloumeral.',
    execution: 'Em pé de frente para a parede, antebraços apoiados na largura dos ombros (opcional: faixa elástica leve nos punhos). Empurrar suavemente a parede ativando a escápula e deslizar os antebraços para cima até a altura tolerada sem encolher os ombros em direção às orelhas.',
    dosage: '3 séries de 10 repetições controladas',
    progression: 'Adicionar pequena retirada dos braços da parede no topo do movimento.',
  },
  {
    id: 'ex-excentrico-punho',
    name: 'Excêntrico de Extensores de Punho',
    region: 'Cotovelo',
    category: 'Força',
    objective: 'Remodelamento tendíneo na epicondilite lateral e aumento da tolerância à preensão.',
    execution: 'Sentado com o antebraço apoiado sobre a coxa ou mesa, punho para fora da borda com a palma voltada para baixo segurando um haltere leve (0,5–2 kg). Usar a mão oposta para ajudar a elevar o punho em extensão e, em seguida, descer lentamente usando apenas o braço afetado em 4 segundos.',
    dosage: '3 séries de 15 repetições · 4s fase excêntrica',
    progression: 'Aumentar carga gradualmente em 0,5 kg quando EVA ≤ 2/10.',
  },
  {
    id: 'ex-isometria-quadriceps',
    name: 'Isometria de Quadríceps',
    region: 'Joelho',
    category: 'Força',
    objective: 'Reativação neuromuscular do quadríceps (especialmente VMO) sem estresse compressivo articular.',
    execution: 'Sentado ou deitado com a perna estendida e uma pequena toalha enrolada abaixo do joelho. Pressionar firmemente o joelho contra a toalha contraindo a parte anterior da coxa e puxando a ponta do pé para si. Manter a contração firme por 5 a 10 segundos e relaxar.',
    dosage: '3 séries de 12 repetições · 6–10s de sustentação',
    progression: 'Evoluir para Elevação da Perna Reta (SLR) e mini-agachamento.',
  },
  {
    id: 'ex-slr',
    name: 'Elevação da Perna Reta (SLR)',
    region: 'Joelho',
    category: 'Fortalecimento',
    objective: 'Fortalecimento de quadríceps e flexores de quadril sem flexão sob carga no joelho.',
    execution: 'Deitado em decúbito dorsal, perna contralateral fletida com pé apoiado para estabilizar a pelve. Travar completamente o joelho da perna afetada em extensão (0°), contrair o quadríceps e elevar o membro estendido até a altura do joelho oposto. Descer lentamente sem perder a extensão.',
    dosage: '3 séries de 12–15 repetições · Controle excêntrico',
    progression: 'Adicionar caneleira leve (1–2 kg) quando não houver nenhum atraso extensor.',
  },
  {
    id: 'ex-step-down',
    name: 'Step-Down Anterior Controlado',
    region: 'Joelho',
    category: 'Propriocepção',
    objective: 'Controle excêntrico do quadríceps e alinhamento do valgo dinâmico em tarefas funcionais de escada.',
    execution: 'Em pé sobre um degrau baixo (10–15 cm), apoiado apenas na perna afetada. Flexionar lentamente o joelho de apoio mantendo a patela alinhada com o segundo dedo do pé e a pelve nivelada, até tocar levemente o calcanhar oposto no chão. Retornar à posição inicial.',
    dosage: '3 séries de 10 repetições por lado · 3s descida',
    progression: 'Aumentar altura do degrau para 20 cm ou segurar halteres leves.',
  },
  {
    id: 'ex-treino-patelar-spanish',
    name: 'Spanish Squat Isométrico',
    region: 'Joelho',
    category: 'Força',
    objective: 'Analgesia e carga direcionada ao tendão patelar com menor estresse patelofemoral.',
    execution: 'Passar uma cinta rígida atrás dos joelhos presa a um ponto fixo à frente. Afastar-se até tensionar a cinta e agachar mantendo as tíbias verticais e o tronco ereto até cerca de 60–70° de flexão de joelho. Sustentar a posição isométrica firme.',
    dosage: '5 séries de 45 segundos · 2 minutos de descanso',
    progression: 'Segurar carga junto ao peito (goblet) durante a sustentação.',
  },
  {
    id: 'ex-clam-shell',
    name: 'Clam Shell (Ostra)',
    region: 'Quadril',
    category: 'Fortalecimento',
    objective: 'Fortalecimento de glúteo médio e rotadores externos do quadril sem sobrecarga axial.',
    execution: 'Deitado de lado com quadris fletidos a 45° e joelhos a 90°, pés unidos e coluna alinhada. Manter os pés encostados e abrir o joelho de cima contraindo o glúteo lateral sem deixar a pelve girar para trás. Sustentar 2 segundos no topo e retornar lentamente.',
    dosage: '3 séries de 15 repetições por lado',
    progression: 'Colocar mini-band elástica logo acima dos joelhos.',
  },
  {
    id: 'ex-mobilizacao-quadril-9090',
    name: 'Mobilidade Articular do Quadril (90/90)',
    region: 'Quadril',
    category: 'Mobilidade',
    objective: 'Restaurar rotação interna e externa do quadril reduzindo compensações lombares e no joelho.',
    execution: 'Sentado no colchonete com a perna da frente em rotação externa (joelho a 90°) e a de trás em rotação interna (joelho a 90°). Manter a coluna ereta e alternar lentamente os joelhos de um lado para o outro controlando o movimento pelo quadril.',
    dosage: '2 séries de 8–10 transições lentas',
    progression: 'Executar sem apoiar as mãos no chão.',
  },
  {
    id: 'ex-alongamento-flexores-quadril',
    name: 'Alongamento de Flexores do Quadril',
    region: 'Quadril',
    category: 'Alongamento',
    objective: 'Ganhar extensibilidade de iliopsoas e reto femoral reduzindo hiperlordose lombar.',
    execution: 'Em posição semiajoelhada (um joelho apoiado em almofada, pé oposto à frente). Realizar uma contração suave do glúteo do lado ajoelhado (retroversão pélvica) e avançar levemente o quadril à frente até sentir alongamento anterior na coxa/virilha sem arquear a lombar.',
    dosage: '3 séries de 30–40 segundos por lado',
    progression: 'Elevar o braço ipsilateral e inclinar levemente o tronco para o lado oposto.',
  },
  {
    id: 'ex-knee-to-wall',
    name: 'Mobilidade de Dorsiflexão (Knee-to-Wall)',
    region: 'Tornozelo',
    category: 'Mobilidade',
    objective: 'Recuperar amplitude de dorsiflexão talocrural pós-entorse e reduzir sobrecarga no joelho/fáscia.',
    execution: 'Em pé de frente para a parede, pé afetado a 6–10 cm de distância. Avançar o joelho em direção à parede alinhado sobre o segundo dedo do pé, mantendo o calcanhar firmemente colado ao chão. Retornar e repetir de forma ritmada.',
    dosage: '3 séries de 15 repetições controladas',
    progression: 'Afastar gradualmente a ponta do pé da parede à medida que a ADM aumenta.',
  },
  {
    id: 'ex-rathleff',
    name: 'Elevação de Calcanhar com Toalha (Rathleff)',
    region: 'Tornozelo',
    category: 'Força',
    objective: 'Treino de carga alta para remodelamento da fáscia plantar e fortalecimento do tríceps sural.',
    execution: 'Em pé sobre um degrau com uma toalha enrolada sob os dedos do pé afetado para manter os dedos em dorsiflexão (mecanismo de windlass). Subir na ponta do pé em 3 segundos, sustentar 2 segundos no topo e descer lentamente em 3 segundos.',
    dosage: '3 séries de 12 repetições em dias alternados',
    progression: 'Após 2 semanas, executar unilateral e evoluir com mochila leve (4x8–10).',
  },
  {
    id: 'ex-short-foot',
    name: 'Short Foot (Ativação do Arco Plantar)',
    region: 'Tornozelo',
    category: 'Propriocepção',
    objective: 'Fortalecimento da musculatura intrínseca do pé e controle dinâmico da pronação.',
    execution: 'Sentado (ou em pé) descalço, pés apoiados no chão. Tentar "encurtar" o pé puxando a base do dedão em direção ao calcanhar para elevar o arco plantar medial, sem dobrar/enrolar os dedos. Sustentar 5 segundos e relaxar.',
    dosage: '3 séries de 10 repetições · 5s de sustentação',
    progression: 'Executar em apoio unipodal mantendo o arco ativo.',
  },
  {
    id: 'ex-deslizamento-mediano',
    name: 'Deslizamento Tendíneo e Neural (Punho/Mão)',
    region: 'Mão',
    category: 'Mobilidade',
    objective: 'Reduzir aderências e melhorar excursão dos flexores dos dedos e do nervo mediano no túnel do carpo.',
    execution: 'Com o punho neutro, passar suavemente pelas 5 posições dos dedos: mão reta → gancho (IFP/IFD fletidas) → punho reto (MF/IFP fletidas) → mesa (MF a 90°) → punho fechado completo. Sustentar 3 segundos em cada posição sem forçar dor.',
    dosage: '3 séries de 8–10 ciclos · 2x ao dia',
    progression: 'Combinar com sliders suaves do nervo mediano em membro superior.',
  },
  {
    id: 'ex-wall-angels',
    name: 'Wall Angels (Mobilidade e Controle Postural)',
    region: 'Postural',
    category: 'Mobilidade',
    objective: 'Ativar extensores torácicos e trapézio inferior enquanto alonga cadeia anterior do ombro.',
    execution: 'Encostar cabeça, costas e pelve na parede com os pés a 15 cm à frente e joelhos levemente fletidos. Posicionar braços em "W" encostando dorso das mãos e cotovelos na parede. Deslizar lentamente os braços para cima em "Y" sem desencostar a lombar excessivamente.',
    dosage: '3 séries de 10 repetições lentas',
    progression: 'Aproximar mais os pés da parede mantendo contato dos punhos.',
  },
  {
    id: 'ex-ytw-escapular',
    name: 'Série Escapular Y-T-W',
    region: 'Postural',
    category: 'Fortalecimento',
    objective: 'Fortalecimento de trapézio médio, trapézio inferior e romboides para sustentação postural.',
    execution: 'Em decúbito ventral (ou inclinado sobre bola/banco), manter pescoço alinhado olhando para baixo. Elevar os braços estendidos formando as letras Y (polegares para cima), T (abdução a 90°) e W (cotovelos fletidos retraindo escápulas), pausando 2 segundos no topo de cada letra.',
    dosage: '3 séries de 8 repetições em cada letra',
    progression: 'Adicionar halteres leves de 0,5 a 1,5 kg.',
  },
  {
    id: 'ex-auriculo-autoestimulo',
    name: 'Autoestimulação Auricular + Respiração 4-6',
    region: 'Auriculoterapia',
    category: 'Estabilidade',
    objective: 'Potencializar o efeito neuromodulador dos pontos auriculares (Shen Men, Rim e ponto alvo) em domicílio.',
    execution: 'Com as mãos limpas, pressionar suavemente cada semente/esfera auricular com a ponta dos dedos polegar e indicador, mantendo pressão firme e confortável sem causar dor aguda, enquanto inspira pelo nariz em 4 segundos e expira lentamente em 6 segundos.',
    dosage: '20 a 30 segundos por ponto · 3 vezes ao dia',
    progression: 'Realizar antes de momentos de maior tensão laboral ou 20 minutos antes de dormir.',
  },
  {
    id: 'ex-ventosa-mobilidade-dinamica',
    name: 'Mobilidade Ativa Pós-Ventosa (Torácica e Escapular)',
    region: 'Ventosaterapia',
    category: 'Mobilidade',
    objective: 'Consolidar o ganho de deslizamento miofascial e amplitude de movimento na janela analgésica pós-ventosaterapia.',
    execution: 'Logo após a retirada das ventosas (ou com copos leves posicionados em Dynamic Cupping), realizar rotações torácicas lentas em livro aberto e elevação controlada dos braços mantendo respiração fluida e sem compensação cervical.',
    dosage: '2 séries de 10 repetições lentas por lado',
    progression: 'Evoluir imediatamente para exercícios de ativação escapular ou core com faixa elástica.',
  },
  {
    id: 'ex-cone-respiracao-nasal',
    name: 'Respiração Nasal Diafragmática + Relaxamento de ATM',
    region: 'Cone Hindu',
    category: 'Mobilidade',
    objective: 'Prolongar o conforto respiratório nasal, reduzir tensão craniofacial e induzir relaxamento parassimpático pós-Cone Hindu.',
    execution: 'Sentado ou deitado confortavelmente com a ponta da língua apoiada suavemente no céu da boca (dentes desencostados). Inspirar de forma lenta e silenciosa pelo nariz expandindo suavemente o abdômen por 4 segundos e expirar de maneira relaxada por 6 segundos.',
    dosage: '3 séries de 5 ciclos respiratórios lentos · 1–2x ao dia',
    progression: 'Associar abertura suave e controlada da mandíbula sem estalos (2x8) antes do sono.',
  },
  {
    id: 'ex-resp-freno-labial',
    name: 'Respiração Diafragmática com Freno Labial',
    region: 'Fisioterapia Respiratória',
    category: 'Mobilidade',
    objective: 'Reduzir dispneia, prevenir colapso expiratório das pequenas vias aéreas e diminuir hiperinsuflação dinâmica.',
    execution: 'Sentado com tronco relaxado e uma mão sobre o abdômen. Inspirar pelo nariz durante 2 segundos sentindo o abdômen expandir. Semicerrar os lábios (como se fosse apagar uma vela suavemente) e expirar de forma contínua e controlada por 4 a 6 segundos.',
    dosage: '3 séries de 8–10 ciclos · Pausas livres conforme conforto',
    progression: 'Aplicar o ritmo de freno labial durante caminhadas, subidas de escada e AVDs.',
  },
  {
    id: 'ex-resp-ciclo-ativo',
    name: 'Ciclo Ativo da Respiração (CATR + Huffing)',
    region: 'Fisioterapia Respiratória',
    category: 'Força',
    objective: 'Mobilizar e eliminar secreções brônquicas com menor esforço e menor risco de broncoespasmo.',
    execution: '1) Controle respiratório calmo (4–6 respirações). 2) Três a quatro inspirações profundas lentas com pausa de 3 segundos no topo (expansão torácica). 3) Uma a duas expirações forçadas com a glote aberta — "Huffing" (como embaçar um espelho) para deslocar a secreção até vias centrais.',
    dosage: '3 a 4 ciclos completos (10–15 min) · 1 a 2x/dia se secretivo',
    progression: 'Ajustar volume pulmonar do huffing (médio para secreção distal, alto para secreção proximal).',
  },
  {
    id: 'ex-vestibular-rvo-x1',
    name: 'Estabilização do Olhar — RVO x1',
    region: 'Reabilitação Vestibular',
    category: 'Propriocepção',
    objective: 'Estimular adaptação do reflexo vestíbulo-ocular (RVO), reduzindo oscilopsia e tontura aos movimentos da cabeça.',
    execution: 'Segurar um cartão com uma letra nítida (ex: letra "E") na altura dos olhos, a um braço de distância. Manter os olhos fixos e focados na letra enquanto gira a cabeça rapidamente para os lados (horizontal) e depois para cima e para baixo (vertical), mantendo a letra sempre nítida.',
    dosage: '3 séries de 30–60 segundos em cada plano · 3x ao dia',
    progression: 'Executar em pé (base estreita ou espuma) e evoluir para RVO x2 (alvo movendo em sentido oposto à cabeça).',
  },
  {
    id: 'ex-vestibular-marcha-cabeca',
    name: 'Marcha com Rotação Cefálica e Equilíbrio Dinâmico',
    region: 'Reabilitação Vestibular',
    category: 'Propriocepção',
    objective: 'Integrar sistema vestibular, visão e propriocepção durante a deambulação para prevenção de quedas.',
    execution: 'Em corredor livre e seguro, caminhar em linha reta em ritmo constante enquanto gira suavemente a cabeça para a direita e para a esquerda a cada 2 passos, mantendo o trajeto alinhado. Repetir movimentando a cabeça para cima e para baixo.',
    dosage: '3 passagens de 10–15 metros por direção',
    progression: 'Reduzir base de marcha (tandem), variar velocidade ou adicionar tarefa cognitiva simples.',
  },
];

export const SPECIAL_TESTS: SpecialTest[] = [
  {
    id: 'teste-lasegue',
    name: 'Teste de Lasègue (SLR)',
    region: 'Coluna',
    structure: 'Raízes nervosas lombares (L4–S1) e nervo ciático',
    positioning: 'Paciente em decúbito dorsal, membros inferiores estendidos e relaxados.',
    execution: 'Com o joelho totalmente estendido, elevar passivamente a perna do paciente fletindo o quadril até reprodução dos sintomas ou 70°. Pode-se associar dorsiflexão do tornozelo (Bragard) para sensibilizar.',
    positiveFinding: 'Reprodução de dor radicular irradiada abaixo do joelho entre 30° e 70° de elevação.',
    clinicalNote: 'Alta sensibilidade para hérnia discal lombar; o teste cruzado (perna contralateral) possui alta especificidade.',
  },
  {
    id: 'teste-slump',
    name: 'Teste de Slump',
    region: 'Coluna',
    structure: 'Mecanossensibilidade neural neuromeníngea (dura-máter e nervo ciático)',
    positioning: 'Paciente sentado na borda da maca com as mãos atrás das costas.',
    execution: 'Solicitar flexão toracolombar (encurvar) → flexão cervical → extensão do joelho → dorsiflexão do tornozelo. Avaliar se estender a cervical alivia imediatamente os sintomas na perna.',
    positiveFinding: 'Reprodução dos sintomas neurológicos do paciente que reduzem ao liberar a flexão cervical.',
    clinicalNote: 'Excelente diferenciação entre tensão neural e encurtamento muscular de isquiotibiais.',
  },
  {
    id: 'teste-spurling',
    name: 'Teste de Spurling',
    region: 'Coluna',
    structure: 'Raízes nervosas cervicais / compressão foraminal',
    positioning: 'Paciente sentado com coluna ereta.',
    execution: 'Realizar leve extensão cervical, inclinação lateral e rotação para o lado sintomático, aplicando compressão axial suave no topo da cabeça.',
    positiveFinding: 'Reprodução de dor ou parestesia irradiada para o membro superior ipsilateral no dermátomo correspondente.',
    clinicalNote: 'Alta especificidade para radiculopatia cervical; executar com cautela e sem força excessiva.',
  },
  {
    id: 'teste-neer',
    name: 'Teste de Neer',
    region: 'Ombro',
    structure: 'Espaço subacromial / tendão do supraespinhal',
    positioning: 'Paciente sentado ou em pé; terapeuta posicionado lateralmente.',
    execution: 'Estabilizar a escápula com uma mão para impedir rotação superior e elevar passivamente o braço em flexão máxima com rotação interna.',
    positiveFinding: 'Dor localizada na região anterolateral/subacromial do ombro próxima ao final do arco.',
    clinicalNote: 'Utilizar em conjunto com Hawkins-Kennedy e arco doloroso (cluster diagnóstico).',
  },
  {
    id: 'teste-hawkins',
    name: 'Teste de Hawkins-Kennedy',
    region: 'Ombro',
    structure: 'Tendão do supraespinhal e bursa subacromial',
    positioning: 'Paciente sentado ou em pé.',
    execution: 'Posicionar o ombro em 90° de flexão anterior e o cotovelo em 90° de flexão. Realizar rotação interna passiva suave do úmero.',
    positiveFinding: 'Dor na face anterolateral do ombro durante a rotação interna.',
    clinicalNote: 'Boa sensibilidade para síndrome da dor subacromial.',
  },
  {
    id: 'teste-jobe',
    name: 'Teste de Jobe (Empty Can)',
    region: 'Ombro',
    structure: 'Músculo e tendão do supraespinhal',
    positioning: 'Paciente em pé ou sentado.',
    execution: 'Elevar os braços a 90° no plano da escápula (30° à frente do plano frontal) com rotação interna (polegares apontando para baixo). Aplicar resistência para baixo nos antebraços.',
    positiveFinding: 'Dor ou fraqueza significativa comparada ao lado contralateral.',
    clinicalNote: 'Comparar com o teste "Full Can" (polegares para cima) para avaliar se a dor diminui com menor pinçamento.',
  },
  {
    id: 'teste-apreensao',
    name: 'Teste de Apreensão Anterior e Recolocação',
    region: 'Ombro',
    structure: 'Complexo capsulolabral anterior / instabilidade glenoumeral',
    positioning: 'Paciente em decúbito dorsal próximo à borda da maca.',
    execution: 'Abduzir o ombro a 90° com cotovelo a 90° e realizar rotação externa passiva progressiva. Se houver apreensão, aplicar força posterior na cabeça umeral (recolocação de Jobe).',
    positiveFinding: 'Sensação de apreensão/medo de luxação (não apenas dor isolada), que alivia na manobra de recolocação.',
    clinicalNote: 'Alta especificidade para instabilidade anterior quando o critério positivo é apreensão verdadeira.',
  },
  {
    id: 'teste-cozen',
    name: 'Teste de Cozen',
    region: 'Cotovelo',
    structure: 'Tendão comum dos extensores do punho (epicondilite lateral)',
    positioning: 'Paciente sentado, cotovelo em 90° de flexão e antebraço pronado.',
    execution: 'Palpar o epicôndilo lateral com uma mão enquanto solicita ao paciente estender e desviar radialmente o punho fechado contra resistência.',
    positiveFinding: 'Dor aguda e bem localizada no epicôndilo lateral do úmero.',
    clinicalNote: 'Complementar com avaliação da força de preensão indolor usando dinamômetro.',
  },
  {
    id: 'teste-lachman',
    name: 'Teste de Lachman',
    region: 'Joelho',
    structure: 'Ligamento Cruzado Anterior (LCA)',
    positioning: 'Paciente em decúbito dorsal com o joelho fletido entre 20° e 30°.',
    execution: 'Estabilizar o fêmur distal com uma mão e tracionar a tíbia proximal anteriormente com a outra mão, avaliando a translação e a qualidade do ponto final (end-feel).',
    positiveFinding: 'Translação anterior aumentada da tíbia com ponto final amolecido ou ausente comparado ao lado sadio.',
    clinicalNote: 'Padrão-ouro clínico para lesão aguda e crônica de LCA (maior sensibilidade e especificidade).',
  },
  {
    id: 'teste-mcmurray',
    name: 'Teste de McMurray',
    region: 'Joelho',
    structure: 'Menisco medial e menisco lateral',
    positioning: 'Paciente em decúbito dorsal, quadril e joelho em flexão máxima tolerada.',
    execution: 'Para menisco medial: aplicar rotação externa tibial + estresse em valgo enquanto estende o joelho. Para menisco lateral: rotação interna tibial + varo durante extensão.',
    positiveFinding: 'Dor na interlinha articular correspondente acompanhada ou não de estalido palpável.',
    clinicalNote: 'Combinar com palpação da interlinha articular e teste de Thessaly para maior acurácia.',
  },
  {
    id: 'teste-clarke',
    name: 'Sinal de Clarke / Compressão Patelofemoral',
    region: 'Joelho',
    structure: 'Cartilagem articular patelofemoral',
    positioning: 'Paciente em decúbito dorsal com joelho estendido e relaxado.',
    execution: 'Posicionar a mão suavemente na borda superior da patela exercendo leve pressão inferior e solicitar ao paciente contrair suavemente o quadríceps.',
    positiveFinding: 'Reprodução de dor retropatelar que impede manutenção da contração.',
    clinicalNote: 'Interpretar com cautela devido a falsos positivos; valorizar sempre o contexto funcional (escadas/agachamento).',
  },
  {
    id: 'teste-faber',
    name: 'Teste de FABER (Patrick)',
    region: 'Quadril',
    structure: 'Articulação coxofemoral e articulação sacroilíaca',
    positioning: 'Paciente em decúbito dorsal.',
    execution: 'Posicionar o tornozelo do membro avaliado sobre o joelho contralateral (posição de "4": flexão, abdução e rotação externa). Estabilizar a EIAS oposta e aplicar leve pressão no joelho fletido.',
    positiveFinding: 'Dor inguinal anterior sugere disfunção intra-articular do quadril; dor posterior sugere envolvimento sacroilíaco.',
    clinicalNote: 'Observar também assimetria na distância do joelho até a maca.',
  },
  {
    id: 'teste-fadir',
    name: 'Teste de FADIR (Pinçamento Anterior)',
    region: 'Quadril',
    structure: 'Lábio acetabular anterior / Impacto Femoroacetabular (IFA)',
    positioning: 'Paciente em decúbito dorsal.',
    execution: 'Fletir passivamente o quadril a 90°, associar adução e rotação interna progressivas.',
    positiveFinding: 'Reprodução da dor profunda na região inguinal anterior ou em "sinal do C".',
    clinicalNote: 'Alta sensibilidade para triagem de impacto femoroacetabular e lesões labrais.',
  },
  {
    id: 'teste-gaveta-tornozelo',
    name: 'Gaveta Anterior do Tornozelo',
    region: 'Tornozelo',
    structure: 'Ligamento Talofibular Anterior (LTFA)',
    positioning: 'Paciente sentado com a perna pendente e tornozelo em 10–15° de flexão plantar.',
    execution: 'Estabilizar a tíbia distal com uma mão e segurar o calcâneo com a outra, puxando o pé anteriormente.',
    positiveFinding: 'Translação anterior excessiva do tálus, sensação de vazio ou sinal de sucção anterolateral.',
    clinicalNote: 'Melhor acurácia diagnóstica quando realizado entre 4 e 7 dias pós-entorse (após redução do espasmo agudo).',
  },
  {
    id: 'teste-phalen',
    name: 'Teste de Phalen',
    region: 'Mão',
    structure: 'Nervo mediano no túnel do carpo',
    positioning: 'Paciente sentado ou em pé.',
    execution: 'Encostar o dorso de ambas as mãos mantendo os punhos em flexão máxima por até 60 segundos.',
    positiveFinding: 'Reprodução de parestesia ou dormência no território do nervo mediano (polegar, indicador, médio e metade radial do anelar).',
    clinicalNote: 'Anotar o tempo em segundos até o início dos sintomas para acompanhar evolução clínica.',
  },
  {
    id: 'teste-tinel',
    name: 'Sinal de Tinel no Punho',
    region: 'Mão',
    structure: 'Nervo mediano no túnel do carpo',
    positioning: 'Paciente sentado com antebraço em supinação apoiado.',
    execution: 'Percutir suavemente com a ponta dos dedos ou martelo de reflexos sobre o retináculo dos flexores na face volar do punho.',
    positiveFinding: 'Sensação de choque elétrico ou formigamento irradiado para os dedos inervados pelo mediano.',
    clinicalNote: 'Alta especificidade quando associado ao teste de Phalen e história de parestesia noturna.',
  },
];

export const NDI_SECTIONS: NdiSection[] = [
  {
    id: 1,
    title: '1. Intensidade da Dor',
    options: [
      { score: 0, text: 'Não tenho dor no momento.' },
      { score: 1, text: 'A dor é muito leve no momento.' },
      { score: 2, text: 'A dor é moderada no momento.' },
      { score: 3, text: 'A dor é razoavelmente forte no momento.' },
      { score: 4, text: 'A dor é muito forte no momento.' },
      { score: 5, text: 'A dor é a pior imaginável no momento.' },
    ],
  },
  {
    id: 2,
    title: '2. Cuidados Pessoais (Vestir-se, tomar banho, etc.)',
    options: [
      { score: 0, text: 'Posso cuidar de mim normalmente sem provocar dor extra.' },
      { score: 1, text: 'Posso cuidar de mim normalmente, mas isso provoca dor extra.' },
      { score: 2, text: 'É doloroso cuidar de mim e sou lento e cuidadoso.' },
      { score: 3, text: 'Preciso de alguma ajuda, mas consigo fazer a maioria dos meus cuidados.' },
      { score: 4, text: 'Preciso de ajuda todos os dias na maioria dos aspectos do autocuidado.' },
      { score: 5, text: 'Não consigo me vestir, lavo-me com dificuldade e fico na cama.' },
    ],
  },
  {
    id: 3,
    title: '3. Levantar Objetos',
    options: [
      { score: 0, text: 'Posso levantar objetos pesados sem dor extra.' },
      { score: 1, text: 'Posso levantar objetos pesados, mas isso provoca dor extra.' },
      { score: 2, text: 'A dor me impede de levantar objetos pesados do chão, mas consigo se estiverem bem posicionados.' },
      { score: 3, text: 'A dor me impede de levantar objetos pesados, mas consigo levantar objetos leves a médios.' },
      { score: 4, text: 'Só consigo levantar objetos muito leves.' },
      { score: 5, text: 'Não consigo levantar ou carregar absolutamente nada.' },
    ],
  },
  {
    id: 4,
    title: '4. Leitura',
    options: [
      { score: 0, text: 'Posso ler o quanto eu quiser sem dor no pescoço.' },
      { score: 1, text: 'Posso ler o quanto eu quiser com dor leve no pescoço.' },
      { score: 2, text: 'Posso ler o quanto eu quiser com dor moderada no pescoço.' },
      { score: 3, text: 'Não consigo ler o quanto eu quero por causa de dor moderada no pescoço.' },
      { score: 4, text: 'Quase não consigo ler por causa de dor intensa no pescoço.' },
      { score: 5, text: 'Não consigo ler nada.' },
    ],
  },
  {
    id: 5,
    title: '5. Dores de Cabeça',
    options: [
      { score: 0, text: 'Não tenho nenhuma dor de cabeça.' },
      { score: 1, text: 'Tenho dores de cabeça leves e pouco frequentes.' },
      { score: 2, text: 'Tenho dores de cabeça moderadas e pouco frequentes.' },
      { score: 3, text: 'Tenho dores de cabeça moderadas com frequência.' },
      { score: 4, text: 'Tenho dores de cabeça fortes com frequência.' },
      { score: 5, text: 'Tenho dores de cabeça quase o tempo todo.' },
    ],
  },
  {
    id: 6,
    title: '6. Concentração',
    options: [
      { score: 0, text: 'Consigo me concentrar totalmente quando quero, sem dificuldade.' },
      { score: 1, text: 'Consigo me concentrar totalmente quando quero, com leve dificuldade.' },
      { score: 2, text: 'Tenho razoável dificuldade para me concentrar quando quero.' },
      { score: 3, text: 'Tenho muita dificuldade para me concentrar quando quero.' },
      { score: 4, text: 'Tenho extrema dificuldade para me concentrar quando quero.' },
      { score: 5, text: 'Não consigo me concentrar de forma alguma.' },
    ],
  },
  {
    id: 7,
    title: '7. Trabalho',
    options: [
      { score: 0, text: 'Posso trabalhar o quanto eu quiser.' },
      { score: 1, text: 'Só consigo fazer meu trabalho habitual, mas nada além.' },
      { score: 2, text: 'Consigo fazer a maior parte do meu trabalho habitual, mas nada além.' },
      { score: 3, text: 'Não consigo fazer meu trabalho habitual.' },
      { score: 4, text: 'Quase não consigo fazer nenhum trabalho.' },
      { score: 5, text: 'Não consigo fazer nenhum trabalho.' },
    ],
  },
  {
    id: 8,
    title: '8. Dirigir',
    options: [
      { score: 0, text: 'Posso dirigir meu carro sem nenhuma dor no pescoço.' },
      { score: 1, text: 'Posso dirigir o quanto eu quiser com dor leve no pescoço.' },
      { score: 2, text: 'Posso dirigir o quanto eu quiser com dor moderada no pescoço.' },
      { score: 3, text: 'Não consigo dirigir o quanto quero por causa de dor moderada no pescoço.' },
      { score: 4, text: 'Quase não consigo dirigir por causa de dor forte no pescoço.' },
      { score: 5, text: 'Não consigo dirigir de forma alguma.' },
    ],
  },
  {
    id: 9,
    title: '9. Sono',
    options: [
      { score: 0, text: 'Não tenho dificuldade para dormir.' },
      { score: 1, text: 'Meu sono é levemente perturbado (menos de 1 hora sem dormir).' },
      { score: 2, text: 'Meu sono é discretamente perturbado (1 a 2 horas sem dormir).' },
      { score: 3, text: 'Meu sono é moderadamente perturbado (2 a 3 horas sem dormir).' },
      { score: 4, text: 'Meu sono é muito perturbado (3 a 5 horas sem dormir).' },
      { score: 5, text: 'Meu sono é completamente perturbado (5 a 7 horas sem dormir).' },
    ],
  },
  {
    id: 10,
    title: '10. Atividades de Lazer',
    options: [
      { score: 0, text: 'Consigo participar de todas as atividades de lazer sem dor no pescoço.' },
      { score: 1, text: 'Consigo participar de todas as atividades de lazer, com alguma dor no pescoço.' },
      { score: 2, text: 'Consigo participar da maioria, mas não de todas as atividades de lazer devido à dor.' },
      { score: 3, text: 'Consigo participar de apenas algumas atividades de lazer devido à dor.' },
      { score: 4, text: 'Quase não consigo fazer atividades de lazer devido à dor.' },
      { score: 5, text: 'Não consigo fazer nenhuma atividade de lazer.' },
    ],
  },
];

export const PATIENT_MATERIALS: PatientMaterial[] = [
  {
    id: 'mat-lombar-cuidados',
    title: 'Cuidados Pós-Atendimento — Coluna Lombar',
    category: 'Orientação',
    region: 'Coluna',
    points: [
      'Evite carregar peso ou realizar flexões bruscas do tronco nas próximas 24 horas.',
      'Aplique compressa morna (calor úmido) na região lombar por 15–20 minutos se sentir tensão muscular.',
      'Mantenha caminhadas leves de 10 a 15 minutos em terreno plano; evite repouso absoluto na cama.',
      'Ao dormir de lado, utilize um travesseiro entre os joelhos para manter o alinhamento da pelve.',
      'Sente-se com apoio lombar e levante-se a cada 45–50 minutos para movimentar o corpo.',
      'Procure contato imediato caso surja formigamento novo nas pernas ou perda de força.',
    ],
    defaultNote: 'Realizar pausas ativas no trabalho e manter hidratação adequada.',
  },
  {
    id: 'mat-lombar-exercicios',
    title: 'Exercícios Domiciliares — Coluna Lombar',
    category: 'Exercícios',
    region: 'Coluna',
    points: [
      'Basculação pélvica deitado: 2 séries de 10 repetições lentas com respiração calma.',
      'Mobilidade Gato-Camelo em 4 apoios: 2 séries de 10 ciclos dentro da amplitude confortável.',
      'Ponte glútea: 3 séries de 12 repetições, segurando 2 segundos no topo.',
      'Bird-Dog (perdigueiro): 3 séries de 8 repetições por lado mantendo o tronco firme.',
      'Frequência recomendada: 4 a 5 vezes por semana, interrompendo se houver dor irradiada.',
    ],
    defaultNote: 'Executar preferencialmente em superfície firme (tapete ou colchonete).',
  },
  {
    id: 'mat-cervical-cuidados',
    title: 'Cuidados — Cervicalgia e Higiene Postural',
    category: 'Orientação',
    region: 'Coluna',
    points: [
      'Ajuste a tela do computador na altura dos olhos para evitar inclinar a cabeça para baixo.',
      'Eleve o celular mais próximo à linha do olhar ao ler mensagens longas.',
      'Evite dormir de bruços; prefira travesseiro que preencha o espaço entre o ombro e a cabeça.',
      'Faça pausas de 2 minutos a cada 50 minutos para soltar os ombros e girar suavemente o pescoço.',
      'Aplique calor morno na região de trapézio superior por 15 minutos ao final do dia, se necessário.',
    ],
    defaultNote: 'Evitar segurar o telefone entre o ombro e a orelha durante ligações.',
  },
  {
    id: 'mat-cervical-exercicios',
    title: 'Exercícios Domiciliares — Coluna Cervical',
    category: 'Exercícios',
    region: 'Coluna',
    points: [
      'Retração cervical (Chin Tuck): 3 séries de 10 repetições, segurando 5 segundos.',
      'Alongamento suave de trapézio superior: 2 séries de 30 segundos para cada lado.',
      'Rotação torácica sentado ou deitado de lado: 2 séries de 10 repetições por lado.',
      'Retração escapular (juntar as escápulas sem elevar os ombros): 3 séries de 12 repetições.',
    ],
    defaultNote: 'Nunca force estalos no pescoço; movimentos devem ser lentos e indolores.',
  },
  {
    id: 'mat-lca-cuidados',
    title: 'Cuidados — Pós-Operatório de LCA (Joelho)',
    category: 'Pós-Operatório',
    region: 'Joelho',
    points: [
      'Aplique gelo envolvido em pano úmido por 15–20 minutos, 3 a 4 vezes ao dia, com a perna elevada.',
      'NUNCA coloque travesseiro dobrado diretamente atrás do joelho; apoie sempre sob o calcanhar para estimular extensão total.',
      'Respeite rigorosamente o uso das muletas e a descarga de peso orientada pela equipe cirúrgica.',
      'Mantenha o curativo limpo e seco; observe sinais de alerta (calor excessivo, vermelhidão crescente, febre ou dor intensa na panturrilha).',
      'Realize os exercícios de bomba de tornozelo e isometria de quadríceps diariamente conforme prescrição.',
    ],
    defaultNote: 'Trazer exames e orientações médicas atualizadas na próxima sessão.',
  },
  {
    id: 'mat-lca-exercicios',
    title: 'Exercícios Iniciais — Pós-OP LCA',
    category: 'Exercícios',
    region: 'Joelho',
    points: [
      'Bomba de tornozelo (puxar e empurrar os pés): 20 repetições a cada 2 horas acordado.',
      'Extensão passiva com apoio no calcanhar: manter 5 minutos, 3 vezes ao dia.',
      'Isometria de quadríceps apertando toalha atrás do joelho: 3 séries de 12 (segurar 6s).',
      'Deslizamento suave do calcanhar para dobrar o joelho até o limite confortável: 3 séries de 10.',
      'Elevação da perna estendida (SLR) apenas quando o joelho se mantiver 100% reto.',
    ],
    defaultNote: 'Fazer compressa de gelo por 15 minutos logo após concluir a sequência.',
  },
  {
    id: 'mat-ombro-cuidados',
    title: 'Cuidados — Dor no Ombro e Manguito Rotador',
    category: 'Orientação',
    region: 'Ombro',
    points: [
      'Evite alcançar objetos pesados em prateleiras altas com o braço esticado acima da cabeça.',
      'Ao dormir de lado, prefira deitar sobre o ombro não doloroso e abrace um travesseiro para apoiar o braço afetado.',
      'Mantenha os cotovelos próximos ao corpo ao carregar sacolas ou bolsas.',
      'Não abandone o movimento completamente: faça os exercícios prescritos dentro da zona de conforto (dor ≤ 3/10).',
    ],
    defaultNote: 'Avisar na próxima sessão caso ocorra dor noturna que interrompa o sono.',
  },
  {
    id: 'mat-tornozelo-cuidados',
    title: 'Cuidados Domiciliares — Entorse de Tornozelo',
    category: 'Orientação',
    region: 'Tornozelo',
    points: [
      'Nos primeiros dias, eleve o pé acima do nível do coração sempre que estiver descansando.',
      'Utilize a tornozeleira ou bandagem recomendada ao caminhar fora de casa.',
      'Realize movimentos suaves de apontar e puxar o pé (sem virar para dentro) para estimular a circulação.',
      'Evite caminhar em calçadas irregulares, areia fofa ou usar saltos até a liberação funcional.',
    ],
    defaultNote: 'A evolução para exercícios de equilíbrio é essencial para evitar novas torções.',
  },
];

export const SOCIAL_CONTENTS: SocialContent[] = [
  {
    id: 'soc-1',
    title: 'O que é a Fisioterapia Ortopédica?',
    format: 'Reels',
    durationOrSlides: '30–45 segundos',
    hook: '“Fisioterapia ortopédica não é só choquinho e gelo — é devolver liberdade ao seu movimento.”',
    script: [
      'Gancho (0–5s): Mostrar você na clínica ajustando um exercício com o paciente e falar a frase de abertura.',
      'Desenvolvimento (5–25s): Explicar que a fisioterapia ortopédica avalia a causa mecânica da dor em coluna, ombros, joelhos e tornozelos, combinando terapia manual, controle de carga e exercícios personalizados.',
      'Prova/Conexão (25–35s): Citar 3 queixas comuns (dor lombar ao trabalhar, dor no joelho ao subir escadas, dor no ombro ao dormir).',
      'Fechamento (35–45s): Convidar o seguidor a agendar uma avaliação funcional antes que a dor limite a rotina.',
    ],
    cta: 'Salve este vídeo e envie para alguém que vive adiando cuidar da própria dor. Link na bio para agendar sua avaliação.',
    hashtags: '#fisioterapia #fisioterapiaortopedica #reabilitacao #saudedacoluna #movimentosemdor',
  },
  {
    id: 'soc-2',
    title: '3 Dicas Práticas para Aliviar a Dor Lombar',
    format: 'Reels',
    durationOrSlides: '35–50 segundos',
    hook: '“Trabalha o dia todo sentado e termina com a lombar travada? Teste essas 3 atitudes hoje.”',
    script: [
      'Dica 1: Regra dos 45 minutos — levante-se por 2 minutos, caminhe e faça 5 extensões suaves em pé.',
      'Dica 2: Não faça repouso absoluto na cama — movimento leve e caminhadas curtas aceleram a recuperação.',
      'Dica 3: Fortaleça glúteos e abdômen profundo (como ponte glútea e Bird-Dog) para dividir a carga da coluna.',
    ],
    cta: 'Qual dessas 3 dicas você mais esquece no dia a dia? Comente aqui embaixo!',
    hashtags: '#dorlombar #lombalgia #colunasaudavel #fisioterapia #ergonomia',
  },
  {
    id: 'soc-3',
    title: 'Postura no Home Office: 5 Ajustes Rápidos',
    format: 'Feed',
    durationOrSlides: 'Carrossel · 6 slides',
    hook: 'Slide 1: “Seu pescoço dói no fim do expediente? O problema pode estar em 5 centímetros na sua mesa.”',
    script: [
      'Slide 2: Altura da tela — a borda superior do monitor deve ficar na linha dos seus olhos.',
      'Slide 3: Antebraços apoiados — cotovelos próximos a 90° reduzem a tensão no trapézio superior.',
      'Slide 4: Pés totalmente apoiados — use apoio de pés se a cadeira ficar alta.',
      'Slide 5: A melhor postura é a próxima postura — alterne entre sentar, apoiar e levantar a cada hora.',
      'Slide 6: Resumo + convite para avaliação fisioterapêutica se a dor persistir por mais de 7 dias.',
    ],
    cta: 'Compartilhe no grupo do trabalho para salvar a coluna da equipe!',
    hashtags: '#homeoffice #postura #cervicalgia #dornopescoço #fisioterapeuta',
  },
  {
    id: 'soc-4',
    title: 'Dor no Joelho ao Subir Escadas: O que Pode Ser?',
    format: 'Feed',
    durationOrSlides: 'Carrossel · 5 slides',
    hook: 'Slide 1: “Seu joelho reclama toda vez que você sobe ou desce escadas? Entenda por quê.”',
    script: [
      'Slide 2: Ao subir escadas, a carga sobre a articulação patelofemoral pode chegar a 3–4x o peso corporal.',
      'Slide 3: Causas frequentes: fraqueza de quadríceps e glúteo médio, sobrecarga súbita ou desalinhamento dinâmico.',
      'Slide 4: O erro comum: apenas parar toda atividade sem fortalecer a musculatura que protege o joelho.',
      'Slide 5: O caminho seguro: avaliação biomecânica + progressão de carga guiada pela fisioterapia.',
    ],
    cta: 'Sente dor no joelho em escadas ou agachamentos? Me chama no direct para tirar sua dúvida.',
    hashtags: '#dornojoelho #condromalacia #patelofemoral #fisioterapiaesportiva #reabilitacao',
  },
  {
    id: 'soc-5',
    title: 'Enquete Interativa: Onde Dói Mais no Fim do Dia?',
    format: 'Stories',
    durationOrSlides: 'Sequência · 4 stories',
    hook: 'Story 1 (Enquete): “Sendo 100% sincero: qual região mais reclama no fim do seu dia?” [Lombar / Pescoço e Ombros / Joelho / Pé e Tornozelo]',
    script: [
      'Story 2: Bastidor seu preparando o consultório explicando que a dor recorrente é um sinal de alerta de sobrecarga, não algo normal da idade.',
      'Story 3: Mostrar rapidamente 1 exercício simples de alívio para a opção mais votada.',
      'Story 4 (Caixinha de perguntas): “Me conta sua queixa aqui que eu respondo com orientações nos próximos stories!”',
    ],
    cta: 'Clique no link abaixo se quiser verificar horários disponíveis para avaliação esta semana.',
    hashtags: '#fisioterapia #caixinhadeperguntas #semDor #saudefisica',
  },
  {
    id: 'soc-6',
    title: 'Alongamento Resolve Tudo? A Verdade Sobre Dor Crônica',
    format: 'Reels',
    durationOrSlides: '30–40 segundos',
    hook: '“Você alonga todo dia, sente alívio por 10 minutos e depois a dor volta? Eu te explico o motivo.”',
    script: [
      'Abertura: Explicar que o alongamento gera um alívio neural temporário, mas músculos fracos sob sobrecarga voltam a tensionar.',
      'Explicação: Na maioria das dores cervicais e lombares, o músculo está tenso porque está sobrecarregado tentando estabilizar a articulação.',
      'Solução: Combinar mobilidade + fortalecimento progressivo é o que traz resultado duradouro.',
    ],
    cta: 'Salve esse vídeo para lembrar que força também é remédio para dor!',
    hashtags: '#fortalecimento #alongamento #dorcronica #fisioterapia #evidencia',
  },
  {
    id: 'soc-7',
    title: 'Entorse de Tornozelo Mal Curada: Por que Volta a Torcer?',
    format: 'Feed',
    durationOrSlides: 'Carrossel · 5 slides',
    hook: 'Slide 1: “Torceu o tornozelo, passou o inchaço e achou que estava curado? Cuidado com o ciclo da instabilidade.”',
    script: [
      'Slide 2: Sem reabilitação, os receptores de equilíbrio (propriocepção) ficam lentos para reagir a pisos irregulares.',
      'Slide 3: Outro vilão oculto: perda de dorsiflexão (dobrar o tornozelo), que sobrecarrega joelho e fáscia plantar.',
      'Slide 4: Os 3 pilares da recuperação real: mobilidade, força de fibulares e treino de equilíbrio unipodal.',
      'Slide 5: Mesmo uma entorse antiga pode ser reabilitada para dar segurança total ao caminhar e correr.',
    ],
    cta: 'Já torceu o mesmo tornozelo mais de uma vez? Conta aqui nos comentários!',
    hashtags: '#entorsedetornozelo #tornozelo #propriocepcao #corrida #fisioterapia',
  },
  {
    id: 'soc-8',
    title: 'Mito ou Verdade Sobre Hérnia de Disco',
    format: 'Stories',
    durationOrSlides: 'Sequência · 4 stories',
    hook: 'Story 1 (Quiz): “Quem tem hérnia de disco NUNCA mais pode treinar musculação?” [Mito / Verdade]',
    script: [
      'Story 2: Revelar a resposta: MITO! A grande maioria das hérnias discais melhora com tratamento conservador bem conduzido.',
      'Story 3: Explicar que o disco intervertebral se adapta à carga gradual e que o fortalecimento do core e quadril protege a coluna.',
      'Story 4: CTA convidando pacientes com exames de coluna a passarem por avaliação funcional individualizada.',
    ],
    cta: 'Tem exame de coluna e medo de voltar a se exercitar? Envie "COLUNA" no direct.',
    hashtags: '#herniadedisco #colunalombar #fisioterapia #tratamentoconservador',
  },
];

export const INITIAL_PATIENTS: Patient[] = [
  {
    id: 'pac-1',
    name: 'Mariana Souza Almeida',
    birthDate: '1989-04-18',
    cpf: '384.219.508-12',
    phone: '(11) 98452-3310',
    email: 'mariana.almeida@email.com',
    profession: 'Arquiteta',
    gender: 'Feminino',
    address: 'Rua Oscar Freire, 812 — São Paulo/SP',
    insurance: 'Particular',
    diagnosis: 'Lombalgia Mecânica Subaguda',
    createdAt: '2026-11-12',
  },
  {
    id: 'pac-2',
    name: 'Rafael Henrique Costa',
    birthDate: '1993-09-05',
    cpf: '412.670.928-45',
    phone: '(11) 99124-7780',
    email: 'rafael.costa@email.com',
    profession: 'Analista de Sistemas',
    gender: 'Masculino',
    address: 'Av. Paulista, 1450 — São Paulo/SP',
    insurance: 'Bradesco Saúde',
    diagnosis: 'Pós-Operatório de LCA — Joelho Direito (6ª semana)',
    createdAt: '2026-11-18',
  },
  {
    id: 'pac-3',
    name: 'Cláudia Ferreira Lima',
    birthDate: '1976-01-27',
    cpf: '219.834.118-90',
    phone: '(11) 97611-4092',
    email: 'claudia.lima@email.com',
    profession: 'Professora',
    gender: 'Feminino',
    address: 'Rua Vergueiro, 2240 — São Paulo/SP',
    insurance: 'SulAmérica',
    diagnosis: 'Síndrome do Impacto do Ombro Esquerdo',
    createdAt: '2026-11-22',
  },
  {
    id: 'pac-4',
    name: 'Lucas Gabriel Mendes',
    birthDate: '1997-07-14',
    cpf: '458.902.318-04',
    phone: '(11) 98834-1299',
    email: 'lucas.mendes@email.com',
    profession: 'Corredor Amador / Designer',
    gender: 'Masculino',
    address: 'Rua Augusta, 1180 — São Paulo/SP',
    insurance: 'Particular',
    diagnosis: 'Síndrome Patelofemoral Bilateral',
    createdAt: '2026-11-26',
  },
];

export const CONDUCT_SYMPTOMS_BY_REGION: Record<AnatomicalRegion, string[]> = {
  Coluna: [
    'Dor mecânica localizada',
    'Dor irradiada / radiculopatia',
    'Rigidez matinal e restrição de ADM',
    'Cefaleia cervicogênica / tensão cervical',
  ],
  Ombro: [
    'Dor no arco de elevação (60°–120°)',
    'Dor noturna e sobrecarga tendínea',
    'Rigidez global ativa e passiva',
    'Sensação de instabilidade / apreensão',
  ],
  Cotovelo: [
    'Dor lateral à preensão e extensão do punho',
    'Dor medial aos esforços de flexão/arremesso',
    'Rigidez pós-imobilização',
  ],
  Joelho: [
    'Dor anterior ao agachar e subir escadas',
    'Edema e déficit de extensão pós-operatório',
    'Dor localizada no tendão patelar ao saltar',
    'Dor na interlinha articular à rotação',
  ],
  Quadril: [
    'Dor inguinal anterior à flexão profunda',
    'Dor lateral sobre trocanter maior ao deitar',
    'Fraqueza de glúteo médio e queda pélvica',
  ],
  Tornozelo: [
    'Edema e dor lateral pós-entorse',
    'Dor plantar matinal nos primeiros passos',
    'Rigidez em dorsiflexão e instabilidade',
  ],
  Mão: [
    'Parestesia noturna em 1º–3º dedos',
    'Dor na base do polegar ao movimento de pinça',
    'Rigidez articular e fraqueza de preensão',
  ],
  Postural: [
    'Anteriorização cefálica e fadiga cervical',
    'Hipercifose torácica e ombros protraídos',
    'Fadiga lombar ao permanecer muito tempo em pé',
  ],
  Auriculoterapia: [
    'Dor musculoesquelética (coluna, ombro ou joelho)',
    'Ansiedade, estresse e distúrbios do sono',
    'Cefaleia tensional ou enxaqueca recorrente',
    'Tensão em ATM e bruxismo',
  ],
  Ventosaterapia: [
    'Contratura miofascial e pontos-gatilho ativos',
    'Fadiga muscular e dor tardia pós-treino (recovery)',
    'Rigidez lombar e fáscia toracolombar tensa',
  ],
  'Cone Hindu': [
    'Congestão nasal, rinite ou pressão sinusal',
    'Plenitude auricular tensional (não infecciosa)',
    'Estresse, tensão craniofacial e insônia',
  ],
  'Fisioterapia Respiratória': [
    'Hipersecreção brônquica e tosse produtiva',
    'Dispneia aos esforços / DPOC',
    'Hipoventilação pós-operatória ou pós-infecção respiratória',
  ],
  'Reabilitação Vestibular': [
    'Vertigem rotatória breve ao deitar/virar (VPPB)',
    'Tontura persistente e oscilopsia (hipofunção vestibular)',
    'Desequilíbrio na marcha e risco de quedas',
  ],
};

export const CONDUCT_PHASES = [
  'Aguda (Alta irritabilidade)',
  'Subaguda (Irritabilidade moderada)',
  'Crônica / Funcional (Baixa irritabilidade)',
  'Pós-Operatório Inicial',
] as const;

export function generateClinicalConduct(
  region: AnatomicalRegion,
  symptom: string,
  phase: string
) {
  const isAcute = phase.startsWith('Aguda') || phase.startsWith('Pós-Operatório');
  const isSubacute = phase.startsWith('Subaguda');

  const objectives = isAcute
    ? [
        `Modular dor e irritabilidade tecidual na região de ${region} (${symptom.toLowerCase()}).`,
        'Proteger estruturas sensibilizadas ajustando cargas sem promover imobilismo total.',
        'Restaurar mobilidade confortável e controle neuromuscular inicial.',
      ]
    : isSubacute
    ? [
        `Recuperar amplitude de movimento funcional e controle motor específico em ${region}.`,
        'Iniciar fortalecimento isotônico progressivo com monitoramento de resposta em 24h.',
        'Reintroduzir gestos cotidianos e laborais com melhora da tolerância tecidual.',
      ]
    : [
        `Consolidar força, resistência e estabilidade dinâmica na cadeia cinética de ${region}.`,
        'Restaurar potência, propriocepção avançada e confiança no gesto esportivo/ocupacional.',
        'Estruturar plano de manutenção autônomo para prevenção de recidivas.',
      ];

  const resources = isAcute
    ? [
        'Terapia manual analgésica (mobilização graus I–II, liberação miofascial suave).',
        'Eletrotermofototerapia conforme quadro (TENS, crioterapia se inflamatório/edema ou calor superficial se espasmo).',
        'Educação em dor, ajuste ergonômico e orientações domiciliares claras.',
      ]
    : isSubacute
    ? [
        'Mobilização articular graus III–IV ou MWM para ganhos específicos de ADM.',
        'Controle de carga guiado por sintomas (dor aceitável ≤ 3/10 que estabiliza em até 24h).',
        'Biofeedback visual/tátil para correção de compensações biomecânicas.',
      ]
    : [
        'Progressão estruturada de carga (volume/intensidade +10% por semana).',
        'Testes funcionais objetivos (simetria ≥ 90%, escalas funcionais validadas).',
        'Orientação de autogerenciamento e prevenção secundária.',
      ];

  const matchingExercises = EXERCISES_LIBRARY.filter((e) => e.region === region);
  const selectedExercises = (
    isAcute
      ? matchingExercises.filter((e) => e.category === 'Mobilidade' || e.category === 'Estabilidade')
      : matchingExercises
  ).slice(0, 3);

  const fallbackExercises = matchingExercises.slice(0, 3);
  const exercisesToRecommend = selectedExercises.length > 0 ? selectedExercises : fallbackExercises;

  const redFlags = [
    'Dor noturna constante e progressiva que não alivia em nenhuma posição.',
    'Déficit neurológico progressivo (perda de força, parestesia crescente ou alterações esfincterianas).',
    'Sinais flogísticos intensos pós-operatórios (febre, secreção, edema súbito em panturrilha).',
  ];

  return {
    objectives,
    resources,
    exercises: exercisesToRecommend,
    redFlags,
    reassessmentWindow: isAcute
      ? 'Reavaliar resposta sintomática e ADM em 48–72 horas.'
      : isSubacute
      ? 'Reavaliar força, testes especiais e escala funcional a cada 2 semanas.'
      : 'Aplicar critérios objetivos de alta e acompanhamento preventivo mensal.',
  };
}
