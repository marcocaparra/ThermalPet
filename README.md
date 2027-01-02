# ThermalPet — Monitoramento térmico para aplicações veterinárias

O ThermalPet foi apresentado na **FECEG 2026** como proposta de acompanhamento térmico durante a recuperação anestésica de animais. Neste repositório, apresento o painel demonstrativo em React e TypeScript. A interface permite comparar dois pontos de uma manta com aferições corporais registradas manualmente e consultar o histórico da sessão.

[Abrir a demonstração](https://thermalpet.vercel.app/) · [Consultar a ficha da Mel](https://thermalpet.vercel.app/#pacientes/sol)

**A demonstração usa dados simulados.** O navegador gera as curvas da manta. A temperatura corporal vem de um registro manual separado. O painel não controla um equipamento físico. Os valores exibidos, inclusive o ajuste de 37,0 °C, são ilustrativos e não constituem orientação clínica.

## Roteiro de demonstração

1. Abra **Pacientes** e clique em **Ver ficha**. É possível consultar a ficha de Mel sem iniciar o acompanhamento. Volte à lista e clique em **Selecionar** para habilitar o monitoramento e o histórico.
2. Em **Monitoramento térmico**, compare as duas curvas da manta. Pause a simulação e observe que o relógio de Brasília no cabeçalho continua avançando.
3. Registre uma aferição fictícia com horário dentro da sessão, instrumento e local de medição. Confira o registro no **Histórico**. As leituras da manta continuam independentes da aferição.
4. Adicione uma observação e uma orientação. A ficha exibe as duas orientações mais recentes. Consulte os registros anteriores no histórico.
5. Em **Mantas**, abra **MANTA-001** e selecione cada sensor NTC no desenho. Expanda **Detalhes técnicos** para consultar a proposta de hardware.

A interface apresenta uma paciente e uma manta. Usei uma fotografia real de uma cadela. Mel é um nome fictício. O atendimento e as medições pertencem ao cenário fictício. Use somente dados de teste.

## Como o painel organiza as leituras

O [simulador](src/domain.ts) começa com 12 minutos de histórico. A cada cinco segundos de sessão, ele calcula duas novas amostras usando funções matemáticas. Os cartões e o [gráfico](src/components/SensorChart.tsx) usam a mesma série. O gráfico conserva até 360 amostras.

O [relógio da sessão](src/clock.ts) para quando a aba fica oculta ou quando o usuário pausa a simulação. Ao retomar, o tempo oculto fica fora da contagem. O [relógio do cabeçalho](src/components/LocalClock.tsx) acompanha a hora de Brasília.

A linha do tempo mostra até 100 eventos por filtro. O histórico recebe um registro automático a cada cinco minutos simulados. No início, há registros nos minutos 0, 5 e 10. O próximo aparece no minuto 15, após três minutos de simulação ativa. Aferições, observações e orientações entram assim que o usuário as salva.

### Persistência e reinício

Para apagar os registros, a busca e a seleção deste navegador, feche as outras abas da demonstração e confirme **Limpar dados locais** na barra lateral. A página recarrega e salva um novo cenário fictício. Repita em cada endereço e perfil utilizado.

O [gerenciador de sessão](src/store.tsx) grava o estado no `localStorage` do navegador. Ao recarregar no mesmo endereço e perfil, o painel recupera a sessão válida, inclusive a seleção e a pausa. Se o armazenamento estiver indisponível ou o conteúdo salvo for inválido, a aplicação pode iniciar outro cenário.

- **Desselecionar** muda o contexto da tela e preserva os registros.
- **Reiniciar cenário** pede confirmação e restaura os dados iniciais, mantendo a seleção e a busca.
- A sessão mantém até 1.000 eventos, 200 aferições e 200 orientações. Quando uma coleção atinge seu limite, os registros mais antigos cedem espaço aos novos.

O protótipo funciona sem conta, banco remoto ou sincronização entre dispositivos. O perfil administrativo exibido na tela faz parte da demonstração.

## Manta térmica e limites do protótipo

A [tela da manta](src/screens/Blanket.tsx) apresenta o seguinte percurso proposto para o circuito:

```text
Dois termistores NTC → ESP32 → estágio de potência com MOSFET
```

O conceito prevê controle local e proteção térmica independente. A dimensão aproximada de 40 × 60 cm foi pensada para gatos e cães pequenos. A adequação ao porte de Mel permanece sem validação.

O repositório contém o frontend e o simulador. O desenvolvimento do firmware, a conexão de sensores físicos, o dimensionamento do circuito e os ensaios de segurança exigem validação separada. Não há evidência de certificação ou de eficácia clínica nesta versão.

## Execução local

Use Git com acesso ao repositório, Node.js e npm. O ambiente original usou Node.js 24.14.1 e npm 11.13.0. A revisão também verificou o projeto com Node.js 26.13.0 e npm 11.20.0.

```bash
git clone https://github.com/marcocaparra/ThermalPet.git
cd ThermalPet
npm ci
npm run dev -- --host 127.0.0.1 --strictPort
```

Abra o [painel local](http://127.0.0.1:5173/). Para encerrar o servidor, pressione Ctrl+C. O cenário funciona sem credenciais, placa ou serviços externos.

## Testes e build

Execute na raiz do projeto:

```bash
npm test
npm run typecheck
npm run lint
npm run build
npm run preview -- --host 127.0.0.1 --strictPort
```

Os [testes com Vitest](src/domain.test.ts) verificam a geração das séries, a pausa, a validação de formulários, a ordem dos eventos e a recuperação do estado local. O TypeScript verifica os tipos e o Oxlint analisa o código. O Vite gera os arquivos de produção em `dist/`, conforme a [configuração da Vercel](vercel.json).

Abra a [prévia do build](http://127.0.0.1:4173/). Selecione Mel, pause a simulação e recarregue a página. Confira se a opção **Continuar** aparece. Em seguida, confirme **Reiniciar cenário** e verifique se a sessão volta a avançar. A prévia e o servidor de desenvolvimento usam portas diferentes e têm armazenamento separado.

## Interface e recursos visuais

A [aplicação React 19](src/App.tsx) reúne as [telas](src/screens/) e os [formulários](src/components/Forms.tsx). O painel usa Recharts para os gráficos, Tailwind CSS 4 e [estilos próprios](src/App.css) para a apresentação, além de Lucide React para os ícones.

A interface prioriza telas de computador e usa a identidade laranja de 2026. O repositório preserva o [banner](public/brand/thermalpet-banner.png), o [símbolo](public/brand/thermalpet-symbol.png), as [variantes da marca](public/brand/) e a [foto de Mel](public/patients/sol.png). A fonte Fustat é distribuída localmente sob a [SIL Open Font License](public/licenses/Fustat-OFL.txt).

## Histórico da demonstração

A revisão de 21 de outubro de 2026 substituiu o seletor suspenso pela seleção na página Pacientes. O [registro original da revisão e dos testes de navegador](https://github.com/marcocaparra/ThermalPet/blob/152d13a45043c91b2a152637a12c5f062711ff31/README.md) preserva as notas de entrega de Marco Caparra e os limites da avaliação em desktop. As revisões seguintes acrescentaram a persistência local e ajustes na leitura de datas.
