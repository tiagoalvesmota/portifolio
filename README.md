# Portfólio 3D — Tiago Alves Mota

**No ar:** <https://tiagoalvesmota.github.io/portifolio/> · repositório: <https://github.com/tiagoalvesmota/portifolio>

Site-portfólio em 3D: um avatar acena, digita no notebook, aponta para telas holográficas e reage ao mouse
enquanto a câmera percorre a cena conforme a rolagem.

**Stack:** React + TypeScript (Vite) · Three.js com React Three Fiber + drei · GSAP + ScrollTrigger ·
avatar Mixamo (esqueleto + animações FBX) · deploy no GitHub Pages via GitHub Actions.

## Guia rápido: rodando no seu computador

### 1. Pré-requisitos (só uma vez)

- **Node.js 20.19 ou mais novo** (recomendado: versão LTS em <https://nodejs.org>).
  Para conferir, abra um terminal e rode `node -v` e `npm -v`. Os dois precisam mostrar um número de versão.
- Um navegador atualizado (Chrome, Edge ou Firefox) com **aceleração por hardware ligada**, porque a cena 3D usa WebGL.

### 2. Instalar as dependências (só na primeira vez)

Abra um terminal **na pasta do projeto** (no VS Code: menu *Terminal → Novo Terminal*) e rode:

```bash
npm install
```

Isso cria a pasta `node_modules`. Só precisa repetir se o `package.json` mudar.

### 3. Iniciar o site

```bash
npm run dev
```

Quando aparecer `➜  Local:   http://localhost:5173/`, abra **<http://localhost:5173>** no navegador
(no VS Code, dá para clicar no link com `Ctrl + clique`).

- O terminal precisa **ficar aberto** enquanto você usa o site.
- Ao salvar qualquer arquivo em `src/`, a página **atualiza sozinha**.
- Para **parar**, clique no terminal e aperte `Ctrl + C`.

### 4. O que conferir ao navegar

| Seção | O que deve acontecer |
| --- | --- |
| Início | Nome surge letra por letra, avatar acena e a cabeça segue o mouse. Clique no avatar: ele dá um pulinho. |
| Sobre | A câmera gira, o avatar vira para a mesa e digita no notebook. |
| Experiência | O avatar aponta para as telas holográficas, que acendem. |
| Projetos | O avatar gesticula, e os cartões inclinam em 3D com o mouse. |
| Publicações | O avatar volta a digitar, e aparecem os posts do LinkedIn (ou o botão "Ver todas no LinkedIn"). |
| Formação | Pose pensativa. |
| Contato | O avatar acena de novo, os botões de e-mail, WhatsApp, LinkedIn e Instagram funcionam, e o formulário aparece no final. |

Teste também no tamanho de celular: aperte `F12` e depois `Ctrl + Shift + M` no Chrome ou no Edge.

### 5. Ver no celular de verdade (mesma rede Wi-Fi)

```bash
npm run dev -- --host
```

O terminal mostra um endereço `Network: http://192.168.x.x:5173`. Abra esse endereço no navegador do celular.
Se não abrir, libere o Node.js no Firewall do Windows quando ele perguntar.

### 6. Gerar a versão final (opcional, para testar antes de publicar)

```bash
npm run build      # checa os tipos e gera a pasta dist/
npm run preview    # serve o dist/ em http://localhost:4173
```

O GitHub Actions faz esse mesmo build automaticamente no deploy.

### Problemas comuns

| Sintoma | Solução |
| --- | --- |
| `'npm' não é reconhecido...` | Node.js não está instalado ou o terminal foi aberto antes da instalação. Instale o Node.js e abra um terminal novo. |
| `Port 5173 is already in use` | O site já está rodando em outro terminal. Use esse terminal ou feche-o com `Ctrl + C`. Outra opção é `npm run dev -- --port 5174`. |
| Tela escura, sem o avatar | O navegador está sem WebGL. Ligue a aceleração por hardware (Chrome/Edge: *Configurações → Sistema*) e recarregue. Erros aparecem no console (`F12 → Console`). |
| Erro `Cannot find module ...` | Rode `npm install` de novo. |
| Mudei um arquivo e nada mudou | Confira se salvou o arquivo (`Ctrl + S`). Se não resolver, recarregue com `Ctrl + F5`. |
| O formulário mostra "Não foi possível enviar" | Veja a seção *Formulário de contato* abaixo: na primeira vez, é preciso ativar o formulário pelo e-mail do FormSubmit. Se você abriu o site como arquivo (`file://`), use `npm run dev`. |
| Posts do LinkedIn não aparecem | Confira o link em `src/data/linkedinPosts.ts` (use o código de "Incorporar esta publicação"). O post precisa ser **público**. |
| O avatar Mixamo não aparece | Veja o console (`F12`): se o arquivo falhar ao carregar, o site volta para o avatar procedural. Confira nomes e formato em `public/models/README.md`. |

## Tarefas do dia a dia

- **Atualizar textos do currículo:** edite `src/data/profile.ts` e salve. A página atualiza na hora.
- **Adicionar um post do LinkedIn:** no LinkedIn, abra o post → `···` → *Incorporar esta publicação* → copie o código `<iframe ...>`
  e cole no topo da lista em `src/data/linkedinPosts.ts`.
- **Trocar o avatar:** siga [public/models/README.md](public/models/README.md).
- **Publicar as mudanças:** faça commit e push na `main` (veja *Deploy* abaixo). O site no ar atualiza em 1 a 2 minutos.

## Onde mexer

| O quê | Arquivo |
| --- | --- |
| Textos do currículo | `src/data/profile.ts` |
| Foto de perfil (topo da página) | `src/assets/tiago.jpg` |
| Publicações do LinkedIn (cole os links aqui) | `src/data/linkedinPosts.ts` |
| Seções da página (HTML) | `src/components/Sections.tsx` |
| Formulário de contato | `src/components/ContactForm.tsx` (destino em `profile.ts` → `contact.formEndpoint`) |
| Câmera e ação do avatar por seção | `src/three/store.ts` (`SECTIONS`) |
| Animações de rolagem (GSAP) | `src/App.tsx` |
| Avatar Mixamo (arquivos e mapeamento) | `src/three/avatarConfig.ts` e `public/models/README.md` |
| Avatar procedural (plano B) | `src/three/ProceduralAvatar.tsx` |
| Cenário: mesa, notebook, telas | `src/three/Workspace.tsx` |
| Cores e layout | `src/styles.css` |

Cada `<section>` da página corresponde, na mesma ordem, a uma entrada de `SECTIONS`: ao rolar,
o GSAP interpola a câmera até o enquadramento da seção e o avatar troca de animação
(`wave`, `type`, `point`, `present`, `think`).

## Formulário de contato

O site não tem servidor próprio (GitHub Pages só serve arquivos), então o formulário usa o **FormSubmit**
(<https://formsubmit.co>), que é gratuito e não pede cadastro. Ele recebe a mensagem e encaminha para
**tiagoalvesmota@gmail.com**, com o e-mail do visitante como "responder para".

**Ativação (uma única vez):**
1. Rode o site (`npm run dev` ou o site publicado) e envie uma mensagem de teste pelo formulário.
2. O FormSubmit manda para o seu Gmail um e-mail **"Action Required: Activate FormSubmit"**. Se não estiver na caixa de entrada, procure em *Spam* ou *Promoções*.
3. Clique em **Activate Form**. A partir daí, todas as mensagens chegam no seu e-mail.

**Esconder o e-mail no código (opcional, recomendado):** depois de ativar, o FormSubmit envia um endereço
aleatório (algo como `https://formsubmit.co/el/abc123` ou um código no lugar do e-mail). Troque o e-mail em
`contact.formEndpoint`, em `src/data/profile.ts`, por esse código:
`https://formsubmit.co/ajax/<codigo>`. Assim os robôs não leem seu e-mail no código do site.

**Proteções incluídas:** campo-armadilha invisível contra spam (`_honey`), validação dos campos no navegador e,
se o envio falhar, um link direto para o seu e-mail.

**Mudar os assuntos do formulário:** edite a lista `SUBJECTS` em `src/components/ContactForm.tsx`.

## Avatar procedural (sem Mixamo)

Enquanto não houver um avatar do Mixamo, o site usa um personagem gerado em código (`src/three/ProceduralAvatar.tsx`):
tronco e quadril com silhueta anatômica, olhos com íris e pupila que **piscam e seguem o mouse**,
**dedos articulados** (abrem para acenar, fecham para apontar e digitar), barba e cabelo com textura de fios,
pele com brilho suave, camisa estampada com botões e gola, jeans com textura, cinto e sapatos.
As cores ficam no objeto `COLORS`, no topo do arquivo.

## Avatar com Mixamo

Veja **[public/models/README.md](public/models/README.md)**. Sem arquivos, o site usa o avatar procedural.

## Deploy no GitHub Pages

O projeto está em <https://github.com/tiagoalvesmota/portifolio> e é publicado em
<https://tiagoalvesmota.github.io/portifolio/>.

1. **Uma única vez:** no repositório, abra **Settings → Pages → Build and deployment → Source** e escolha **GitHub Actions**.
2. Para publicar uma mudança:
   ```bash
   git add .
   git commit -m "Descreva a mudança"
   git push
   ```
3. Cada push na `main` roda `.github/workflows/deploy.yml` (build + publicação). Acompanhe em **Actions**: em
   1 a 2 minutos o site atualiza. Se um deploy falhar, abra a execução em *Actions*, veja o passo em vermelho e use
   **Re-run jobs** depois de corrigir.

O `vite.config.ts` usa `base: './'`, então funciona com qualquer nome de repositório
(inclusive `<seu-usuario>.github.io`, que publica na raiz).
