# Planejamento e apresentação — LiveCore Studio

## Aplicação de referência

OBS Studio: ferramenta de produção e transmissão com cenas e fontes. O LiveCore adapta a ideia para um projeto escolar de menor escopo: organizar produções e cenas, capturar câmera/tela no navegador e gravar uma composição local. A referência OBS ainda deve ser confirmada com o professor, conforme anotado no README.

## Objetivo e escopo

Construir uma aplicação web responsiva para preparar uma produção ao vivo. O recorte demonstrável inclui conta e perfil, cadastro e organização de produções, cenas iniciais por modo, edição de cenas, captura local, composição com texto, controle básico de áudio e gravação local.

Não fazem parte do recorte atual: transmissão RTMP real, convidados remotos, mixer profissional com canais independentes ou prévia e saída Program independentes. Apresentar essas partes como limites conhecidos, não como funções implementadas.

## Requisitos e regras de negócio

### Funcionais

- Criar conta e autenticar com e-mail e senha.
- Consultar e editar o nome do perfil.
- Criar, listar, editar e excluir produções, com modo e horário opcional.
- Criar, listar, renomear e excluir cenas dentro de uma produção.
- Manter pelo menos uma cena na produção durante a exclusão pela interface.
- Selecionar um dos oito modos e receber cenas iniciais adequadas quando uma produção ainda não tem cenas.
- Solicitar captura local de câmera ou tela, compor a imagem com identificador e texto, controlar o volume de gravação e gravar arquivo local.
- Restringir recursos da API autenticada ao usuário proprietário.

### Não funcionais

- Interface adaptável a telas menores.
- Senhas armazenadas com hash; tokens de sessão com validade limitada.
- Consultas SQL parametrizadas, validação dos campos e respostas de erro.
- Configuração local por `.env`, sem publicar segredos.
- Instruções de instalação, execução, banco de dados e API no README.

## Arquitetura

Navegador (HTML, CSS e JavaScript) → API REST Express/JSON → MySQL. O navegador mantém o token da sessão e chama rotas autenticadas. O servidor valida a sessão e aplica filtro de propriedade em produções e cenas.

## Modelagem relacional

```text
users (1) ─── (N) productions (1) ─── (N) scenes (1) ─── (N) sources
```

- `users`: nome, e-mail único e hash de senha.
- `productions`: proprietário, título, modo, horário opcional e data de criação.
- `scenes`: produção relacionada e nome.
- `sources`: cena relacionada, nome, tipo e visibilidade. A tabela está preparada no schema; o gerenciamento de fontes ainda não está integrado à aplicação.

Script de criação: `schema.sql`.

## Tecnologias

HTML5, CSS3, JavaScript, Node.js, Express, JSON e MySQL. Dependências adicionais: `mysql2`, `bcryptjs`, `jsonwebtoken` e `dotenv`.

## Divisão de responsabilidades

Preencher antes da apresentação com dados verdadeiros do grupo. Não atribuir tarefas sem confirmação.

| Integrante | Responsabilidade/contribuição real | Evidência (commits, telas ou parte explicada) |
|---|---|---|
| [nome] | [preencher] | [preencher] |
| [nome] | [preencher] | [preencher] |
| [nome] | [preencher] | [preencher] |

## Roteiro sugerido para demonstração

1. Apresentar o OBS Studio como referência e explicar o recorte escolar.
2. Mostrar a tela de entrada e criar/acessar uma conta de demonstração.
3. Criar uma produção, escolher um modo e abrir as cenas geradas.
4. Renomear uma cena e demonstrar a regra de não excluir a última.
5. Conceder permissão de câmera ou compartilhamento de tela e mostrar a composição.
6. Aplicar um texto sobreposto, ajustar o volume e gravar alguns segundos; confirmar o arquivo baixado.
7. Explicar o fluxo navegador → Express → MySQL e mostrar `schema.sql` e as relações.
8. Relatar desafios reais e o que ficou fora do escopo, como RTMP.
9. Cada integrante explica sua própria contribuição, com exemplos verdadeiros.

## Checklist antes de apresentar

- [ ] Preencher integrantes, contribuições e evidências.
- [ ] Confirmar com o professor a aplicação de referência (OBS Studio).
- [ ] Instalar/iniciar o MySQL e executar `schema.sql`.
- [ ] Configurar `.env` sem mostrar ou enviar o segredo JWT.
- [ ] Rodar `npm run check` e iniciar a aplicação com `npm start`.
- [ ] Validar login, CRUD de produções/cenas e isolamento entre contas.
- [ ] Testar captura e gravação no navegador/maquina da apresentação; conceder permissões antes.
- [x] Publicar o código e a documentação no repositório GitHub: https://github.com/davi1rodrigues/livecore (o `.env` foi excluído).
- [ ] Registrar contribuições reais de cada integrante no histórico do grupo.
- [ ] Não afirmar suporte RTMP ou transmissão externa.
