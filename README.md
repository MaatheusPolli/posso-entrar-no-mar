# Posso entrar no mar?

Abra `dist/index.html` e importe um CSV separado por ponto e vírgula com o cabeçalho `uf;municipio;praia;situacao;coleta;validade;fonte`. A busca filtra os boletins fornecidos por praia, município ou estado e mantém visíveis as datas e a fonte.

**Os dados importados não são verificados e podem estar desatualizados.** Confirme a situação no boletim mais recente do órgão ambiental responsável antes de entrar no mar. Integração e atualização automática estão pendentes; os dados locais desaparecem ao recarregar.

Projeto estático sem dependências. Execute `node --test tests/*.test.js` para verificar a busca. O planejamento está em `docs/`, ignorado pelo Git.
