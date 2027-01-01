# Sobra

**Finanças pessoais por conversa, para quem tem renda que varia.**

Você escreve "gastei 32 no mercado" ou "aluguel 1200 dia 10". O Sobra separa o que já tem dono e responde quanto dá para gastar por dia até o próximo dinheiro entrar.

![Conversa em que o Sobra responde se um gasto de R$ 200 cabe no orçamento](imagens/3-posso-gastar.png)

Projeto do desafio [Criando um App de Organização de Finanças Pessoais com Vibe Coding](https://github.com/digitalinnovationone/dio-lab-vibe-coding-app-financas), da DIO, no bootcamp Riachuelo: Criando produtos com IA.

## O que tem aqui

- **[PRD.md](PRD.md):** o prompt final, com problema, público, regras, limites e critérios de aceite.
- **[PROMPTS.md](PROMPTS.md):** o que mudou em relação ao modelo do desafio, e os prompts de construção e do agente.
- **[app/](app/):** o protótipo. Baixe o repositório e abra `app/index.html` no navegador.
- **[testes/](testes/):** os testes das regras.

## Resumo do conceito

Aplicativos de orçamento costumam partir de um salário fixo. O Sobra parte da pergunta de quem trabalha por conta própria: do dinheiro que está na conta, quanto é meu de verdade?

- **Conta a vencer** sai do dinheiro livre antes do vencimento.
- **Dinheiro previsto** define o prazo, mas só entra no saldo quando cair.
- **Valor guardado** deixa de contar como livre.
- **Na dúvida, o agente pergunta.** Ele não adivinha valor, data nem categoria.

![O Sobra mostra opções de categoria quando a mensagem não deixa claro](imagens/2-pergunta-quando-tem-duvida.png)

A decisão principal é separar os papéis: a IA entende a frase, e o código faz a conta. Um erro de interpretação aparece na resposta e pode ser desfeito. Um erro de soma passaria despercebido.

## Interação com a IA

O desafio sugere Copilot ou Lovable. Aqui a ferramenta foi o Claude, que escreveu o PRD, o código e os testes a partir do enunciado e do meu pedido. As imagens são do protótipo em funcionamento.

## Limites do protótipo

- A interpretação das frases é simulada por regras em `app/regras.js`. O prompt do agente está pronto, mas ainda não foi ligado a um modelo.
- Os dados ficam só na página aberta e somem quando ela é recarregada.
- Ele entende um lançamento por mensagem.

Para rodar os testes, com Node 22 ou mais novo:

```sh
node --test testes/*.test.js
```

## Reflexão

**O que funcionou bem?** Escrever os critérios de aceite antes do código. Cada mensagem da tabela virou um teste, e a conferência deixou de depender de opinião.

**O que não funcionou como o esperado?** O modelo de PRD do desafio era aberto demais. "Dicas de economia" e "relatórios simples" cabem em qualquer aplicativo, então foi preciso trocar essas linhas por uma pergunta só.

**O que aprendi sobre conversar com IAs?** A IA entrega o que foi pedido, e não o que você queria. Quando o pedido sai mal formulado, o problema está no pedido.
