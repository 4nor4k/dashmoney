# Financeiro

App de controle financeiro pessoal: contas, cartão de crédito, categorias
e transações (com despesas fixas e parceladas). PWA instalável no celular.

React + Vite no front, Supabase (Postgres + Auth) como banco, deploy na
Vercel.

> ⚠️ **Disclaimer**: este aplicativo foi inteiramente desenhado e projetado
> por **4nor4k**, e desenvolvido com o **Claude Code**. Toda a arquitetura,
> as decisões de produto e o design visual partiram do 4nor4k; o Claude Code
> foi usado como ferramenta de implementação ao longo do processo.

---

## O que o app faz

**Visão geral**: saldo total, pilha de contas, receitas e despesas do mês
(navega mês a mês), limites de gasto por categoria, balanço anual, despesas
por categoria e próximas transações pendentes. O ícone de olho esconde
todos os valores.

**Registro rápido**: o botão **+** abre o formulário com o teclado no valor,
a última conta usada já escolhida e as categorias como botões (as mais
usadas primeiro). "Já paguei / Vou pagar" é escolhido na hora: gasto de hoje
numa conta comum já entra como pago; data futura e cartão de crédito ficam
em aberto. Sem categoria escolhida, a transação vai para **Outros**.

**Transações**: despesas e receitas com descrição, categoria, conta e data.
Só entram no saldo as pagas/recebidas (dá pra marcar e desfazer depois).
Filtros por conta, categoria e status (pago/vencido/pendente).

**Recorrência**: **fixa** (repete todo mês, sem fim) ou **parcelada**
(número definido de parcelas). Editar ou excluir uma ocorrência pergunta se
vale só para aquele mês ou também para os próximos.

**Contas**: contas comuns e cartão de crédito. No cartão, o limite usado é
a soma das despesas pendentes, e pagar a parcela libera o limite. Ícone,
cor e ordem personalizáveis (arraste pela alça).

**Categorias**: separadas por despesa/receita, com ícone, cor e (nas
despesas) limite mensal opcional, mostrado como barra de progresso na Visão
geral. Excluir uma categoria move as transações dela para Outros.

**Primeiro acesso**: o usuário novo já recebe a conta **Carteira** e um
conjunto de categorias básicas, pra registrar o primeiro gasto sem
configurar nada.

**Calculadoras**: calculadora comum (a conta continua ao trocar de tela) e
simulador de juros compostos.

**Biometria**: trava opcional do app com Face ID/Touch ID/digital
(WebAuthn, local no aparelho). Ativa no menu ☰ do celular.

**Modo demo**: botão na tela de login que abre o app com dados de exemplo,
sem conta nem Supabase. Os dados ficam só em memória.

---

## Rodando localmente

```bash
npm install
cp .env.example .env   # preencha com as chaves do Supabase
npm run dev
```

Sem `.env`, o app abre e o modo demo funciona; só o login real fica
indisponível.

## Setup

### Supabase
1. Crie um projeto em [supabase.com](https://supabase.com).
2. **SQL Editor > New query**: cole e rode `supabase/schema.sql`. Ele cria as
   tabelas e as regras de segurança (RLS), e pode ser rodado de novo.
   Banco criado antes? Rode também os arquivos de `supabase/migrations/`.
3. **Project Settings > API Keys**: copie a Project URL e a Publishable
   (anon) key para o `.env`:
   ```
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```
4. **Authentication > URL Configuration**: defina Site URL e Redirect URLs
   com o domínio publicado.

### Vercel
Importe o repositório, adicione as duas variáveis acima em **Environment
Variables** e faça o deploy. Se mudar uma variável depois, faça
**Redeploy**.

## Instalar como app (PWA)
- **Android/Chrome**: "Instalar app" ou menu > "Adicionar à tela inicial".
- **iPhone/Safari**: Compartilhar > "Adicionar à Tela de Início".

---

## Estrutura

```
src/
  pages/        uma tela por arquivo (só apresentação)
  components/   navegação, modais, seletores
  context/
    AuthContext.jsx   sessão do Supabase + modo demo
    DataContext.jsx   carrega os dados e expõe as ações (criar/editar/excluir)
    tabela.js         CRUD otimista genérico (atualiza a tela, desfaz se o banco recusar)
  lib/
    financas.js       regras de negócio: saldos, limite do cartão, totais, limites, gráficos
    padroes.js        conta e categorias criadas no primeiro acesso
    recorrencias.js   geração de ocorrências fixas e parceladas
    datas.js          datas no fuso local
    mockData.js       dados do modo demo
supabase/
  schema.sql    schema completo (instalação do zero)
  migrations/   ajustes para bancos já existentes
```

As regras de cálculo ficam em `lib/` (funções puras, sem React), então as
telas podem ser redesenhadas sem tocar na lógica.

---

<p align="center">
  <sub>Desenhado e projetado por <strong>4nor4k</strong> · desenvolvido com</sub>
  <br/>
  <img src="https://img.shields.io/badge/Claude%20Code-D97757?style=for-the-badge&logo=claude&logoColor=white" alt="Built with Claude Code" />
</p>
