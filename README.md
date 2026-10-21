# ThermalPet — Dashboard FECEG 2026

Revisão final implementada em 21/10/2026 sobre o front-end existente. A identidade laranja e os fluxos abaixo substituem a paleta amarela e a seleção por dropdown das revisões anteriores. Documentos históricos do projeto foram preservados.

## Abrir

Ambiente validado: Node 24.14.1 e npm 11.13.0. Sem novas dependências nesta revisão.

```powershell
cd 'C:\Users\marco\OneDrive\Desktop\ThermalPet\frontend'
npm install
npm run dev
```

O Vite informa a URL de desenvolvimento, normalmente `http://127.0.0.1:5173/`. Build local: `npm run build`; para servi-lo, `npm run preview` (normalmente `http://127.0.0.1:4173/`). Publicação prevista no GitHub privado de Marco e Vercel de produção; endereços confirmados no registro de entrega abaixo.

## Navegação e cenário

- A aplicação abre sem paciente selecionada. Existe somente Sol (PAC-001), golden retriever, fêmea, 4 anos, 27,4 kg, e uma MANTA-001.
- **Ver ficha** consulta os dados sem selecionar. Só a página **Pacientes** executa seleção/desseleção, sempre sem apagar os registros; o atalho Ir para Pacientes da Visão geral leva a essa página. Selecionar permanece na lista e apresenta confirmação. A busca é preservada ao voltar da ficha.
- A Visão geral sem seleção oferece acesso à ficha, informações derivadas do estado e atividades recentes. Com seleção, mostra sensores, gráfico, aferição manual, sessão e acontecimentos; não repete a tabela de pacientes.
- O cabeçalho tem contexto não clicável e data/hora real em America/Sao_Paulo. Este relógio continua avançando quando a sessão fictícia é pausada.
- Atendimento: **Castração programada**, recuperação anestésica, responsável **Dr. Bretas**. O perfil da interface permanece Marco Caparra — Admin.
- Monitoramento e Histórico sem seleção mostram um CTA para Pacientes. A ficha pode ser consultada sem seleção e mantém seus dados. Não há autenticação ou habilitação veterinária atribuída ao usuário.

## Registros e relógio de sessão

O cenário começa com 12 minutos de histórico fictício. O relógio lógico avança em passos de 5 segundos; cartões e gráfico compartilham as duas séries. Até 360 amostras ficam no gráfico. Somente fronteiras de 5 minutos geram leituras periódicas na timeline, inicialmente em t=0, 5 e 10 minutos; a próxima é t=15. Pausa/aba oculta suspendem esse relógio sem compensação retroativa nem timers por página.

Temperatura corporal só muda por aferição manual. O formulário aceita decimal com vírgula ou ponto convertido, rejeita texto/formato inválido, horário fora da sessão e instrumento Outro sem descrição. Instrumento e local são campos separados. O tempo desde a última aferição usa o relógio da sessão, não o relógio real.

Observações podem ter categoria; aferições, observações e orientações entram imediatamente no Histórico com horário e autor. **Adicionar orientação** cria um registro independente com ID e preserva os anteriores; a ficha mostra as duas mais recentes. Não há edição retroativa de orientações.

Todos os dados ficam na memória da aba. Recarregar limpa seleção/registros adicionados. Reiniciar o cenário exige confirmação e restaura os dados iniciais, mantendo seleção e busca. Limites técnicos da memória: 360 amostras gráficas, 1000 eventos, 200 aferições e 200 orientações; acima dos limites os mais antigos saem do buffer. O Histórico apresenta até 100 eventos por filtro.

## Assets, tipografia e cores

Assets fornecidos pelo usuário em `public/brand/` e `public/patients/sol.png`. Foto real da Sol em todas as representações; marca horizontal na sidebar expandida com recorte visual das margens vazias por CSS, sem reescrever/deformar a arte; símbolo na sidebar recolhida e favicon. As variantes de logo também estão disponíveis. Nenhuma mudança automática de tonalidade foi aplicada às imagens.

Paleta primária `linear-gradient(105deg, #FF9100 0%, #FF6B00 100%)`, texto grafite quente `#241B14`. `#FF5400` é apenas detalhe de marca. Fustat distribuída localmente com licença SIL OFL em `public/licenses/Fustat-OFL.txt`. TT Firs Neue continua pendente por ausência de arquivo/licença autorizados. Algarismos térmicos usam `tabular-nums` somente nos dígitos: a Fustat também alarga espaços e pontuação quando o recurso é aplicado globalmente.

## Arquivos principais alterados

- `src/App.tsx`, `components/LocalClock.tsx`, `PatientTable.tsx`: shell, contexto, relógio e seleção; dropdown antigo removido.
- `src/screens/Overview.tsx`, `Patient.tsx`, `Monitoring.tsx`, `History.tsx`, `Blanket.tsx`: composições e fluxos revisados.
- `src/components/Forms.tsx`, `Select.tsx`, `GuidanceList.tsx`, `Toast.tsx`, `shared.tsx`: registros, controles, feedback e dados compartilhados.
- `src/domain.ts`, `domain.test.ts`: cenário, orientações independentes, seleção/busca e testes.
- `src/App.css`, `src/index.css`, `index.html`, assets locais: identidade, fontes, foco, movimentos e favicon. Simulador/relógio e desenho da manta reaproveitados.

## Verificar

```powershell
npm test
npm run typecheck
npm run lint
npm run build
```

Dezenove testes aprovados, incluindo cadências separadas, períodos t=0/5/10/15, preservação de dados ao selecionar/desselecionar, orientações independentes, métodos de aferição, categorias, pausa/reset e limpeza do relógio. Testes de intervalo usam relógio controlado, sem esperar cinco minutos reais.

## Limites científicos e de escopo

Somente front-end, dados de cenário, sem API/cloud/backend ou dispositivo conectado. Os valores e o ajuste de 37,0 °C são ilustrativos; não representam parâmetros clínicos validados. A manta não informa automaticamente condição corporal. Arquitetura, proteção e dimensão aproximada de 40 × 60 cm continuam propostas técnicas sem adequação comprovada ao porte da Sol. As limitações ficam no detalhe expansível da manta. Não há alegação de recuperação real, segurança validada ou certificação.

Tema claro, desktop-first. Mobile completo, leitor de tela/Lighthouse formais, exportação e implantação não fazem parte desta entrega.

## Verificação no navegador — 21/10/2026

Build de produção inspecionado em 1366 × 768 e 1920 × 1080: sidebar expandida/recolhida, dois estados da visão geral, ficha sem seleção, busca preservada, seleção/desseleção, formulários e validações, filtros, três orientações independentes (duas novas), detalhe da manta, cancelamento e confirmação de reset. Reset restaurou aferição inicial de 37,4 °C e manteve a seleção. Observadas atualizações reais em passos de cinco segundos, com aferição corporal inalterada; relógio local avançou durante pausa do cenário. Foco restaurado no fechamento dos diálogos. Sem overflow horizontal ou mensagens de erro/aviso no console nas telas verificadas. Leitor de tela e Lighthouse formais não executados.


## Auditoria integral — 21/10/2026

Revisão incremental: Dr. Bretas / Admin, curvas com precisão integral (arredondamento só na apresentação), séries sem animação completa a cada tick, diferencial calculado pelos valores exibidos, ordem cronológica estável em todas as timelines, copy e relógios explicitamente separados, limites de entrada corporal de 20 a 45 °C (regra do formulário, sem significado diagnóstico), local e instrumento personalizados, submissão única e orientações independentes com arquivo expansível. Gradiente de duas cores, scrollbar nativa pálida, foco de teclado e separação visual no dashboard.

Estado somente em memória: navegar ou selecionar não apaga os dados; recarregar cria uma nova sessão demonstrativa com histórico inicial. Não há armazenamento antigo para migrar. Pausa/aba oculta congelam o tempo ativo sem recuperação de intervalos. Isso pode fazer o horário simulado ficar atrás do relógio local, ambos agora rotulados.

Verificações automatizadas: 19 testes, typecheck, lint e build aprovados. Novos testes cobrem precisão, ordem e desempate, diferencial compatível, faixa de entrada e autoria. TT Firs Neue permanece pendente de licença/asset; Fustat local efetivamente utilizada. Sem backend, autenticação ou telemetria real.

Inspeção desta auditoria: 1366 × 768 e 1920 × 1080, visão geral com/sem seleção, ficha sem seleção, estado vazio próprio do Histórico, pausa, validação de 99 °C rejeitada e aferição 37,8 °C com local personalizado salva, diferenciais coerentes, retorno da manta acima do header (topo ~102 px versus header 72 px), filtros por origem/período. Sem redesenho mobile ou ensaio clínico. Rotas por hash dispensam rewrite na Vercel. Os documentos locais históricos em docs/ ficam preservados e fora do commit/publicação.

## Publicação verificada — 21/10/2026

- GitHub privado: https://github.com/marcocaparra/thermalpet, branch main, proprietário marcocaparra (Marco Caparra).
- Vercel: thermalpet, escopo marcocaparras-projects, Node 24.x, Vite, raiz do repositório, build npm run build, saída dist. Integração GitHub conectada para deploys automáticos.
- Produção: https://thermalpet.vercel.app, alias confirmado pela Vercel. Primeiro deployment Ready: dpl_5MDwvRYP3PitLmYGYv1mrsUDTF7i, a partir de e7cc686f68ef3b840a6ec33ffac416134c92ca4a.
- HTTP 200 público para HTML, foto Sol, banner, símbolo, CSS e módulos JS. Ficha acessada diretamente por #pacientes/sol, sem selecionar; navegação para Pacientes, seleção, monitoramento e pausa funcionaram na produção. Orientação adicional salva sem substituir a inicial, com toast e autor Dr. Bretas. Console da ficha de produção sem erros/avisos.
- Navegador inspecionado em 1366×768 e 1920×1080. Houve timeouts intermitentes na automação do navegador; não equivalem a teste concluído. Demais invariantes (múltiplas orientações, reset, pausa, aba oculta e limites) cobertos pelos 19 testes. Leitor de tela e Lighthouse formais não executados.

O pitch histórico menciona Luna; a demonstração atual usa Sol, conforme pedido vigente. Os documentos de origem não foram alterados.
