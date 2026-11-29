<p align="center">
  <img src="public/icon-512.png" alt="Dashmoney" width="120" />
</p>

<h1 align="center">Dashmoney</h1>

<p align="center">
  Controle financeiro pessoal com cara de HUD de videogame.<br/>
  Saldo, entradas e saídas de relance — e estrelas de "procurado" quando os gastos saem do controle.
</p>

---

> ⚠️ **Disclaimer**: este aplicativo foi inteiramente desenhado e projetado
> por **4nor4k**, e desenvolvido com o **Claude Code**. Toda a arquitetura,
> as decisões de produto e o design visual partiram do 4nor4k; o Claude Code
> foi usado como ferramenta de implementação ao longo do processo.

## 🎮 Inspiração

O visual do Dashmoney é inspirado no **GTA VI**: o clima de pôr do sol neon
de Vice City e o HUD do jogo — dinheiro em verde com contorno, relógio em
ciano, estrelas de procurado. A ideia é que olhar suas finanças pareça olhar
o canto da tela de um jogo: rápido, claro e um pouco mais divertido.

O fundo é escuro para não cansar a vista; as cores vibrantes ficam só onde
importa (valores, alertas e ações).

> Projeto de fã, sem qualquer ligação com a Rockstar Games ou a Take-Two
> Interactive. Nenhum logo, fonte ou arte do jogo é usado — só a inspiração.

## ✨ O que o app faz

- **Visão geral**: saldo atual, entradas e saídas do mês logo na primeira
  tela. As **estrelas de procurado** acendem conforme você gasta da sua
  renda do mês (gastar mais do que entrou = 4 ou 5 estrelas).
- **Despesas por categoria**: uma barra única dividida por categoria; toque
  num pedaço para ver nome e valor.
- **Registro rápido**: o botão **+** abre o formulário com o teclado no
  valor, a última conta já escolhida e as categorias mais usadas primeiro.
- **Transações**: despesas e receitas com filtros por conta, categoria e
  status (pago / vencido / pendente). No celular, deslize o item para pagar,
  editar ou excluir.
- **Recorrência**: despesa **fixa** (todo mês) ou **parcelada** (N parcelas).
- **Contas e cartão de crédito**: no cartão, o limite usado é a soma do que
  está em aberto.
- **Limites por categoria**: barra de "vida" mostrando quanto do limite
  mensal já foi gasto.
- **Calculadora** e **simulador de juros compostos**.
- **Biometria** opcional (Face ID / digital) e **PWA**: instala no celular
  como app.
- **Modo demo**: botão na tela de login que abre o app com dados de exemplo,
  sem criar conta.

---

## 🚀 Use o seu próprio Dashmoney

Cada pessoa roda a sua cópia, com o **seu** banco de dados. Leva uns 10
minutos e tudo é gratuito (Supabase + Vercel nos planos free).

### 1. Crie o banco no Supabase

1. Crie uma conta em [supabase.com](https://supabase.com) e clique em
   **New project** (anote a senha do banco em algum lugar seguro).
2. No projeto, abra **SQL Editor → New query**, cole todo o conteúdo de
   [`supabase/schema.sql`](supabase/schema.sql) e clique em **Run**.
   Isso cria as tabelas e as regras de segurança — cada usuário só enxerga
   os próprios dados.
3. Vá em **Project Settings → API Keys** e copie duas coisas:
   - a **Project URL**
   - a **anon / publishable key** (nunca use a `service_role` / secret key)

### 2. Coloque o app no ar (Vercel)

1. Faça um **fork** deste repositório no GitHub.
2. Em [vercel.com](https://vercel.com), clique em **Add New → Project** e
   importe o seu fork.
3. Em **Environment Variables**, adicione:

   | Nome | Valor |
   | --- | --- |
   | `VITE_SUPABASE_URL` | a Project URL do passo 1 |
   | `VITE_SUPABASE_ANON_KEY` | a anon / publishable key do passo 1 |

4. Clique em **Deploy** e anote o endereço que a Vercel gerar
   (ex: `https://meu-dashmoney.vercel.app`).

> Mudou alguma variável depois? Faça **Redeploy** na Vercel para valer.

### 3. Conecte o login ao seu endereço

No Supabase, vá em **Authentication → URL Configuration**:

- **Site URL**: o endereço da Vercel
- **Redirect URLs**: o mesmo endereço

Sem isso, os links de confirmação de e-mail e de "esqueci minha senha"
apontam para o lugar errado.

### 4. Crie sua conta e pronto

Abra o seu endereço, toque em **Criar uma** e confirme o e-mail. No primeiro
acesso você já recebe a conta **Carteira** e categorias básicas.

**Dicas para uso pessoal (opcional):**
- Não quer confirmar e-mail? Desligue **Confirm email** em
  **Authentication → Sign In / Providers → Email**.
- Depois de criar a sua conta, desligue **Allow new users to sign up** em
  **Authentication → Sign In / Providers** para ninguém mais se cadastrar
  no seu app.

### 📱 Instale no celular

- **Android / Chrome**: menu → **Instalar app** (ou "Adicionar à tela inicial").
- **iPhone / Safari**: Compartilhar → **Adicionar à Tela de Início**.

---

## ⚠️ Importante: o Supabase gratuito pausa por inatividade

No plano **Free**, o Supabase **pausa o projeto quando o banco fica uma
semana com pouca ou nenhuma atividade**. Pausado, o app para de carregar
seus dados e o login não funciona.

**Como evitar:**
- **Use o app com frequência** — abrir e registrar gastos pelo menos uma vez
  por semana já mantém o banco ativo. Num app de finanças do dia a dia, isso
  costuma acontecer naturalmente.
- **Ative o keep-alive automático** (abaixo) — garante a atividade mesmo
  nas semanas em que você não abre o app.
- Planos pagos do Supabase não pausam por inatividade.

### 🔁 Keep-alive automático (GitHub Actions)

O repositório já vem com uma rotina
([`.github/workflows/supabase-keep-alive.yml`](.github/workflows/supabase-keep-alive.yml))
que faz uma consulta leve no seu banco **a cada 3 dias**. Para ligar:

1. No seu fork, vá em **Settings → Secrets and variables → Actions →
   New repository secret** e crie dois secrets, com os mesmos valores da
   Vercel:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
2. Abra a aba **Actions** do fork. Se o GitHub perguntar, clique em
   **I understand my workflows, go ahead and enable them** (em forks as
   rotinas vêm desligadas).
3. Teste: **Actions → Supabase keep-alive → Run workflow**. Ficou verde ✅?
   Está funcionando.

Se um dia a rotina ficar vermelha ❌, o GitHub te avisa por e-mail — quase
sempre é sinal de que o projeto pausou ou de que um secret está errado.

> **Fique atento:**
> - Isso **não é uma solução oficial** do Supabase; é um "uso mínimo"
>   agendado. Funciona hoje, mas a regra de pausa pode mudar.
> - O GitHub **desliga rotinas agendadas em repositórios públicos sem
>   nenhum commit por 60 dias** (ele avisa por e-mail antes). Se isso
>   acontecer, é só reativar na aba **Actions**.

**Se pausar:** entre no [painel do Supabase](https://supabase.com/dashboard),
abra o projeto e clique em **Resume project**. Os dados e as configurações
voltam como estavam. Segundo a documentação do Supabase, um projeto pausado
pode ser restaurado por **90 dias** — depois disso, só baixando um backup.
Por isso, não deixe pausado por muito tempo.

Detalhes: [Project Pausing — documentação do Supabase](https://supabase.com/docs/guides/platform/free-project-pausing).

---

## 💻 Rodando localmente

```bash
npm install
cp .env.example .env   # preencha com a Project URL e a anon key
npm run dev
```

Sem `.env`, o app abre normalmente e o **modo demo** funciona; só o login
real fica indisponível.

**Banco criado numa versão antiga do app?** Rode também os arquivos de
[`supabase/migrations/`](supabase/migrations) no SQL Editor (podem ser
rodados mais de uma vez sem problema). Numa instalação nova, o
`schema.sql` já basta.

## 🧱 Stack

React + Vite + Tailwind no front, Supabase (Postgres + Auth) como banco,
deploy na Vercel, PWA com `vite-plugin-pwa`.

```
src/
  pages/        uma tela por arquivo (só apresentação)
  components/   navegação, modais, seletores
  context/
    AuthContext.jsx   sessão do Supabase + modo demo
    DataContext.jsx   carrega os dados e expõe as ações (criar/editar/excluir)
    tabela.js         CRUD otimista genérico (atualiza a tela, desfaz se o banco recusar)
  lib/
    financas.js       regras de negócio: saldos, cartão, totais, limites, nível de alerta
    padroes.js        conta e categorias criadas no primeiro acesso
    recorrencias.js   geração de ocorrências fixas e parceladas
    datas.js          datas no fuso local
    mockData.js       dados do modo demo
  index.css     tema HUD: cores, fontes e componentes visuais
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
