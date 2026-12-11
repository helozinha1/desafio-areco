# Areco Studio — Copiloto Governado de Dicionário de Dados e Relatórios ERP

Protótipo funcional construído em **React, JavaScript, Tailwind CSS (Vite)** e **lucide-react** para o desafio de produto de Design Engineer: modernizar o fluxo de **Relatórios Avançados** de um ERP (inspirado no Areco Manager) com um **Assistente de IA seguro, auditável e sem acesso direto a SQL**.

- **Vídeo de apresentação:** https://youtu.be/91RffXCVw4o
- **Protótipo no ar (Vercel):** https://desafio-areco.vercel.app
- **Documentação de Discovery:** [`DISCOVERY.md`](DISCOVERY.md)

---

## 1. O Problema

Analistas de negócio que operam ERPs enfrentam dois obstáculos recorrentes ao adaptar relatórios:
1. **Barreira técnica e dependência de treinamento:** nomes crus de banco (`dt_LimiteEntrega`, `QtdSaldo`, `cd_HistFin`), 4 janelas separadas (propriedades, gerador SQL com 10 abas, editor manual de bandas e teste de impressão).
2. **Risco operacional silencioso:** uma única consulta (`OID`) alimenta vários relatórios, cubos de BI e automações (*Locais dependentes*). Salvar por cima sem perceber quebra outros processos da empresa ou expõe campos restritos (como margem de lucro e custo unitário interno) a grupos sem permissão.

---

## 2. Arquitetura de Segurança Agêntica

**Regra de ouro:** a IA **não acessa o banco de dados diretamente** e **nunca escreve ou executa SQL livre**.

Toda a lógica está em [`src/agente/motorAgente.js`](src/agente/motorAgente.js), operando exclusivamente por meio de **4 funções permitidas** sobre o Dicionário autorizado para o perfil ativo:

1. `buscar_campos(intencao, perfil)` — traduz linguagem natural em português para campos homologados do Dicionário de Dados e bloqueia imediatamente qualquer campo restrito não autorizado para o grupo do usuário.
2. `propor_estrutura(rascunho, camposAutorizados, intencao)` — gera um rascunho estruturado de colunas, campos calculados (ex.: *Dias de Atraso*), filtros combinados (situação, faixa de valor, dias de atraso, representante, linha de produto, cliente, saldo e margem) e ordenação.
3. `checar_impacto(consultaOid)` — consulta o grafo de **Locais dependentes** vinculados à consulta (relatórios, cubos de BI e automações).
4. `gerar_previa(estrutura, perfil)` — calcula a tabela de prévia e totalizadores em tempo real, removendo campos restritos para perfis sem permissão.

**Controle humano obrigatório:** a IA apenas propõe rascunhos destacados visualmente. O botão **Revisar e Gravar fica bloqueado** até que a pessoa aceite (`✓`) ou remova (`×`) cada sugestão da IA. Só a pessoa escolhe entre criar um novo OID ou atualizar a versão atual, define a visibilidade, imprime, apaga relatórios e aciona **Desfazer (Rollback)**.

---

## 3. Design System e Estados de UX

- **Tokens semânticos** em [`src/index.css`](src/index.css): diferenciação clara entre superfícies (`--color-canvas`, `--color-rail`, `--color-panel`), ações humanas (`--color-human-600`), sugestões da IA (`--color-ai-600`), alertas de impacto (`--color-impact-*`), bloqueio de permissão (`--color-blocked-*`), fonte `IBM Plex Mono` para códigos `OID` e folha nativa `@media print`.
- **Componentes reutilizáveis:** `Selo`, `EtiquetaStatus`, `PassoFerramentaAgente`, `EtiquetaAlteracao`, `PainelAuditoria`, `ModalImpacto`, `ModalImpressao` e `ModalExcluirRelatorio`.
- **Experiência completa demonstrável ao vivo:**
  1. **Página de Início / Estado Vazio:** saudação automática pelo horário (*Bom dia / Boa tarde / Boa noite*) com campo direto para pedir um relatório em português ou abrir relatórios salvos.
  2. **Carregamento Progressivo:** execução passo a passo das 4 funções no painel do Assistente.
  3. **Bloqueio antes de aceitar:** trava explícita de gravação enquanto houver sugestões da IA sem aprovação humana.
  4. **Bloqueio de Governança / Permissão:** com o perfil **Analista Comercial**, pedir margem ou custo exibe o bloqueio explicativo com botão direto **Testar como Gestor Comercial**.
  5. **Prevenção de Risco + Versão para Impressão:** `Revisar e Gravar` destaca os 3 locais dependentes da consulta `00000030093`, pré-seleciona **Novo relatório (Novo OID)** e abre a **Versão para impressão / PDF** logo após gravar.
  6. **Lixeira e Desfazer (Rollback):** exclusão de relatórios com confirmação segura e botão **Desfazer** tanto para gravações quanto para exclusões, tudo registrado na aba **Auditoria**.

---

## 4. Como Rodar o Projeto

Pré-requisitos: Node.js 18+ e npm.

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar servidor de desenvolvimento
npm run dev

# 3. Gerar build de produção
npm run build
```

### Roteiro sugerido de teste
1. **Página de Início e Filtros:** na tela inicial, abra **Carteira de Pedidos (`OID 30143`)** e teste o menu **`+ Filtro`** (filtros rápidos e filtro personalizado).
2. **Assistente + Trava de Aprovação + Impacto:** clique em *"Adicionar coluna de dias de atraso e filtrar apenas pedidos com saldo pendente"*. Observe o bloqueio de **Revisar e Gravar**, clique em **Aceitar tudo** e depois em **Revisar e Gravar**. Note o alerta dos 3 locais dependentes e a pré-seleção de **Novo relatório (Novo OID)**.
3. **Impressão e Rollback:** confirme a gravação, visualize a **Versão para impressão / PDF**, feche e clique em **Desfazer** na barra verde.
4. **Permissão ao vivo:** como **Analista**, clique em *"Incluir coluna de margem de lucro e custo unitário"*, veja o bloqueio e clique em **Testar como Gestor Comercial**.
5. **Lixeira e Auditoria:** apague um relatório pela lixeira na barra lateral, clique em **Desfazer** para restaurá-lo e confira todo o histórico na aba **Auditoria**.

---

## 5. Estrutura de Pastas

```text
src/
├── agente/
│   └── motorAgente.js             # Engine governada (4 ferramentas permitidas, zero SQL)
├── componentes/
│   ├── ui/
│   │   ├── EtiquetaAlteracao.jsx  # Chips de colunas/filtros com diff IA e controle humano
│   │   ├── EtiquetaStatus.jsx     # Indicador Original vs. Rascunho não salvo
│   │   ├── PassoFerramentaAgente.jsx
│   │   └── Selo.jsx               # Selos semânticos e códigos OID monoespaçados
│   ├── AreaRelatorio.jsx          # Página inicial, barra de filtros manuais/IA e prévia
│   ├── BarraLateral.jsx           # Navegação, lista de relatórios com lixeira e perfil
│   ├── ModalExcluirRelatorio.jsx  # Confirmação segura para apagar relatórios
│   ├── ModalImpacto.jsx           # Revisão, locais dependentes e visibilidade
│   ├── ModalImpressao.jsx         # Versão corporativa para impressão / PDF
│   ├── PainelAuditoria.jsx        # Linha do tempo completa de auditoria
│   └── PainelCopiloto.jsx         # Painel direito (Assistente + Auditoria)
├── dados/
│   └── bancoSimulado.js           # Perfis, dicionário, filtros rápidos e 14 pedidos B2B
├── utilitarios/
│   └── formatadores.js            # Saudação por horário, moeda BRL, data BR e versão
├── App.jsx                        # Orquestração de estados, bloqueio de gravação e rollback
└── index.css                      # Design tokens semânticos e @media print
```

---

## 6. O que eu faria com mais tempo

- **Finalizar as funções de edição e gestão dos relatórios:** completar as ações manuais que ficaram de fora do protótipo, como editar o nome e a descrição de relatórios já salvos, editar filtros já aplicados (sem precisar remover e criar de novo), reordenar e renomear colunas manualmente, além de duplicar relatórios e personalizar melhor a ordenação e o layout de impressão.
- **Exportação em Excel/CSV e agendamento:** além da versão para impressão/PDF, finalizar a exportação em planilha e o envio agendado por e-mail presentes no fluxo do ERP.
- **Persistência e integração com back-end real:** salvar os relatórios, alterações e trilha de auditoria em banco de dados real, conectando as 4 ferramentas a um Dicionário de Dados e permissões reais por grupo e usuário.
- **Evolução do Assistente com IA real e solicitação de acesso:** ligar um modelo de linguagem real por trás das mesmas 4 funções seguras para entender pedidos mais livres e incluir um fluxo direto de *"Solicitar liberação ao Gestor"* quando um campo restrito for bloqueado.

---

## 7. Uso de IA no Desenvolvimento e Onde Precisei Corrigir

Utilizei assistente de IA (Antigravity / Gemini) como par de engenharia na estruturação inicial dos dados fictícios, componentes React e documentação. Durante os testes manuais no navegador, identifiquei vários pontos gerados pela IA que precisei corrigir e redirecionar:

- **Excesso de texto e poluição visual:** a primeira versão gerada pela IA tinha cara de protótipo genérico, com muitos textos explicativos, caixas aninhadas e informações repetidas (como marcadores `· v1` / `v12` espalhados pela interface) que deixavam a tela confusa. Enxuguei os textos, removi as versões soltas da interface e ampliei a tabela com cabeçalhos curtos para caber sem corte horizontal.
- **Ausência da versão para impressão após gravar:** a IA não havia incluído a saída de impressão que existe no fluxo original do ERP; adicionei a **Versão para impressão / PDF** abrindo logo após gravar e acessível pelo botão `Imprimir`.
- **Falta de trava obrigatória antes de salvar:** inicialmente o protótipo permitia clicar em salvar sem aceitar as sugestões da IA; incluí o bloqueio explícito de gravação enquanto houver itens pendentes de aprovação.
- **Gestão da lista, página inicial e filtros:** adicionei a lixeira com confirmação e `Desfazer`, uma página de início acolhedora com saudação pelo horário e ampliei os filtros tanto manuais (`+ Filtro`) quanto pela IA.
- **Padronização do código:** converti o projeto inteiro para React + JavaScript puro com nomes de funções e variáveis em português e sem comentários desnecessários.
