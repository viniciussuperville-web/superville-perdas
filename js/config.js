// Configuração do SuperVille Perdas
export const firebaseConfig = {
  apiKey: "AIzaSyCm8FKho5RlgQ_oKoJDRC4knUduD5PLQS4",
  authDomain: "superville-perdas.firebaseapp.com",
  projectId: "superville-perdas",
  storageBucket: "superville-perdas.firebasestorage.app",
  messagingSenderId: "322849900384",
  appId: "1:322849900384:web:e6d82710a3cc06d3ff4005"
};

// Administradores: acesso total. Os demais usuários (colaboradores) só enviam os relatórios e consultam.
export const ADMINS = ['viniciussuperville@gmail.com'];
export const LOJA = { id: '1', nome: 'Loja 1 — Vila Romana (Coriolano)' };

export const MESES = ['', 'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

// Segmentos de Açougue e Frios (prefixo Depto/Seção/Grupo do sistema -> segmento; vale o prefixo mais longo)
export const BOV_ESP = 'Bovinos · Cortes especiais', BOV_BAL = 'Bovinos · Balcão';
export const AC_SEGS = [BOV_ESP, BOV_BAL, 'Suínos', 'Frango', 'Peixaria', 'Congelados', 'Linguiças e defumados', 'Outros'];
export const FR_SEGS = ['Iogurtes', 'Queijos', 'Congelados', 'Laticínios', 'Frios fatiados e embutidos', 'Outros'];
export const SEGMAP_AC = [
  ['107/18', BOV_ESP], ['107/18/01', BOV_ESP], ['107/18/02', BOV_ESP], ['107/18/03', BOV_ESP], ['107/05', BOV_ESP], ['107/05/07', BOV_ESP], ['107/05/03', 'Frango'],
  ['107/01', BOV_BAL], ['107/16', BOV_BAL], ['107/16/01', BOV_BAL], ['107/17/04', BOV_BAL], ['107/17/05', BOV_BAL], ['107/17/08', BOV_BAL], ['107/21', BOV_BAL], ['107/04/01', BOV_BAL],
  ['107/16/02/02', 'Suínos'], ['107/16/04', 'Suínos'], ['107/02', 'Suínos'], ['107/10/01', 'Suínos'], ['107/17/06', 'Suínos'], ['107/17/07', 'Suínos'],
  ['107/04/02', 'Suínos'], ['107/18/04', 'Suínos'], ['107/18/05', 'Suínos'],
  ['107/16/02/03', 'Frango'], ['107/16/03', 'Frango'], ['107/03', 'Frango'], ['107/11', 'Frango'], ['107/17/02', 'Frango'], ['107/17/03', 'Frango'], ['107/04/03', 'Frango'], ['107/04/04', 'Frango'],
  ['112', 'Peixaria'], ['107/12', 'Peixaria'],
  ['112/03', 'Congelados'], ['107/08', 'Congelados'], ['107/10/02', 'Congelados'], ['104/12', 'Congelados'], ['120', 'Congelados'],
  ['119', 'Linguiças e defumados'], ['107/14', 'Linguiças e defumados'], ['107/15', 'Linguiças e defumados'], ['107/07', 'Linguiças e defumados'],
  ['107/17/09', 'Linguiças e defumados'], ['32/82', 'Linguiças e defumados'],
];
export const SEGMAP_FR = [
  ['104/11', 'Iogurtes'], ['104/02', 'Iogurtes'], ['104/18/06', 'Iogurtes'], ['104/18/03', 'Iogurtes'],
  ['104/03', 'Queijos'], ['104/13/02', 'Queijos'], ['104/07/02/02', 'Queijos'], ['104/07/02/03', 'Queijos'], ['104/09/07', 'Queijos'], ['104/09/11', 'Queijos'], ['104/09/12', 'Queijos'],
  ['104/12', 'Congelados'], ['104/01/03', 'Congelados'], ['120', 'Congelados'],
  ['104/09', 'Laticínios'], ['104/18/05', 'Laticínios'], ['104/18/10', 'Laticínios'], ['100/20', 'Laticínios'],
  ['104/13', 'Frios fatiados e embutidos'], ['104/15', 'Frios fatiados e embutidos'], ['104/16', 'Frios fatiados e embutidos'], ['104/05', 'Frios fatiados e embutidos'],
];
// o que cada segmento junta (aparece na explicação do relatório)
export const SEG_DESC = {
  [BOV_ESP]: 'carnes nobres embaladas a vácuo e marcas especiais (Angus, Wagyu, Bassi, VPJ, cordeiro)',
  [BOV_BAL]: 'balcão de atendimento: carne bovina cortada e pesada no balcão (patinho, contra filé, moída, caixaria)',
  'Suínos': 'carne de porco (balcão e embalada)', 'Frango': 'frango e aves (balcão e embalado)',
  'Peixaria': 'peixes e frutos do mar frescos', 'Congelados': 'produtos vendidos congelados',
  'Linguiças e defumados': 'linguiças, bacon, carne seca e defumados', 'Iogurtes': 'iogurtes, bebidas lácteas, leite fermentado e sobremesas lácteas',
  'Queijos': 'queijos, requeijão, cream cheese e ricota (inclusive fatiados no balcão)', 'Laticínios': 'manteiga, margarina, creme de leite e leite',
  'Frios fatiados e embutidos': 'presunto, mortadela, salame, peito de peru e bacon fatiado', 'Outros': 'o que não entra nos grupos acima',
};

// Metas: média ABRAS por seção (dados 2023; loja: 2025) x 62% (parte da quebra operacional no total de perdas, ABRAS dados 2025)
export const QUEBRA = 0.62;
export const MEDIA_LOJA = 1.82;
export const REF = [
  ['Hortifruti', ['29'], 5.83], ['Açougue', ['107', '119'], 3.98], ['Peixaria', ['112'], 1.67],
  ['Padaria (produção)', ['40'], 2.97], ['Pães e Bolos industrializados', ['24'], 2.97], ['Frios e Laticínios', ['104'], 2.60],
  ['Culinária Japonesa', ['68'], 3.50], ['Mercearia seca', ['100'], 0.80], ['Mercearia líquida (bebidas)', ['101'], 0.70],
  ['Vinhos', ['114'], 0.70], ['Higiene, Limpeza e Perfumaria', ['102', '103'], 0.94], ['Ovos', ['113'], 2.60], ['Potinhos', ['115'], 0.80],
];
// mix -> departamento usado quando o item não tem código de departamento
export const MIX2DEP = {
  'Frios e Laticínios': '104', 'Açougue e Peixaria': '107', 'Pães e Bolos': '24', 'Padaria': '40', 'Hortifruti': '29',
  'Salinha de Manipulação': '29', 'Refrigerante e Água': '101', 'Cerveja': '101', 'Adega': '114', 'Ovos e Alho Trit': '113',
  'Potinhos': '115', 'Garden': '56', 'Embalagem': '43',
};
