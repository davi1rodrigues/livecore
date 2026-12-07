# LiveCore Studio — status conforme o PDF

## Resposta sobre o banco

Sim. Conectei ao MySQL local usando a configuração do projeto, sem exibir credenciais, e confirmei o banco `livecore` com as tabelas `users`, `productions`, `scenes` e `sources`. O script `schema.sql` também documenta como recriá-lo em outro computador.

## Requisitos da atividade

| Exigência do PDF | Situação observada |
|---|---|
| Interface baseada em aplicação existente | Presente; referência definida no projeto como OBS Studio. A aprovação do professor ainda deve ser confirmada. |
| Layout responsivo | Implementado em CSS, com regras para telas menores. |
| Cadastro, autenticação e perfil | Implementados; cadastro/login com hash de senha e JWT, edição de nome. |
| Banco relacional | Banco local confirmado; quatro tabelas relacionais verificadas. |
| CRUD | CRUD de produções; cenas podem ser criadas, listadas, renomeadas e excluídas. |
| API REST própria e integração front-end/back-end/banco | Implementadas no código via Express, JSON e MySQL. A sintaxe foi verificada; não foi feita uma bateria funcional de API. |
| Validação, erros, proteção de rotas e controle de acesso | Implementados em nível básico; rotas autenticadas e consultas por proprietário. |
| Funcionalidades específicas da plataforma | Modos, cenas, captura local, overlay de texto, controle básico de áudio e gravação local. Não há RTMP. |
| README, tecnologias, execução, API e schema | Documentados no README e `schema.sql`; nomes dos integrantes ainda faltam. |
| Planejamento, requisitos, regras, arquitetura e modelagem | Preparados em `PLANEJAMENTO-E-APRESENTACAO.md`. |
| Divisão de tarefas e contribuições dos integrantes | Tabela pronta, mas precisa de nomes e contribuições reais do grupo. |
| Git/GitHub e entrega por repositório | Repositório público criado pelo usuário e agora preenchido com código, README, schema, planejamento e status: https://github.com/davi1rodrigues/livecore. A pasta local não está conectada como checkout Git. |
| Apresentação: referência, funções, funcionamento, arquitetura, desafios e contribuições | Roteiro preparado; é preciso ensaiar com banco, navegador e mídia funcionando. Cada integrante deve explicar sua contribuição real. |

## Alterações feitas nesta continuação

- Rotas e controles para renomear e excluir cenas, protegidos por autenticação e propriedade da produção.
- Regra na interface para impedir que a última cena seja removida.
- README atualizado para descrever o escopo real, o estado do banco, as rotas de cena e os limites de transmissão.
- Planejamento, modelo de dados, tabela de responsabilidades e roteiro de demonstração em `PLANEJAMENTO-E-APRESENTACAO.md`.
- Arquivos do projeto publicados no repositório GitHub indicado pelo usuário. A listagem foi conferida e não contém `.env`.

## Validações executadas

- `npm run check`: passou para `server.js` e `public/app.js`.
- Conexão somente de leitura com o MySQL: confirmada; banco e tabelas esperadas encontrados.
- Não foram executados testes de navegador, cadastro/CRUD ponta a ponta, permissões de câmera/tela ou gravação. Esses pontos devem ser demonstrados no computador da apresentação.

## O que não alegar na apresentação

O projeto não transmite por RTMP; Preview e Program não são saídas de vídeo independentes; fontes de mídia não são gerenciadas como canais persistidos; o mixer é básico. Descrever essas funções como escopo futuro.

## Pendências para entregar

1. Preencher no README e no planejamento os nomes dos integrantes e contribuições verdadeiras.
2. Confirmar com o professor a referência OBS Studio.
3. Registrar contribuições reais dos integrantes no material e nos commits do grupo.
4. Ensaiar a demonstração com banco e permissões de câmera/tela disponíveis.
