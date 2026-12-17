# Learn Chemistry 3D (v3)

Plataforma interativa de aprendizado de química em 3D no navegador, inspirada na experiência do *Learn Arduino*.

## O que está pronto nesta versão (v3)
- **5 lições interativas em 3D funcionando de ponta a ponta:**
  - **Lição 1 — Conheça o Átomo (`AtomScene.tsx`)**
  - **Lição 4 — Modele a Geometria / VSEPR (`MoleculeScene.tsx` + `vseprEngine.ts`)**
  - **Lição 5 — Misture Cores e pH (`BeakerPhScene.tsx` + `phEngine.ts`)**
  - **Lição 9 — Aperte o Gás (`GasPistonScene.tsx` + `gasEngine.ts`)**
  - **Lição 15 — Titule com Precisão (`TitrationScene.tsx` + `titrationEngine.ts` + curva em SVG)**
- **Menu Drawer de Lições (`LessonDrawer.tsx`):** exibe o currículo completo das 16 lições organizado por módulo, com status de conclusão e acesso rápido.
- **Tabela Periódica Interativa (`PeriodicTableModal.tsx`):** modal clicável com os elementos, famílias químicas, massa atômica e eletronegatividade.

## Como rodar localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador.
