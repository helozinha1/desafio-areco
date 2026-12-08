# Areco Studio — Copiloto Governado de Dicionário de Dados e Relatórios ERP

Protótipo funcional construído em **React, JavaScript, Tailwind CSS (Vite)** e **lucide-react** demonstrando a modernização de uma plataforma de customização de ERP (inspirada no fluxo de Dicionário de Dados e Relatórios Avançados do Areco Manager) com um **Copiloto de IA seguro, auditável e sem acesso direto a SQL**.

---

## 1. O Problema

Analistas de negócio que operam ERPs enfrentam dois obstáculos recorrentes ao adaptar relatórios:
1. **Barreira técnica:** nomes crus de banco (`dt_LimiteEntrega`, `QtdSaldo`, `cd_HistFin`), múltiplas janelas de consulta e layout manual de bandas.
2. **Risco operacional silencioso:** uma única consulta (`OID`) alimenta vários relatórios, cubos de BI e automações (*Locais dependentes*). Salvar por cima sem perceber quebra outros processos da empresa ou expõe campos restritos (como margem de lucro e custo unitário interno) a grupos sem permissão.

---

## 2. Arquitetura de Segurança Agêntica

**Regra de ouro:** o agente de IA **não acessa o banco de dados diretamente** e **nunca escreve ou executa SQL livre**.

Toda a inteligência reside em [`src/agente/motorAgente.js`](src/agente/motorAgente.js), onde o copiloto opera exclusivamente por meio de **4 funções permitidas** sobre metadados autorizados para o perfil logado:

1. `buscar_campos(intencao, perfil)` — traduz termos de negócio em português para campos homologados do Dicionário de Dados e bloqueia imediatamente qualquer campo restrito não autorizado para o grupo do usuário.
2. `propor_estrutura(rascunho, camposAutorizados, intencao)` — gera um diff estruturado de colunas, campos calculados (ex.: *Dias de Atraso*), filtros e ordenações em modo rascunho.
3. `checar_impacto(consultaOid)` — consulta o grafo de **Locais dependentes** vinculados à consulta (relatórios, cubos de BI e automações).
4. `gerar_previa(estrutura, perfil)` — calcula a tabela de prévia e totalizadores em tempo real, aplicando filtragem de defesa em profundidade para nunca expor colunas restritas a perfis sem acesso.

**Controle humano obrigatório:** a IA propõe apenas rascunhos destacados visualmente. A aprovação item-a-item, a decisão entre criar novo OID ou atualizar versão, a visibilidade por grupo e o **Desfazer (Rollback)** pertencem exclusivamente à pessoa.

---

## 3. Design System e Estados Obrigatórios de UX

- **Tokens semânticos** em [`src/index.css`](src/index.css): diferenciação clara entre superfícies (`--color-canvas`, `--color-rail`, `--color-panel`), autoridade humana (`--color-human-600` azul cobalto), propostas da IA (`--color-ai-600` verde-mineral), alertas de impacto (`--color-impact-*` âmbar), bloqueio de governança (`--color-blocked-*` carmesim) e fonte monoespaçada (`IBM Plex Mono`) para códigos `OID` e chaves do dicionário.
- **Componentes reutilizáveis:** `Badge`, `StatusPill`, `AgentToolStep`, `DiffTag`, `AuditDrawer` e `ImpactModal`.
- **5 Estados de UX demonstráveis ao vivo:**
  1. **Empty State:** clique em **`+ Novo Relatório com IA`** ou no logo **Areco Studio** para iniciar um relatório do zero em linguagem natural sem SQL.
  2. **Carregamento Progressivo:** ao enviar qualquer comando ao Copiloto, acompanhe passo a passo `buscar_campos()` → `propor_estrutura()` → `checar_impacto()` → `gerar_previa()`.
  3. **Bloqueio de Governança / Permissão:** com o perfil **Analista Comercial**, clique no chip *"Incluir coluna de margem de lucro e custo unitário"* para ver o bloqueio explicativo com botão direto **Testar como Gestor Comercial**.
  4. **Prevenção de Risco (Locais Dependentes):** no relatório `OID 30143` (*Carteira de Pedidos*), gere um rascunho e clique em **Revisar e Gravar** — o modal exibe os 3 locais dependentes e pré-seleciona **Salvar como Novo Relatório (Novo OID)**.
  5. **Desfazer (Rollback):** após gravar qualquer alteração, clique em **Desfazer alteração** no banner verde de confirmação (ou no botão **Desfazer** do cabeçalho) para restaurar instantaneamente o estado anterior e registrar o evento na aba **Auditoria**.

---

## 4. Como Rodar o Projeto

Pré-requisitos: Node.js 18+ e npm.

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar servidor de desenvolvimento
npm run dev

# 3. Validar compilação TypeScript e build de produção
npm run build
```

### Roteiro sugerido de teste (2 minutos)
1. **Fluxo feliz + Alerta de Impacto:** com `OID 30143` (*Carteira de Pedidos*) selecionado, clique no 1º chip (*"Adicionar coluna de dias de atraso e filtrar apenas pedidos com saldo pendente"*). Observe a execução das 4 ferramentas, revise os `DiffTag` na barra superior e clique em **Revisar e Gravar**. Note o alerta dos 3 locais dependentes e a pré-seleção de **Salvar como Novo Relatório (Novo OID)**.
2. **Rollback instantâneo:** confirme a gravação e clique em **Desfazer alteração** no banner de confirmação. Abra a aba **Auditoria** para conferir a trilha completa.
3. **Filtro + Ordenação:** clique no 2º chip (*"Mostrar apenas pedidos atrasados acima de R$ 10.000 ordenados pelo maior valor"*) e observe a prévia e os totalizadores atualizarem em tempo real.
4. **Bloqueio de Permissão ao vivo:** com o perfil **Analista Comercial** ativo na barra esquerda, clique no 3º chip (*"Incluir coluna de margem de lucro e custo unitário"*). Veja o card de bloqueio de governança e clique em **Testar como Gestor Comercial** para validar a liberação imediata e o travamento automático de visibilidade para o grupo *Gestão*.
5. **Estado Vazio (Novo Relatório):** clique em **+ Novo Relatório com IA** no topo da barra lateral.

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
│   ├── AreaRelatorio.jsx          # Workspace central, barra de filtros manuais/IA e prévia
│   ├── BarraLateral.jsx           # Lista de relatórios com lixeira e seletor de perfil
│   ├── ModalExcluirRelatorio.jsx  # Confirmação segura para apagar relatórios
│   ├── ModalImpacto.jsx           # Revisão, locais dependentes e visibilidade
│   ├── ModalImpressao.jsx         # Versão corporativa para impressão / PDF
│   ├── PainelAuditoria.jsx        # Linha do tempo completa de auditoria
│   └── PainelCopiloto.jsx         # Painel direito (Assistente + Auditoria)
├── dados/
│   └── bancoSimulado.js           # Perfis, dicionário, filtros rápidos e 14 pedidos B2B
├── utilitarios/
│   └── formatadores.js            # Formatação BRL (R$), dd/mm/aaaa e versionamento
├── App.jsx                        # Orquestração de estados, bloqueio de gravação e rollback
└── index.css                      # Design tokens semânticos e @media print
```

---

## 6. Uso de IA no Desenvolvimento

Este protótipo foi desenvolvido com apoio de assistente de IA (Antigravity / Gemini) seguindo práticas de engenharia assistida:
- **Design System e Arquitetura:** definição de tokens semânticos, separação visual entre ações humanas (azul cobalto) e sugestões da IA (verde-mineral), e modelagem da engine determinística com 4 ferramentas isoladas.
- **Implementação:** geração estruturada dos componentes React + TypeScript estrito (`strict: true`), dados realistas de pedidos B2B em português e tratamento dos 5 estados obrigatórios de UX.
- **Revisão e Validação:** revisão de acessibilidade, estados de bloqueio de permissão (incluindo sanitização defensiva ao trocar de perfil), verificação de tipagem com `tsc -b`, build de produção com `vite build` e inspeção visual da interface em navegador real.
- **Documentação:** estruturação colaborativa do [`DISCOVERY.md`](DISCOVERY.md) e deste `README.md`.
