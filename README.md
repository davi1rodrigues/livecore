# LiveCore Studio
Produção profissional, naturalmente simples.

Projeto escolar inspirado no OBS Studio, com foco em organizar cenas e preparar uma transmissão. A interface busca a simplicidade do StreamYard. Integrantes: preencher com os nomes reais do grupo antes da entrega. A referência OBS precisa da aprovação do professor, conforme alinhamento inicial do projeto.

## Abrir no VS Code
Abra esta pasta no VS Code e pressione **Ctrl+Shift+B** para executar a tarefa **Iniciar LiveCore** no terminal integrado. Deixe esse terminal aberto e acesse http://localhost:3000. Não use o botão **Go Live**: ele serve apenas arquivos estáticos e não inicia a API.

## Execução
Requer Node.js 18+ e MySQL. Execute schema.sql no MySQL, copie .env.example para .env e configure as credenciais e um JWT_SECRET aleatório longo. No terminal, dentro da pasta: `npm install`, `npm start`. Abra http://localhost:3000. Use localhost ou HTTPS para captura de câmera/tela. Não publique o .env.

## Escopo implementado no código
Cadastro/login com bcrypt e JWT de 2 horas, edição de nome do perfil, CRUD de produções com data opcional, oito modos com conjuntos iniciais de cenas, criação/listagem/renomeação/exclusão de cenas, captura local de câmera ou tela, composição em canvas com texto e nome da cena, corte lógico de cena, controle de volume e medidor de uma fonte, gravação local com MediaRecorder, painel essencial/profissional e layout responsivo. Os recursos de mídia dependem de permissões e suporte do navegador. A interface não transmite para serviços externos; o corte entre cenas é lógico e não corresponde a duas saídas de vídeo independentes.

## Arquitetura
HTML/CSS/JS -> API REST Express/JSON -> MySQL. Consultas parametrizadas e acesso por proprietário. Tabelas users 1:N productions 1:N scenes 1:N sources. A tabela sources é preparação para evolução, ainda não usada na interface/API.

## API
- POST /api/register {name,email,password}
- POST /api/login {email,password} -> token
- GET /api/profile; PATCH /api/profile {name}
- GET /api/productions; POST /api/productions {title,mode,scheduled_at}
- PUT /api/productions/:id (mesmos campos); DELETE /api/productions/:id
- GET /api/productions/:id/scenes; POST /api/productions/:id/scenes {name}
- PATCH /api/scenes/:id {name}; DELETE /api/scenes/:id
Rotas após login exigem Authorization: Bearer TOKEN. Respostas JSON, erros 400/401/404/409/500 conforme operação.

## Banco de dados
O arquivo `schema.sql` define como criar o banco `livecore` e as tabelas `users`, `productions`, `scenes` e `sources`. O banco local do projeto foi conectado e verificado; em outro computador, configure `.env` a partir de `.env.example`, execute o script no MySQL e então inicie o servidor.

## Validação
`npm run check` verifica a sintaxe do servidor e do JavaScript do navegador. O teste funcional exige um MySQL acessível e validação no navegador com as permissões de mídia concedidas. Não declare os testes de cadastro, persistência, captura ou gravação como concluídos antes de executá-los.

## Entrega escolar e próximos passos
O roteiro de planejamento e apresentação está em `PLANEJAMENTO-E-APRESENTACAO.md`. O código e a documentação estão publicados em https://github.com/davi1rodrigues/livecore. Antes da apresentação, preencher integrantes e contribuições reais, confirmar a aprovação da referência escolhida com o professor e fazer uma demonstração funcional. Não afirmar que a versão é equivalente ao OBS nem que oferece RTMP.

## Slides da apresentação
Arquivo PowerPoint: [`docs/LiveCore-Studio-Apresentacao.pptx`](docs/LiveCore-Studio-Apresentacao.pptx). O arquivo reúne os sete slides para apresentação em aula.

