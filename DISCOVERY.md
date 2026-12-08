# Discovery de Produto — Areco Studio (Relatórios Avançados com IA Governada)

## 1. Quem é a pessoa, qual é o problema e por que ele importa

### Quem usa no dia a dia
- **Analista Comercial (Camila Ferreira — Grupo `Operação Vendas`):** acompanha diariamente a carteira de pedidos B2B, prazos de entrega, saldos pendentes e priorização de expedição. Conhece bem a operação comercial, mas **não escreve SQL** e não tem treinamento técnico no editor interno do ERP. Por regra da empresa, não pode acessar margem de lucro (`pc_MargemLucro`), custo unitário interno (`vl_CustoUnitario`) nem comissões (`pc_Comissao`).
- **Gestor Comercial (Ricardo Mendes — Grupo `Gestão`):** analisa rentabilidade, cria relatórios gerenciais e precisa garantir que ajustes feitos pelo time comercial não quebrem relatórios de outras áreas (como Logística ou Controladoria).

### Diagnóstico do fluxo atual (análise do vídeo do Areco Manager)
Observando o fluxo real do produto para ajustar um relatório comum (*Carteira de Pedidos — OID 30143*), a pessoa precisa atravessar **4 janelas técnicas separadas** só para incluir um campo ou filtro e ver o resultado:

1. **Árvore de Relatórios Avançados (`0:09`–`0:15`):** lista extensa por `OID` e menu de contexto para abrir propriedades ou excluir.
2. **Pier Report Designer (`0:20`):** janela intermediária com vários botões concorrentes (`Editar Consulta`, `Editar/Criar Relatório`, `Teste de Impressão`, `Gravar Relatório`, `Salvar como novo`).
3. **Gerador de Consultas (`0:26`):** tela com **10 abas técnicas** (`Tabelas`, `Relacionamentos`, `Campos`, `Filtros`, `Grupos`, `Ordenação`, `UNION`...) e um bloco grande de **SQL cru** (`SELECT ... INNER JOIN ... WITH(NOLOCK)`). No canto superior direito existe uma tabela discreta chamada **`Locais dependentes desta consulta`**, fácil de passar despercebida.
4. **Editor de Bandas (`0:44`):** terceira interface cheia de propriedades técnicas (`DataPipeline`, `utMillimeters`), réguas em milímetros e nomes crus de colunas (`cd_HistFin`, `dt_LimiteEntrega`, `QtdSaldo`).
5. **Teste de Impressão (`0:52`–`0:53`):** somente depois de fechar o editor e voltar à janela anterior o usuário consegue enxergar o relatório pronto para imprimir.

### O problema escolhido e por que ele importa
Resolvemos **duas dores diretamente ligadas ao propósito da plataforma** (*dar autonomia sem abrir mão da segurança*):

1. **Lentidão e dependência de treinamento especial:** um analista de negócio não deveria precisar entender SQL, 10 abas de consulta e um editor manual de bandas para criar um filtro de pedidos atrasados ou adicionar uma coluna calculada. Hoje isso gera fila na TI, atrasa decisões diárias e empurra os usuários para planilhas paralelas fora do ERP.
2. **Risco silencioso ao mexer no que já existe:** quando uma consulta (`OID 00000030093`) alimenta outros relatórios e cubos (*Locais dependentes*), salvar por cima sem perceber quebra processos de outras áreas. Além disso, colocar uma IA sem limites sobre o ERP criaria risco de SQL inseguro ou vazamento de campos restritos (margem e custo).

---

## 2. Referências estudadas e o que tiramos de cada uma

| Referência | O que estudamos | O que aplicamos no protótipo |
| --- | --- | --- |
| **Fluxo atual do Areco Manager (vídeo)** | Estrutura de `Rel. Avançados`, conceito de `OID` e `Consulta`, lista de `Locais dependentes desta consulta`, exclusão de relatório (`0:15`) e saída formatada de impressão (`0:53`). | Mantivemos o vocabulário real do ERP (`OID`, consulta, locais dependentes), trouxemos a **lixeira com confirmação e Desfazer** e criamos a **Versão para impressão / PDF** abrindo logo após gravar. |
| **Metabase (Question Builder)** | Dicionário de negócio em linguagem amigável, combinação de filtros rápidos/personalizados e prévia de dados em tempo real no mesmo lugar. | Substituímos as 4 janelas por um workspace único: barra de `Colunas` e `Filtros` (`+ Campo`, `+ Filtro` rápido e personalizado) atualizando a tabela e os totalizadores ao vivo. |
| **GitHub Diff / Linear** | Separação clara entre o que já existe e o que está sendo proposto, exigindo revisão explícita antes de aplicar. | Toda sugestão da IA aparece destacada (`+ Dias de Atraso`, `+ Representante: Fernanda Costa`) com botões individuais de aceitar (`✓`) ou remover (`×`). **A gravação fica bloqueada** enquanto houver sugestão pendente de aprovação humana. |
| **Terraform Plan** | Mostrar o raio de impacto (*blast radius*) antes de confirmar qualquer gravação em recursos compartilhados. | A ferramenta `checar_impacto()` verifica os *Locais dependentes* e o modal **Revisar e Gravar** lista todos eles, pré-selecionando o caminho seguro (**Novo relatório / Novo OID**). |

---

## 3. Hipótese e como mediríamos se deu certo

### Hipótese
> Se substituirmos o fluxo de 4 janelas técnicas (SQL + bandas manuais) por uma **tela única com filtros manuais, Assistente de IA restrito ao Dicionário de Dados, trava de aprovação humana, alerta de locais dependentes e impressão imediata**, analistas de negócio conseguirão montar e ajustar relatórios com rapidez e autonomia sem treinamento especial — sem aumentar o risco de quebrar relatórios compartilhados nem expor dados restritos.

### Como medir se deu certo (métricas)
- **Tempo para criar ou adaptar um relatório (Lead Time):** cair de horas/dias (fila de suporte ou montagem manual) para **menos de 3 minutos** ponta a ponta (do pedido até a versão para impressão).
- **Autonomia sem treinamento SQL:** percentual de relatórios criados ou ajustados por analistas sem acionar consultores/TI (meta: **≥ 75%** dos casos rotineiros).
- **Zero incidentes em consultas compartilhadas:** taxa de sobrescritas acidentais em consultas com *Locais dependentes* (meta: **0%**, acompanhando a adoção da opção pré-selecionada *Novo relatório / Novo OID*).
- **Taxa de adesão à revisão humana:** percentual de sugestões da IA aceitas/removidas conscientemente antes da gravação e taxa de uso de **Desfazer (Rollback)** após salvar ou apagar.
- **Conformidade de governança:** **100%** das solicitações de campos restritos barradas antes da prévia e registradas na aba **Auditoria**.

---

## 4. Trabalho Agêntico — Onde a IA entra, onde não entra e quem decide

A regra central da arquitetura (`src/agente/motorAgente.js`) é **Zero SQL direto**: o assistente nunca conecta ao banco nem escreve SQL livre. Ele só pode acionar **4 funções permitidas** sobre o Dicionário autorizado para o perfil logado:

1. `buscar_campos(intencao, perfil)` — traduz linguagem natural para campos do Dicionário e bloqueia campos restritos não autorizados.
2. `propor_estrutura(rascunho, camposAutorizados, intencao)` — gera rascunho estruturado de colunas, cálculos, filtros e ordenação.
3. `checar_impacto(consultaOid)` — verifica quais relatórios, cubos e automações dependem da consulta.
4. `gerar_previa(estrutura, perfil)` — calcula a tabela e os totalizadores filtrando dados restritos em tempo de execução.

### Divisão de responsabilidades (Pessoa vs. IA)

| Etapa | O que o Agente faz | O que a Pessoa revisa | O que só a Pessoa decide | Onde a IA NÃO entra |
| --- | --- | --- | --- | --- |
| **Leitura de metadados** | Mapeia termos de negócio para campos permitidos (`buscar_campos`). | Confere quais campos foram mapeados no trace transparente. | Define perfis e grupos de acesso no ERP. | Nunca acessa o banco diretamente nem gera SQL livre. |
| **Montagem de rascunho** | Propõe colunas, cálculos e filtros em modo rascunho (`propor_estrutura`). | Revisa cada etiqueta destacada (`✓` aceitar ou `×` remover). **Gravação fica travada até revisar tudo.** | Pode também incluir colunas (`+ Campo`) e filtros (`+ Filtro`) manualmente. | Nunca grava ou publica nada automaticamente. |
| **Impacto e gravação** | Detecta *Locais dependentes* (`checar_impacto`) e sinaliza risco. | Lê a lista de relatórios/cubos impactados no modal de revisão. | Escolhe **Novo OID** vs. **Atualizar atual**, nome, visibilidade e se abre a **Versão para impressão**. | Nunca sobrescreve consulta compartilhada nem altera permissões. |
| **Exclusão e reversão** | Não participa de exclusões. | Consulta a aba **Auditoria**. | Apaga relatórios pela lixeira (com confirmação) e aciona **Desfazer (Rollback)**. | Nunca apaga relatórios nem modifica a trilha de auditoria. |

---

## 5. Evolução do desenho (o que corrigimos durante o protótipo)

Durante a construção com apoio de IA, avaliamos a primeira versão funcionando no navegador e corrigimos problemas concretos de produto e UX:
- **Excesso de texto e cara de protótipo genérico:** a primeira versão tinha textos longos, caixas aninhadas e informações repetidas (como `· v1` / `v12` espalhados pela tela), dificultando entender o fluxo de primeira. Enxugamos a interface para priorizar a tabela, cabeçalhos curtos e ações diretas.
- **Falta da saída de impressão:** no vídeo do Areco Manager (`0:53`), ver o relatório pronto para imprimir é o objetivo final de quem edita. Adicionamos a **Versão para impressão / PDF** abrindo automaticamente após gravar (e acessível pelo botão `Imprimir`).
- **Controle humano real antes de salvar:** na primeira versão ainda era possível clicar em gravar sem aceitar as sugestões da IA. Adicionamos o **bloqueio explícito de gravação** até aceitar ou remover todas as sugestões.
- **Gestão completa da lista e mais liberdade de filtros:** adicionamos a **lixeira** para apagar relatórios (com confirmação e `Desfazer`, espelhando o `Excluir Relatório` do vídeo) e ampliamos os filtros tanto manualmente (`+ Filtro` rápido e personalizado) quanto pela IA (por representante, linha, cliente, situação, faixa de valor e dias de atraso).

---

## 6. O que ficou de fora, por quê e próximos passos

Seguindo o recorte de entregar um fluxo bem acabado em vez de muitas telas pela metade, deixamos intencionalmente de fora:
- **Back-end e banco de dados reais:** substituídos por dados fictícios em `src/dados/bancoSimulado.js` e motor determinístico em `src/agente/motorAgente.js`, respeitando a regra de não usar dados reais.
- **Relacionamentos (joins) multi-módulo dinâmicos:** combinando tabelas de módulos distintos (ex.: Comercial + Fiscal + Estoque) em uma mesma consulta.
- **Exportação real em Excel e envio agendado por e-mail:** recursos presentes na barra superior da impressão do vídeo original (`0:53`), que fariam parte da fase seguinte de distribuição de relatórios.
- **Fluxo assíncrono de pedido de permissão:** hoje o Analista vê o bloqueio de margem/custo e pode testar como Gestor; com mais tempo, incluiríamos um botão *"Solicitar liberação ao Gestor"* integrado à auditoria.
- **Customização avançada de layout de impressão:** agrupamentos visuais multinível (como Empresa > Histórico vistos no vídeo) e escolha de orientação/colunas específicas apenas para o PDF.
