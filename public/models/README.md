# Avatar Mixamo

Enquanto `avatar.fbx` não existir nesta pasta, o site mostra o **avatar procedural** (feito em código).
Assim que você colocar os arquivos abaixo, o site passa a usar o seu avatar com esqueleto e animações do Mixamo — sem mudar código.

```
public/models/
├── avatar.fbx                 ← personagem com skin (T-pose)
└── animations/
    ├── Idle.fbx               ← obrigatório ter pelo menos uma animação; Idle é o "plano B"
    ├── Waving.fbx             ← Início, Contato e clique no avatar
    ├── Typing.fbx             ← Sobre (digitando no notebook)
    ├── Pointing.fbx           ← Experiência (apontando para as telas)
    ├── Talking.fbx            ← Projetos
    └── Thinking.fbx           ← Formação
```

Animação que faltar cai para a próxima da lista em `src/three/avatarConfig.ts` (e por fim `Idle`).

## Passo a passo

1. **Crie um avatar parecido com você.** Use uma ferramenta que gera personagem 3D a partir de selfie
   (ex.: Avaturn) ou um editor de personagens, e exporte em `.fbx`/`.glb`/`.obj`.
   Também dá para usar um personagem pronto do próprio Mixamo.
2. Entre em <https://www.mixamo.com> (conta Adobe gratuita) → **Upload Character** → marque os pontos
   (queixo, pulsos, cotovelos, joelhos, virilha) e conclua o auto-rig.
3. Baixe o personagem: **Download → Format: FBX Binary (.fbx) → Skin: With Skin → Pose: T-pose**.
   Salve como `public/models/avatar.fbx`.
4. Para cada animação, procure pelo nome no Mixamo (Idle, Waving, Typing, Pointing, Talking, Thinking),
   marque **In Place** quando a opção existir e baixe com **FBX Binary, Skin: Without Skin, 30 fps**.
   Salve em `public/models/animations/` com o nome exato da tabela acima.
5. `npm run dev` e confira. Se algo falhar ao carregar, o console mostra o aviso e o site volta para o avatar procedural.

### Dicas

- A animação **Typing** do Mixamo é **sentada**. Como a mesa da cena é de pé, prefira uma animação de pé
  (por exemplo, uma de "texting" ou "talking on phone"), ou troque o arquivo e mapeie em `ACTION_TO_CLIPS`.
- Todos os arquivos devem vir do **mesmo personagem** no Mixamo, para os ossos terem os mesmos nomes.
- Arquivos "With Skin" ficam grandes (5–30 MB). O GitHub aceita até 100 MB por arquivo.
- Escala: o Mixamo exporta em centímetros; o site aplica `AVATAR_SCALE = 0.01`. Ajuste se o avatar
  aparecer gigante ou minúsculo.
