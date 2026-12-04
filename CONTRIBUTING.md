# Guia de Contribuição

Obrigado por querer contribuir com o Alugô!

## Fluxo de trabalho

1. Faça um `fork` do repositório e clone o seu fork.
2. Crie uma branch a partir da `main`: `git checkout -b feature/minha-feature`.
3. Instale as dependências (`npm install`) e configure o `.env` a partir do `.env.example`.
4. Faça as alterações **seguindo o padrão MVC**: rotas e controllers só orquestram; as regras de negócio ficam em `services`.
5. Rode os testes (`npm test`) e, se alterou regras ou o modelo, atualize os diagramas em `docs/diagramas`.
6. Faça commits no padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/):
   - `feat:` nova funcionalidade
   - `fix:` correção de bug
   - `docs:` documentação
   - `test:` testes
   - `refactor:` melhoria de código sem mudar comportamento
7. Envie a branch (`git push origin feature/minha-feature`) e abra um **Pull Request** descrevendo a mudança.

## Regras do projeto

- Nunca versione o arquivo `.env` ou qualquer senha.
- Toda regra de negócio nova deve ser registrada em `docs/regras-de-negocio.md` e ter teste automatizado.
- Mudanças no modelo de dados devem ser refletidas em `docs/modelo-de-dominio.md` e no diagrama de classes.
