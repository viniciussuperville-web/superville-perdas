# SuperVille · Gestão de Perdas

Painel de perdas (vencidos e avariados) da Loja 1 — Vila Romana (Coriolano).

- Importação diária dos PDFs "Trocas de Fornecedores" (vencidos e avariados) e mensal do "Rentabilidade de Vendas".
- Classificação automática por setor (mix), encarregado, gerente e segmento (Açougue e Frios).
- Fechamento mensal em PDF (loja e por setor/gerente/encarregado), Excel e visão anual.

Dados ficam no Firebase (projeto `superville-perdas`), acessíveis só com login.
`data/catalogo.json` = PLU → setor (mix), gerado a partir das listagens de mix do sistema.
  - `plu` = divisão antiga (Corredor 1–7, Refrigerante e Água, Ilha de Cereais e Leite), mantida só como reserva (itens fora da nova listagem).
  - `plu2` = nova divisão das ruas (A1…J, Importados, Sazonal), usada a partir de `vigencia` (2000-01 = retroativo, vale para todo o histórico).
