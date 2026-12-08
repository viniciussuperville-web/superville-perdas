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

// Segmentos de Açougue e Frios — pelo código Depto/Seção/Grupo do sistema (Relatório dos Departamentos); vale o prefixo mais longo
export const BOV_ESP = 'Bovinos · Cortes especiais', BOV_BAL = 'Bovinos · Balcão', BOV_BAN = 'Bovinos · Bandejas';
export const BOVINOS = [BOV_ESP, BOV_BAL, BOV_BAN];
export const AC_SEGS = [BOV_ESP, BOV_BAL, BOV_BAN, 'Suínos', 'Frango', 'Peixaria', 'Congelados', 'Linguiças e defumados', 'Acompanhamentos', 'Outros'];
export const FR_SEGS = ['Iogurtes', 'Queijos', 'Congelados', 'Laticínios', 'Frios fatiados e embutidos', 'Outros'];
export const SEGMAP_AC = [
  // Bovinos
  ['107/18', BOV_ESP], ['107/18/01', BOV_ESP], ['107/18/03', BOV_ESP], ['107/08', BOV_ESP],
  ['107/17/04', BOV_BAL], ['107/17/05', BOV_BAL], ['107/17/08', BOV_BAL], ['107/01', BOV_BAL], ['107/04/01', BOV_BAL], ['107/06/01', BOV_BAL], ['107/21', BOV_BAL],
  ['107/16', BOV_BAN], ['107/16/01', BOV_BAN], ['107/16/02', BOV_BAN], ['107/06/05', BOV_BAN],
  // Suínos
  ['107/02', 'Suínos'], ['107/16/04', 'Suínos'], ['107/16/02/02', 'Suínos'], ['107/17/06', 'Suínos'], ['107/17/07', 'Suínos'], ['107/04/02', 'Suínos'],
  ['107/06/02', 'Suínos'], ['107/18/04', 'Suínos'], ['107/10/01', 'Suínos'],
  // Frango
  ['107/03', 'Frango'], ['107/11', 'Frango'], ['107/16/03', 'Frango'], ['107/16/02/03', 'Frango'], ['107/17/02', 'Frango'], ['107/17/03', 'Frango'],
  ['107/04/03', 'Frango'], ['107/04/04', 'Frango'], ['107/05/03', 'Frango'], ['107/06/03', 'Frango'],
  // Peixaria (frescos e salgados) e Congelados
  ['112', 'Peixaria'], ['107/09', 'Peixaria'], ['107/12', 'Peixaria'],
  ['112/03', 'Congelados'], ['107/05', 'Congelados'], ['107/18/02', 'Congelados'], ['107/18/05', 'Congelados'], ['107/10/02', 'Congelados'], ['104/12', 'Congelados'], ['120', 'Congelados'],
  // Linguiças e defumados
  ['119', 'Linguiças e defumados'], ['107/07', 'Linguiças e defumados'], ['107/13', 'Linguiças e defumados'], ['107/14', 'Linguiças e defumados'],
  ['107/15', 'Linguiças e defumados'], ['107/17/09', 'Linguiças e defumados'], ['32/82', 'Linguiças e defumados'],
  ['107/19', 'Acompanhamentos'],
];
export const SEGMAP_FR = [
  ['104/11', 'Iogurtes'], ['104/02', 'Iogurtes'], ['104/18/06', 'Iogurtes'],
  ['104/03', 'Queijos'], ['104/13/02', 'Queijos'], ['104/09/07', 'Queijos'], ['104/09/11', 'Queijos'], ['104/09/12', 'Queijos'],
  ['104/12', 'Congelados'], ['120', 'Congelados'],
  ['104/09', 'Laticínios'], ['104/18/05', 'Laticínios'], ['104/18/10', 'Laticínios'], ['100/20', 'Laticínios'],
  ['104/13', 'Frios fatiados e embutidos'], ['104/15', 'Frios fatiados e embutidos'], ['104/16', 'Frios fatiados e embutidos'], ['104/05', 'Frios fatiados e embutidos'],
];
// o que cada segmento junta, com os nomes do sistema (aparece na explicação do relatório)
export const SEG_DESC = {
  [BOV_ESP]: 'Auto atendimento vácuo e Carnes especiais (Angus, Wagyu, cordeiro)',
  [BOV_BAL]: 'Balcão de atendimento, Bovinos in natura e Caixaria',
  [BOV_BAN]: 'Auto atendimento bandejas',
  'Suínos': 'balcão, bandejas e vácuo', 'Frango': 'in natura, temperado e industrializado',
  'Peixaria': 'frescos, salgados e bacalhau',
  'Congelados': 'peixes, carnes industrializadas e vácuo congelados',
  'Linguiças e defumados': 'Linguiçaria, Embutidos, Salgados/defumados e bacon',
  'Acompanhamentos': 'torresmo, farofa, carvão, pão de alho',
  'Iogurtes': 'Iogurtes (inclusive light, vegano e sobremesas geladas), Leite fermentado e Bebidas proteicas',
  'Queijos': 'Queijos pré-embalados, Queijos fatiados no balcão, Cream cheese e cremes de ricota e de queijo minas',
  'Laticínios': 'Gordurosos (manteiga, margarina, nata, creme de leite) e Leite pasteurizado',
  'Frios fatiados e embutidos': 'Fatiados (presunto, mortadela, peito de peru, salame), Frios pré-embalados, Defumados e Embutidos pré-embalados',
  'Outros': 'o que não entra nos grupos acima',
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
  'Rua E1 (Perfumaria e Higiene)': '102', 'Rua F1 (Limpeza)': '103', 'Rua F2 (Bebidas Proteicas e Saudáveis)': '101',
  'Rua I (Sucos e Água)': '101', 'Rua J (Refrigerantes)': '101',
};
