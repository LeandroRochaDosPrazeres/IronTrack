# 🏋️‍♂️ IronTrack Ultra Professional

**IronTrack Ultra** é uma aplicação de musculação de alta performance desenvolvida para atletas que buscam precisão no acompanhamento de seus treinos. Projetada como um **PWA (Progressive Web App)**, ela oferece a experiência fluida de um app nativo iOS/Android com a flexibilidade de uma aplicação web moderna.

---

## 🌟 Diferenciais e Proposta
O IronTrack Ultra não é apenas um diário de treino; é uma ferramenta de otimização de performance. Com foco em **Offline-First**, o app garante que você nunca perca um registro, mesmo no subsolo de uma academia sem sinal.

### Principais Pilares:
- **Agilidade**: Inicie treinos em segundos com a função *Quick Start*.
- **Inteligência**: Analytics baseado em volume total e mapa de calor de recuperação muscular.
- **Resiliência**: Sincronização automática com Supabase assim que a conexão retorna.

---

## 🚀 Funcionalidades Detalhadas

### 📋 Gestão de Treinos
- **Hierarquia Estruturada**: Organize seu progresso em Programas, Fichas (A, B, C) e Exercícios.
- **Carga de Exemplos**: Carregue instantaneamente programas clássicos como **PPL (Push/Pull/Legs)** para começar sem demora.

### ⚡ Modo Treino (Experience)
- **Cronômetro de Descanso Inteligente**: Ativa automaticamente após cada série, com notificações visuais e hápticas.
- **Calculadora de Anilhas**: Esqueça as contas mentais. O app indica as anilhas exatas para cada lado da barra.
- **Histórico em Tempo Real**: Veja suas últimas cargas e repetições diretamente na tela de execução para garantir a progressão de carga.
- **Adição On-the-fly**: Adicione ou substitua exercícios durante o treino ativo.

### 📊 Analytics & Biofeedback
- **Mapa de Calor Muscular**: Visualize quais músculos estão fadigados e quais já se recuperaram baseado no tempo desde o último estímulo.
- **Frequência Muscular**: Gráficos que mostram a distribuição do seu volume de treino semanal/mensal.
- **Estatísticas de Engajamento**: Acompanhe seus *Streaks* (dias seguidos) e treinos realizados no mês diretamente no Dashboard.

### 👤 Perfil & Social
- **Autenticação Pessoal**: Login seguro via E-mail/Senha com Supabase.
- **Compartilhamento**: Gere mensagens rápidas de resumo do seu treino para compartilhar em redes sociais ou com seu treinador.

---

## 📖 Guia de Uso (Manual do Usuário)

1.  **Dashboard**: Ao abrir o app, você verá seu progresso mensal. Se for seu primeiro acesso, use o "Quick Start" para começar um treino livre ou "Carregar Exemplo" para uma estrutura pronta.
2.  **Executando o Treino**: 
    - Digite o **Peso (KG)** e as **Repetições**.
    - Ao marcar o check (✅), o cronômetro de descanso aparecerá.
    - Se precisar calcular as anilhas, toque no ícone de peso ao lado do campo de KG.
3.  **Finalizando**: Após concluir todos os exercícios, toque em "Finalizar". Seus dados serão salvos localmente e sincronizados com a nuvem.
4.  **Análise**: Visite a aba "Analytics" para ver seu Mapa de Calor Muscular e ajustar seu próximo treino baseado na recuperação real dos seus músculos.

---

## 💻 Tech Stack (Backend & Frontend)

- **Frontend**: React 18 + TypeScript + Tailwind CSS.
- **Estado**: **Zustand** para gerenciamento de estado global e persistente.
- **Banco de Dados Local**: **Dexie.js (IndexedDB)** para suporte offline robusto.
- **Backend/Auth**: **Supabase** (PostgreSQL + Auth go-well).
- **Gráficos**: **Recharts** para visualização de dados.
- **Build**: **Vite** com plugin PWA integrado.

---

## 🛠️ Instalação Local

1.  **Clone o projeto**:
    ```bash
    git clone https://github.com/usuario/irontrack-ultra.git
    cd irontrack-ultra
    ```
2.  **Configurações de Ambiente**:
    Crie um arquivo `.env` na raiz do projeto com suas credenciais do Supabase:
    ```env
    VITE_SUPABASE_URL=sua-url-do-supabase
    VITE_SUPABASE_ANON_KEY=sua-chave-anon-do-supabase
    ```
3.  **Dependências**:
    ```bash
    npm install
    ```
4.  **Desenvolvimento**:
    ```bash
    npm run dev
    ```

---

## 🌐 Hospedagem e Deploy

Para utilizar o IronTrack Ultra no seu celular ou na web com sincronização em nuvem, você precisa de um servidor seguro (HTTPS). O recomendado é utilizar a **Vercel**.

### Opção A: Deploy Rápido (Via Vercel CLI)
Ideal para testar agora mesmo sem precisar configurar o GitHub:
1.  No terminal do projeto, execute: `npx vercel`
2.  Siga as instruções, defina um nome para o projeto e dê enter em tudo.
3.  Após o deploy, configure as **Environment Variables** (VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY) no painel da Vercel.

### Opção B: Deploy Profissional (Via GitHub) - **Recomendado**
1.  Suba este código para um repositório no seu GitHub.
2.  Acesse [vercel.com](https://vercel.com) e conecte seu repositório.
3.  A cada `git push`, seu app será atualizado automaticamente.

---

## 📲 Instalação como App (PWA)

O IronTrack Ultra é um **PWA**, o que significa que ele pode ser instalado e rodar sem as barras do navegador, como um app nativo.

> [!IMPORTANT]
> A instalação só funciona se você acessar o app através de uma URL segura (`https://`).

### No iOS (iPhone/iPad):
1.  Abra o **Safari** e acesse a sua URL do deploy (ex: `https://seu-projeto.vercel.app`).
2.  Toque no ícone de **Compartilhar** (quadrado com seta para cima).
3.  Selecione **"Adicionar à Tela de Início"**.

### No Android:
1.  Abra o **Chrome** e acesse a URL.
2.  Toque nos três pontos (canto superior direito) e selecione **"Instalar Aplicativo"**.

---

## 📄 Licença
Distribuído sob a licença MIT. Veja `LICENSE` para mais informações.

---
*Desenvolvido com foco em performance e praticidade.*
